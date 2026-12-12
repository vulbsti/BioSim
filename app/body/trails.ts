import * as T from "three";
import type { Frame } from "./model";
// Illustration in atlas millimetres, anchored to the trachea, left
// pulmonary veins, left chambers, aorta and iliac/femoral vessels.
// The curve bridges gaps in segmented anatomy and isn't a measured lumen.
export function trails() {
  const root = new T.Group();
  const layers = [0, 2, 3].map((stage) => {
    const group = new T.Group();
    root.add(group);
    const paths =
      stage === 0
        ? [-1, 1].flatMap((side) =>
            [-1, 0, 1].map((j) => [
              [0, 1471, 0],
              [0, 1400, -11],
              [0, 1367, -11],
              [side * 36, 1345, -20],
              [side * 56, 1324, -16],
              [side * (89 - j * 9), 1326 + j * 83, 8 + j * 19],
            ]),
          )
        : stage === 2
          ? [
              [
                [84, 1333, -12],
                [49, 1320, -9],
                [15, 1319, -10],
                [30, 1301, 6],
                [49, 1287, 28],
                [37, 1301, 21],
                [19, 1325, 16],
                [13, 1354, 24],
                [17, 1375, 0],
                [18, 1364, -29],
              ],
            ]
          : [
              [
                [44, 1290, 26],
                [19, 1325, 16],
                [12, 1357, 23],
                [16, 1377, -3],
                [19, 1362, -28],
                [17, 1310, -37],
                [12, 1210, -9],
                [10, 1130, 8],
                [7, 1031, 18],
                [34, 981, 4],
                [58, 915, 39],
                [57, 855, 34],
                [51, 753, 18],
                [53, 675, -3],
              ],
            ];
    const radius = stage === 0 ? 1.85 : stage === 2 ? 1.58 : 6.5;
    const dots = paths.map((pts, i) => {
      const curve = new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z)));
      const line = new T.Mesh(
        new T.TubeGeometry(curve, 96, radius * 0.52, 7),
        new T.MeshBasicMaterial({
          color: 0x77e4ff,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: stage === 3 ? 0.95 : 0.6,
        }),
      );
      const outline = new T.Mesh(
        new T.TubeGeometry(curve, 96, radius * 1.46, 8),
        new T.MeshBasicMaterial({
          color: 0x05364c,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: 0.49,
        }),
      );
      outline.renderOrder = 6;
      group.add(outline);
      line.renderOrder = 7;
      group.add(line);
      const count = stage === 0 ? 5 : stage === 2 ? 7 : 14;
      const beads = new T.InstancedMesh(
        new T.SphereGeometry(radius, 12, 10),
        new T.MeshBasicMaterial({ color: 0xacffff, depthTest: false, depthWrite: false, transparent: true }),
        count,
      );
      beads.frustumCulled = false;
      beads.renderOrder = 8;
      group.add(beads);
      const tmp = new T.Object3D();
      return (time: number) => {
        for (let j = 0; j < count; j++) {
          const f = (time + j / count + i * 0.071) % 1;
          tmp.position.copy(curve.getPointAt(f));
          tmp.scale.setScalar(Math.min(1, f * 14, (1 - f) * 14) * (j === 0 ? 1.7 : 1));
          tmp.updateMatrix();
          beads.setMatrixAt(j, tmp.matrix);
        }
        beads.instanceMatrix.needsUpdate = true;
      };
    });
    return { stage, group, dots };
  });
  let phase = 0;
  return {
    root,
    update(stage: number, f: Frame, dt: number, breath: number, beat: number) {
      phase =
        (phase +
          dt *
            (stage === 0 ? 0.28 : stage === 2 ? f.heartRate / 210 : 0.08 + 0.033 * Math.sqrt(f.muscleFlow)) *
            (stage === 0 ? 1 : 1 + beat * 0.5)) %
        1;
      for (const layer of layers) {
        layer.group.visible = layer.stage === stage;
        if (layer.group.visible) for (const draw of layer.dots) draw(stage === 0 ? breath : phase);
      }
    },
    dispose() {
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
  };
}
