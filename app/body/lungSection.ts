import * as T from "three";
import { lighting } from "../surfaces/light";
import { lobules } from "./lungSurface";
import { picked, detailsFor, groupBranches, type Detail } from "./explore";
import { pickPatch, tissueOverview } from "./branchTissue";
import { respiratoryPose, respiratoryHits } from "./breathing";
import { contour, section } from "./incision";

// Branches and the activity view use the same atlas identities. Keep the
// lobe that was being inspected when the visitor closes the wall again.
function openedLobe(view: string) {
  const [, id, , lobe] = view.split("~");
  if (view.startsWith("surface~")) return id;
  return lobe && !lobe.startsWith("spot-") && !lobe.startsWith("tips") ? lobe : undefined;
}
export function lungView(view: string, target = "") {
  const lobe = openedLobe(view);
  return "activity~" + target + "~wall" + (lobe ? "~" + lobe : "");
}
export function lobeBeforeCut(view: string) {
  const id = openedLobe(view);
  return id ? "surface~" + id : "surface";
}

// Front to back, in the lung atlas's coordinate system. The opening
// clears the last posterior tips before returning to the full tree.
export const lungPlane = (amount: number) => 98.1 - 1.823 * amount;

// The small-scale pattern is illustrative. All five outer contours are
// cut separately from the actual lobes, including their shared fissures.
const tissueMaterial = () =>
  new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { expansion: { value: 0 }, dim: { value: 0 } },
    vertexShader: `
    attribute vec3 resting;
    varying vec3 point, eye, facing;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      point=resting; eye=-p.xyz; facing=normalMatrix*normal;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    ${lighting}
    ${lobules}
    uniform float expansion, dim;
    varying vec3 point, eye, facing;
    void main(){
      vec3 view=normalize(eye), n=normalize(facing);
      if(!gl_FrontFacing)n=-n;
      vec3 unit=pulmonaryPartition(point);
      float flock=field(point*.147+.28*field(point*.39));
      float strand=field(point*.48+.57*field(point*.14));
      float granules=field(point*1.48+strand);
      float level=1.-smoothstep(.27,1.66,length(fwidth(point)));
      float holes=(1.-smoothstep(.25,.48+.038*expansion,granules))*(.48+.52*level);
      float rims=smoothstep(.43,.54,granules)*(1.-smoothstep(.55,.70,granules));
      float seam=unit.y+.32*unit.z;
      float ridge=.16*strand+.096*granules-.13*holes+.096*seam;
      vec3 dp=dFdx(point),dq=dFdy(point);
      float area=max(.125,sqrt(length(cross(dp,dq))));
      n=normalize(n-vec3(dFdx(ridge),dFdy(ridge),0.)/(area+.075));
      vec3 pink=mix(vec3(.40,.123,.158),vec3(.90,.466,.411),.29*flock+.29*strand+.42*unit.x);
      pink*=.93+.12*granules-.38*holes;
      pink+=vec3(.34,.26,.194)*(.94*seam+.14*rims);
      pink=mix(pink,vec3(.87,.53,.46),expansion*.065);
      vec3 c=illuminate(point,eye,n,pink,.53,.03,0.,-1.);
      gl_FragColor=vec4(c,1.-dim*.88);
    }`,
  });

