import * as T from "three";
import { inlets } from "../pulse/atrialInlets";
import { chamberPartId, sectionMotion, pickGLSL } from "../pulse/section";
import { motion } from "../surfaces/light";
import { transport, type HeartCycle, type Chamber } from "../simulation/heart";
import { bloodLight } from "./bloodLight";
import { smooth, noise, v3 } from "./tissue";

// One illustrated stream per opening. The solver supplies the total
// returning to each atrium, including brief reversals. All streams on
// that side share its clock. Sample counts and widths are display only.
export function atrialReturn(g: T.BufferGeometry, material: (left: boolean) => T.ShaderMaterial) {
  const group = new T.Group(),
    p = new T.Object3D();
  group.name = "Venous return";
  const streams = inlets.map(({ id, room, center, axis, radius }, j) => {
    const left = room === "la";
    const station = v3().fromArray(center),
      out = v3().fromArray(axis).normalize();
    const u = v3(0, 0, 1).cross(out).normalize(),
      w = out.clone().cross(u);
    // Pass the actual throat before turning into the atrial sample.
    const bend = station.clone().addScaledVector(out, left ? -11 : -17);
    const end = left ? v3(-4, -25, -34) : v3(-36, -28, -5);
    const length = left ? 13 : 19;
    const mat = material(left);
    mat.uniforms.keyId.value = chamberPartId(id);
    const count = left ? 88 : 153;
    const sample = new T.InstancedMesh(g, mat, count);
    sample.name = id;
    sample.frustumCulled = false;
    sample.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const light = bloodLight(sample);
    group.add(sample);
    // Pick the continuous blood column between the enlarged cells.
    // This target sits beyond the anatomical opening and only joins
    // the depth-tested ID pass. A nearer wall or flap still wins.
    const plane = new T.CircleGeometry(radius * 1.76 + 6, 20);
    const behind = station.clone().addScaledVector(out, length);
    plane.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 0, 1), out));
    plane.translate(behind.x, behind.y, behind.z);
    const lumen = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: mat.uniforms,
        vertexShader: `
       ${motion}
       ${sectionMotion}
       uniform float squeeze,atrium;
       void main(){
         vec3 p=position,n=normal;
         deform(p,n,squeeze,atrium);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
        fragmentShader: `
        ${pickGLSL}
        uniform float keyId;
        void main(){gl_FragColor=idColor(keyId);}`,
      }),
    );
    lumen.frustumCulled = false;
    lumen.visible = false;
    sample.add(lumen);
    const seeds = Array.from({ length: count }, (_, i) => ({
      off: (i + 0.35 * noise(i + j * 91)) / count,
      angle: noise(17 * i + 23.87 * j) * Math.PI * 2,
      spread: Math.sqrt(noise(350 + i + 7.28 * j)),
      tilt: noise(790 + i + 3.3 * j) * Math.PI,
      size: (left ? 0.225 : 0.28) + 0.254 * noise(113 + i * 5.23 + j),
    }));
    function fill(progress: number, focus: string) {
      const dim = !!focus && focus !== id && focus !== room;
      mat.transparent = dim;
      mat.depthWrite = !dim;
      mat.uniforms.cellAlpha.value = dim ? 0.19 : 1;
      light.update(!dim);
      const arrival = v3();
      for (const [i, s] of seeds.entries()) {
        const u0 = s.off + progress,
          t = u0 - Math.floor(u0);
        const enter = smooth(0.45, 1, t);
        const turn = s.angle + t * 0.83 + 1.38 * enter;
        const here = length * (1 - 3 * t);
        p.position.copy(station).addScaledVector(out, here);
        arrival.copy(bend).lerp(end, enter);
        p.position.lerp(arrival, enter);
        // The right lower inlet stays narrow further into the chamber.
        const spread = id === "rightLower" ? smooth(0.53, 0.87, t) : smooth(0.355, 0.78, t);
        const width = (radius * (left ? 0.59 : 0.65) + (left ? 3.86 : 1.3) * spread) * s.spread;
        p.position.addScaledVector(u, width * Math.cos(turn)).addScaledVector(w, width * Math.sin(turn));
        p.rotation.set(s.tilt + t * 3.24, turn + s.tilt, turn * 0.73 + 0.37 * Math.cos(6 * t));
        const size = s.size * smooth(0, 0.18, t) * (1 - smooth(0.81, 1, t)) * (1 + 0.48 * enter);
        p.scale.set(size, size * 0.8, size * 0.94);
        p.updateMatrix();
        sample.setMatrixAt(i, p.matrix);
      }
      sample.instanceMatrix.needsUpdate = true;
    }
    return { room, sample, light, lumen, fill };
  });
  return {
    group,
    picking(active: boolean) {
      for (const { lumen } of streams) lumen.visible = active;
    },
    update(c: HeartCycle, t: number, room: Chamber | undefined, focus: string) {
      group.visible = room === "la" || room === "ra";
      if (!group.visible) return;
      const flow = transport(c, room === "la" ? "toLeft" : "toRight", t);
      for (const stream of streams) {
        stream.sample.visible = stream.room === room;
        if (stream.sample.visible) stream.fill(flow.progress, focus);
      }
    },
    dispose() {
      for (const { sample, light, lumen } of streams) {
        lumen.geometry.dispose();
        lumen.material.dispose();
        light.dispose();
        sample.material.dispose();
        sample.dispose();
      }
    },
  };
}
