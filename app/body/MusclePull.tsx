import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { closeUp, detailsFor } from "./explore";
import type { exercisePose } from "./exercisePose";

export type PullSite = {
  id: string;
  label: string;
  title: string;
  note: string;
  // Millimetres in the rest atlas. A landmark identifies a region,
  // not a measured insertion footprint.
  near: [number, number, number];
  radius: number;
  distal?: boolean;
};
// Left and right bone ids come from the reference meshes and have no
// numerical relationship to the atlas ids of the paired muscles.
function elbowSites(muscle: string, left: boolean): PullSite[] {
  const x = left ? 1 : -1;
  const shoulder = left ? "FJ3279" : "FJ3384",
    arm = left ? "FJ3262" : "FJ3368",
    radius = left ? "FJ3277" : "FJ3349",
    ulna = left ? "FJ3286" : "FJ3391";
  const long = muscle === "FJ1478";
  if (long || muscle === "FJ1512") {
    return [
      {
        id: shoulder,
        label: "Shoulder",
        title: "Shoulder blade",
        note: long
          ? "The long head starts just above the shoulder socket. Its tendon passes over the top of the arm bone."
          : "The short head starts on a hook of bone at the front of the shoulder blade. It joins the long head before the elbow.",
        near: long ? [150 * x, 1419, -27] : [138 * x, 1405, 0],
        radius: 56,
      },
      {
        id: left ? "FJ1478M" : "FJ1478",
        label: "Tendon",
        title: "Distal biceps tendon",
        note: "Follow the pale strip across the front of the elbow. It carries the pull of both heads to the radius. The atlas shows a single strip here.",
        near: [219 * x, 1109, -16],
        radius: 0,
        distal: true,
      },
      {
        id: radius,
        label: "Radius",
        title: "Radius near the elbow",
        note: "The biceps pulls on a bump near the top of this bone. It bends the elbow and can turn your palm up. Try Turn palm in the elbow view.",
        near: [226 * x, 1076, -15],
        radius: 64,
      },
    ];
  }
  const superficial = muscle === "FJ1487";
  if (superficial || muscle === "FJ1486")
    return [
      {
        id: arm,
        label: "Humerus",
        title: "Upper arm bone",
        note: superficial
          ? "The brachioradialis starts on the outer edge of the arm bone. It helps you bend the elbow with the thumb pointing up."
          : "The brachialis starts on the front of the arm bone, underneath the biceps. It acts across the elbow.",
        near: superficial ? [209 * x, 1224, -42] : [198 * x, 1294, -17],
        radius: 75,
      },
      superficial
        ? {
            id: radius,
            label: "Radius",
            title: "Radius near the wrist",
            note: "This muscle travels much farther down the forearm than the biceps. Its tendon reaches the thumb side just above the wrist.",
            near: [277 * x, 888, 21],
            radius: 57,
          }
        : {
            id: ulna,
            label: "Ulna",
            title: "Front of the ulna",
            note: "The brachialis pulls on the ulna. You can bend the elbow with the palm facing up or down.",
            near: [211 * x, 1078, -29],
            radius: 57,
          },
    ];
  const big = muscle === "FJ1479",
    outside = muscle === "FJ1477";
  if (big || outside || muscle === "FJ1480")
    return [
      {
        id: big ? shoulder : arm,
        label: big ? "Shoulder" : "Humerus",
        title: big ? "Shoulder blade" : "Back of the humerus",
        note: big
          ? "The long head starts below the shoulder socket. It crosses the shoulder and the elbow. The other two heads start on the upper arm bone."
          : "This head begins on the back of the humerus. It joins the other two heads to straighten the elbow.",
        near: big ? [152 * x, 1377, -40] : outside ? [185 * x, 1366, -31] : [179 * x, 1322, -34],
        radius: 68,
      },
      {
        id: ulna,
        label: "Elbow",
        title: "Tip of the elbow",
        note: "The hard point you feel at the back of the elbow belongs to the ulna. The triceps pulls on this lever to straighten your arm.",
        near: [207 * x, 1116, -50],
        radius: 60,
      },
    ];
  return [];
}