export function lungSection(surface: T.BufferGeometry, tree?: T.BufferGeometry) {
  const tips = tree && tissueOverview(groupBranches(detailsFor(tree)));
  const lobes = surface.userData.details as Detail[];
  const material = tissueMaterial();
  const supplied = material.clone();
  supplied.transparent = true;
  supplied.depthWrite = false;
  supplied.uniforms.dim.value = 0.62;
  const group = new T.Group();
  const v = new T.Vector3();
  group.name = "Opened lung lobes";
  const cuts = lobes.map((lobe) => {
    const mesh = new T.Mesh(new T.BufferGeometry(), material);
    mesh.name = lobe.id;
    mesh.frustumCulled = false;
    group.add(mesh);
    // Surface deformation uses the per-lobe attribute from the atlas.
    const first = surface.index!.getX(lobe.start);
    const weight = surface.getAttribute("lobe").getX(first);
    return { lobe, mesh, weight };
  });
  let last = -1,
    old = -1;
  function update(amount: number, scale: number, selected: boolean, target?: string) {
    const z = lungPlane(amount);
    if (tips) {
      tips.mesh.visible = !selected && amount > 79;
      tips.mesh.material.uniforms.breath.value = scale;
      tips.mesh.material.uniforms.cover.value = 0.5 * T.MathUtils.smoothstep(amount, 79, 99);
    }
    material.uniforms.dim.value = +selected;
    material.uniforms.expansion.value = scale;
    supplied.uniforms.expansion.value = scale;
    for (const { mesh } of cuts) mesh.material = target === mesh.name ? supplied : material;
    material.transparent = selected;
    material.depthWrite = !selected;
    group.visible = amount > 0 && amount < 100;
    if (!group.visible || (amount === last && scale === old)) return;
    for (const { lobe, mesh, weight } of cuts) {
      if (amount !== last) {
        const loops = contour(surface, "z", z, lobe.start, lobe.count);
        mesh.visible = loops.length > 0;
        if (!mesh.visible) continue;
        mesh.geometry.dispose();
        const g = section(loops).translate(0, 0, z);
        g.setAttribute("resting", g.attributes.position.clone());
        mesh.geometry = g;
      }
      if (!mesh.visible) continue;
      const g = mesh.geometry;
      const position = g.getAttribute("position"),
        at = g.getAttribute("resting");
      const full = scale * (1 + weight * 0.054);
      for (let i = 0; i < position.count; i++) {
        respiratoryPose(v.fromBufferAttribute(at, i), full);
        position.setXYZ(i, v.x, v.y, v.z);
      }
      position.needsUpdate = true;
      g.computeBoundingSphere();
    }
    last = amount;
    old = scale;
  }
  function pick(
    ray: T.Raycaster,
    shell: T.Mesh,
    tree: T.Mesh,
    margin: number,
    at: number,
    scale: number,
  ): (Detail & { patchIndex?: number }) | undefined {
    const hit = respiratoryHits(ray, [tree], margin)[0];
    const cap = group.visible
      ? ray.intersectObjects(
          cuts.filter((x) => x.mesh.visible).map((x) => x.mesh),
          false,
        )[0]
      : undefined;
    // Intersect the displaced triangle but clip in its original atlas
    // coordinates, just like the shader. A branch that's still covered
    // must not intercept a tap on the cut tissue.
    const outer = respiratoryHits(ray, [shell]).find((h) => {
      if (!h.face) return false;
      const p = surface.attributes.position,
        w = surface.attributes.lobe;
      const { a, b, c } = h.face;
      const posed = (i: number) =>
        respiratoryPose(new T.Vector3().fromBufferAttribute(p, i), scale * (1 + w.getX(i) * 0.054));
      const q = T.Triangle.getBarycoord(h.point, posed(a), posed(b), posed(c), new T.Vector3());
      return q && q.x * p.getZ(a) + q.y * p.getZ(b) + q.z * p.getZ(c) <= at;
    });
    const onCut = !!cap && (!outer || cap.distance < outer.distance);
    const wall = onCut ? cap : outer;
    if (tips?.mesh.visible && tips.mesh.material.uniforms.cover.value >= 0.29) {
      // A direct tap reaches the cluster only on this side of an
      // airway, the remaining parenchyma or the cut face.
      const limit = Math.min(wall?.distance ?? Infinity, hit?.distance ?? Infinity);
      const spot = pickPatch(tips.mesh, ray, 0, limit);
      if (spot >= 0) {
        const { branch, index } = tips.sites[spot];
        return { ...branch, patchIndex: index };
      }
    }
    return hit && (!wall || hit.distance <= wall.distance)
      ? picked(tree.geometry, hit.faceIndex ?? -1)
      : onCut
        ? lobes.find((item) => item.id === cap?.object.name)
        : outer
          ? picked(surface, outer.faceIndex ?? -1)
          : undefined;
  }
  return {
    group,
    tips,
    update,
    pick,
    dispose() {
      for (const { mesh } of cuts) mesh.geometry.dispose();
      if (tips) {
        tips.mesh.removeFromParent();
        tips.mesh.geometry.dispose();
        tips.mesh.material.dispose();
        tips.mesh.dispose();
      }
      material.dispose();
      supplied.dispose();
    },
  };
}
