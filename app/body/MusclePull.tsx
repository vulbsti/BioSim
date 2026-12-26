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
};
export function pullSites(id: string): PullSite[] {
  const left = id.endsWith("M"),
    muscle = id.replace(/M$/, "");
  const x = left ? 1 : -1;
  const inner = muscle === "FJ1397",
    deep = muscle === "FJ1437";
  if (!inner && !deep && muscle !== "FJ1394") return [];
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
type Project = ReturnType<typeof exercisePose>["project"];
export function musclePull(scene: T.Scene, meshes: BodyMeshes, id: string) {
  const skeleton = meshes.get("bones");
  const sites = pullSites(id);
  if (!skeleton || !sites.length) return;
  const pieces = detailsFor(skeleton.geometry);
  const entries = sites.flatMap((site) => {
    const part = pieces.find((x) => x.id === site.id);
    if (!part) return [];
    const geometry = closeUp(skeleton.geometry, part, false),
      material = skeleton.material.clone();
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
  return {
    entries,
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
        for (const { point, distance } of ray.intersectObject(mesh, false)) {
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
      ? Math.min(w - (fine ? 88 : 54) - width, Math.max(0.61 * w, x + (fine ? 62 : 30)))
      : Math.max(6, Math.min(0.39 * w - width, x - width - 48));
    const y0 = T.MathUtils.clamp(buttons.length === 1 ? y : h * (0.19 + 0.3 * i), 28, h - 38);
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
        .filter((p) => close || !p.radius || p.id === active)
        .map((p) => (
          <button key={p.id} data-id={p.id} aria-pressed={active === p.id} onClick={() => choose(p.id)}>
            <i aria-hidden="true" />
            {p.label}
          </button>
        ))}
    </div>
  );
}