export function pullSites(id: string): PullSite[] {
  const left = id.endsWith("M"),
    muscle = id.replace(/M$/, "");
  const x = left ? 1 : -1;
  const inner = muscle === "FJ1397",
    deep = muscle === "FJ1437";
  if (!inner && !deep && muscle !== "FJ1394") return elbowSites(muscle, left);
  return [
    deep
      ? {
          id: left ? "FJ3260" : "FJ3366",
          label: "Fibula",
          title: "Upper fibula",
          note: "The soleus starts on the two bones of the lower leg. Find the smaller one here. Unlike the muscle above it, the soleus stays below the knee.",
          near: [102 * x, 436, -40],
          radius: 90,
        }
      : {
          id: left ? "FJ3259" : "FJ3365",
          label: "Thigh bone",
          title: "Back of the femur",
          note: "This head of the calf muscle starts above the knee. It crosses two joints, so it can help bend the knee and point the foot down.",
          near: inner ? [52 * x, 505, -12] : [102 * x, 502, -21],
          radius: 64,
        },
    {
      id: left ? "FJ1405M" : "FJ1405",
      label: "Achilles",
      title: "Achilles tendon",
      note: "The pale tendon carries the pull of both gastrocnemius heads and the deeper soleus to the heel. Select Achilles again to see the muscle with it.",
      near: [74 * x, 125, -62],
      radius: 0,
    },
    {
      id: left ? "FJ3256" : "FJ3360",
      label: "Heel",
      title: "Heel bone",
      note: "The tendon pulls up on the back of this bone. With the front of the foot on the ground, the heel rises.",
      near: [68 * x, 32, -72],
      radius: 88,
    },
  ];
}
// The atlas stores the common distal tendon in one head. Keep the
// visitor's original head in the guided bend, even on that strip.
export function movingAttachment(muscle: string, active: string) {
  const site = active && pullSites(muscle).find((p) => p.id === active);
  return site && !site.distal ? site.id : muscle;
}
type Project = ReturnType<typeof exercisePose>["project"];
export function musclePull(scene: T.Scene, meshes: BodyMeshes, id: string) {
  const skeleton = meshes.get("bones");
  const sites = pullSites(id);
  if (!skeleton || !sites.length) return;
  const entries = sites.flatMap((site) => {
    const source = site.distal ? meshes.get("muscle")! : skeleton;
    const part = detailsFor(source.geometry).find((x) => x.id === site.id);
    if (!part) return [];
    const geometry = closeUp(source.geometry, part, false),
      material = skeleton.material.clone();
    if (site.distal) {
      // BodyParts3D includes the distal strip in the long head.
      // Draw the same triangles for both selections. Keep their pose
      // attributes, and limit picking to the portion past the join.
      const index = geometry.index!,
        p = geometry.getAttribute("position"),
        faces: number[] = [];
      for (let j = 0; j < index.count; j += 3) {
        const a = index.getX(j),
          b = index.getX(j + 1),
          c = index.getX(j + 2);
        if (Math.min(p.getY(a), p.getY(b), p.getY(c)) < 1160) faces.push(a, b, c);
      }
      geometry.setIndex(faces);
      material.defines.BICEPS_END = 1;
      material.polygonOffset = true;
      material.polygonOffsetFactor = -2;
      material.polygonOffsetUnits = -2;
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.name = site.title;
    const u = material.uniforms;
    for (const key of ["walkingJoints", "takingStep", "tissueCells"])
      if (skeleton.material.uniforms[key]) u[key] = skeleton.material.uniforms[key];
    u.ghost.value = 0;
    u.shell.value = -1;
    u.context.value = 0;
    u.workload.value = 0;
    u.signalCue.value.set(1, 0);
    material.defines.PULL = 1;
    material.side = T.DoubleSide;
    material.transparent = true;
    material.depthWrite = false;
    material.blending = T.NormalBlending;
    u.landmark = { value: new T.Vector4(...site.near, site.radius) };
    u.chosen = { value: 0 };
    mesh.frustumCulled = false;
    mesh.renderOrder = site.radius ? 3 : 4;
    // Read the same vertex weights as the posed atlas for picking,
    // projecting the name and testing the attachment while moving.
    const xyz = geometry.getAttribute("position"),
      guess = new T.Vector3(...site.near);
    const p = new T.Vector3();
    let vertex = 0,
      min = Infinity;
    for (let i = 0; i < xyz.count; i++) {
      const d = p.fromBufferAttribute(xyz, i).distanceToSquared(guess);
      if (d < min) {
        min = d;
        vertex = i;
      }
    }
    let move: Project | undefined;
    mesh.getVertexPosition = (i, out) => {
      out.fromBufferAttribute(xyz, i);
      move?.(out, "bones", mesh, i);
      return out;
    };
    scene.add(mesh);
    return [
      {
        part,
        site,
        mesh,
        position: p,
        update(project?: Project) {
          move = project;
          mesh.getVertexPosition(vertex, p);
          geometry.boundingSphere!.center.copy(p);
          geometry.boundingSphere!.radius = site.radius || 170;
        },
      },
    ];
  });
  const tendon = entries.find((e) => !e.site.radius)?.part;
  const rear = /^FJ(1477|1479|1480)M?$/.test(id);
  const ankle = tendon?.id.startsWith("FJ1405");
  const facing = new T.Vector3(
    (id.endsWith("M") ? 1 : -1) * (ankle ? 0.51 : 0.78),
    0.03,
    ankle || rear ? -1 : 1,
  );
  return {
    entries,
    facing,
    tendon,
    draw(active: string, project?: Project) {
      for (const e of entries) {
        e.update(project);
        e.mesh.material.uniforms.chosen.value = !active ? 0 : active === e.site.id ? 1 : -1;
      }
    },
    pick(ray: T.Raycaster, halo = 0) {
      let closest = Infinity,
        hit: PullSite | undefined;
      for (const { site, mesh, position } of entries) {
        for (const { point, distance, face } of ray.intersectObject(mesh, false)) {
          if (site.distal && face) {
            // Ignore the transparent upper tips of boundary triangles.
            const { a, b, c } = face;
            const coords = mesh.geometry.getAttribute("position");
            const w = T.Triangle.getBarycoord(
              point,
              mesh.getVertexPosition(a, new T.Vector3()),
              mesh.getVertexPosition(b, new T.Vector3()),
              mesh.getVertexPosition(c, new T.Vector3()),
              new T.Vector3(),
            );
            if (!w || coords.getY(a) * w.x + coords.getY(b) * w.y + coords.getY(c) * w.z > 1158) continue;
          }
          if (distance >= closest) break;
          if (site.radius && point.distanceTo(position) > site.radius * 0.85) continue;
          closest = distance;
          hit = site;
          break;
        }
      }
      if (hit || !halo) return hit;
      // The projected tendon may be only two pixels wide. Give its
      // visible endpoint a touch target when the exact surface missed.
      let limit = halo;
      for (const { site, position } of entries) {
        const reach = position.distanceTo(ray.ray.origin);
        const distance = ray.ray.distanceToPoint(position) / reach;
        if (distance < limit) {
          limit = distance;
          hit = site;
        }
      }
      return hit;
    },
    dispose() {
      for (const { mesh } of entries) {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

export function alignPull(
  group: HTMLDivElement | null,
  pull: ReturnType<typeof musclePull>,
  camera: T.Camera,
  canvas: HTMLCanvasElement,
) {
  if (!group || !pull) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const buttons = group.querySelectorAll<HTMLButtonElement>("button");
  const fine = w >= 485;
  // Keep every attachment label clear of the replay button and slider,
  // including while the shoulder or calf swings towards the right edge.
  const rail = group.parentElement?.querySelector<HTMLElement>(".strideRange");
  const limit = rail ? rail.offsetLeft - canvas.offsetLeft - 6 : w - 6;
  for (const [i, button] of Array.from(buttons).entries()) {
    const row = pull.entries.find((e) => e.site.id === button.dataset.id);
    if (!row) continue;
    const p = row.position.clone().project(camera);
    const clipped = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1;
    button.hidden = clipped;
    if (clipped) continue;
    const x = ((1 + p.x) * w) / 2,
      y = ((1 - p.y) * h) / 2;
    const width = button.offsetWidth;
    const right = x < 0.68 * w;
    const x0 = right
      ? Math.min(limit - width, Math.max(0.61 * w, x + (fine ? 62 : 30)))
      : Math.max(6, Math.min(0.39 * w - width, x - width - 48));
    const y0 = T.MathUtils.clamp(
      buttons.length === 1 ? y : h * (0.19 + (0.6 * i) / (buttons.length - 1)),
      28,
      h - 38,
    );
    button.style.left = canvas.offsetLeft + x0 + "px";
    button.style.top = canvas.offsetTop + y0 + "px";
    const dx = x - (right ? x0 : x0 + width),
      dy = y - y0;
    const line = button.firstElementChild as HTMLElement;
    line.style.left = right ? "0" : "100%";
    line.style.width = Math.hypot(dx, dy) + "px";
    line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
  }
}
export function PullLabels({
  sites,
  active,
  choose,
  close,
  host,
}: {
  sites: PullSite[];
  active: string;
  choose: (id: string) => void;
  close: boolean;
  host: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="pullLabels" ref={host} role="group" aria-label="Muscle attachments">
      {sites
        .filter((p, i) => close || (active ? p.id === active : i === 1))
        .map((p) => (
          <button key={p.id} data-id={p.id} aria-pressed={active === p.id} onClick={() => choose(p.id)}>
            <i aria-hidden="true" />
            {p.label}
          </button>
        ))}
    </div>
  );
}
