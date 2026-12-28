import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { nasalCast, pharynxWall } from "./nasalPassage";
import { noseOffset } from "./airCurrent";
import { sheet, smooth, v3 } from "./tissue";
import { refine } from "../pulse/refine";
import type { Breath } from "./breathing";

// Keep the actual nasal lining and its rear rim across scales. Only one
// side of this reference was supplied. Reflect it for the overview.
function sideOfThroat() {
  const nose = nasalCast();
  const throat = pharynxWall(nose.getAttribute("position"));
  // The open section omits the two short medial edges. Ease each
  // end of the ring onto the midline below the nasal septum.
  for (let i = 1; i <= throat.rows; i++) {
    for (let j = 0; j <= throat.columns; j++) {
      const k = i * (throat.columns + 1) + j;
      const d = Math.min(j, throat.columns - j);
      if (d > 6) continue;
      throat.points.setX(k, throat.points.getX(k) * (1 - smooth(0, 16, i) * (1 - smooth(0, 6, d))));
    }
  }
  throat.finish();
  const wall = sheet(32, throat.columns);
  const p = v3();
  for (let j = 0; j <= throat.columns; j++) {
    p.fromBufferAttribute(throat.points, throat.points.count - 1 - throat.columns + j).add(noseOffset);
    const angle = (Math.PI * j) / throat.columns;
    for (let i = 0; i <= wall.rows; i++) {
      const t = i / wall.rows,
        blend = smooth(0, 0.57, t),
        pinch = Math.sin(Math.PI * t);
      const y = p.y + (1471 - p.y) * t;
      const w = 8.4 - 2.5 * pinch + 1.2 * Math.cos(6 * t + 2 * angle) * pinch;
      const z = 7.1 - 7.5 * pinch + 8.2 * Math.cos(angle);
      const x = noseOffset.x - w * Math.sin(angle);
      wall.points.setXYZ(i * (wall.columns + 1) + j, p.x + (x - p.x) * blend, y, p.z + (z - p.z) * blend);
    }
  }
  wall.finish();
  return [nose.translate(...noseOffset.toArray()), throat.g.translate(...noseOffset.toArray()), wall.g];
}

export function upperBreath(meshes: BodyMeshes) {
  const group = new T.Group();
  const pulse = { value: new T.Vector3() };
  const pieces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  function add(g: T.BufferGeometry, name: string, cartilage = false) {
    g.setAttribute("restPosition", g.getAttribute("position").clone());
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { pulse, cartilage: { value: cartilage ? 1 : 0 } },
      vertexShader: `
      attribute vec3 restPosition;
      varying vec3 N,P,V;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        P=restPosition; V=-view.xyz; N=normalMatrix*normal;
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader: `
      uniform vec3 pulse;
      uniform float cartilage;
      varying vec3 N,P,V;
      void main(){
        vec3 v=normalize(V);
        vec3 n=normalize(N);
        if(dot(n,v)<0.)n=-n;
        vec3 sun=normalize(vec3(-.42,.58,.74));
        float lambert=.56+.44*dot(n,sun);
        float gloss=pow(max(0.,dot(normalize(sun+v),n)),19.);
        float edge=pow(1.-abs(dot(n,v)),2.);
        // Zero at the first ring, increasing toward the lungs. Continue
        // the band around the corner behind the nose as the wall turns.
        float along=1474.-min(P.y,1563.)-max(0.,P.z+10.)*smoothstep(1538.,1558.,P.y);
        float grain=sin(P.y*1.3+P.x*.9+sin(P.z*.67))*.06+sin(P.z*.39+P.y*.53)*.075;
        float phase=along*.098-pulse.x*15.+grain;
        float band=pow(.5+.5*cos(phase),3.);
        float speed=sqrt(min(1.,.76*abs(pulse.y)));
        vec3 air=pulse.y>0.?vec3(.13,.78,1.):vec3(1.,.68,.28);
        vec3 tissue=mix(vec3(.98,.48,.39),vec3(.95,.78,.53),cartilage);
        float wave=(.23+.77*band)*speed;
        vec3 wall=tissue*(lambert+grain+.22*edge)+vec3(.47,.38,.34)*gloss;
        vec3 c=mix(wall,air*(.71+.46*lambert),wave*.75)+air*.27*wave;
        gl_FragColor=vec4(c,(.83+.16*edge-.46*cartilage)*pulse.z);
      }`,
    });
    const piece = new T.Mesh(g, m);
    piece.name = name;
    piece.renderOrder = cartilage ? 4 : 3;
    pieces.push(piece);
    group.add(piece);
  }
  for (const [i, g] of sideOfThroat().entries()) {
    const name = ["nose", "throat", "voice"][i];
    add(g, name);
    add(
      g
        .clone()
        .scale(-1, 1, 1)
        .translate(2 * noseOffset.x, 0, 0),
      name,
    );
  }
  for (const id of [2808, 2440, 2770]) {
    const g = meshes.structures.get("FJ" + id);
    if (g) add(refine(g, 1), "voice", true);
  }
  // The surface shader runs on body coordinates. Pose the same physical
  // vertices for drawing and picking when the head turns during a stride.
  const rest = pieces.map((p) => p.geometry.getAttribute("restPosition"));
  const near = v3(),
    far = v3();
  const trunk = new T.Matrix4(),
    head = new T.Matrix4();
  function pose() {
    const top = meshes.get("face"),
      base = meshes.get("airway");
    if (!top || !base || (head.equals(top.matrix) && trunk.equals(base.matrix))) return;
    head.copy(top.matrix);
    trunk.copy(base.matrix);
    for (const [index, piece] of pieces.entries()) {
      const g = piece.geometry,
        p = g.getAttribute("position"),
        src = rest[index];
      for (let j = 0; j < p.count; j++) {
        near.fromBufferAttribute(src, j);
        const blend = smooth(1474, 1520, near.y);
        far.copy(near).applyMatrix4(head);
        near.applyMatrix4(trunk).lerp(far, blend);
        p.setXYZ(j, near.x, near.y, near.z);
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    }
  }
  return {
    group,
    update(b: Breath, dim: boolean) {
      pose();
      pulse.value.set(b.full, b.flow, dim ? 0.26 : 1);
      group.visible = true;
    },
    pick(ray: T.Raycaster) {
      return group.visible && ray.intersectObjects(pieces, false).length > 0;
    },
    dispose() {
      for (const p of pieces) {
        p.geometry.dispose();
        p.material.dispose();
      }
    },
  };
}
