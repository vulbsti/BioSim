import {
  juiceStations,
  juicePathScene,
  fluidDistance,
  juicePosition,
} from "../../app/body/pancreaticJourney";
import { ductEnds } from "../../app/body/inletGeometry";
import { followAirway, suppliedLobe, lobeWindow } from "../../app/body/LungGuide";
import {
  branchParent,
  patchView,
  selectedPatch,
  filling,
  pinnedPatch,
  spotView,
} from "../../app/body/BranchEnds";
import { terminalCluster } from "../../app/body/terminalCluster";
import { pickPatch, centreOfPatch, examplePatch } from "../../app/body/branchTissue";
import { chamber } from "../../app/simulation/smallAirway";
import { airwayTips } from "../../app/body/arbor";
import { prepareCast, onBranch, splitStops, bearings } from "../../app/body/bronchialCast";
import { branches, segmentEntry, airwaySample } from "../../app/body/bronchialRoutes";
import { airwayPosition, upperProfile, lobeProfiles } from "../../app/body/BronchialMap";
import { alongAirway } from "../../app/body/insideBreath";
import { passageEye } from "../../app/body/insideBend";
import { nasalBreath } from "../../app/body/nasalBreath";
import { inspiredPath } from "../../app/body/airCurrent";
import { salivaPath } from "../../app/body/cheek";
import { expressions, showFaceLayer } from "../../app/body/expressionAtlas";
import { headBlink, moveLids } from "../../app/body/bodyBlink";
import { colonAt } from "../../app/simulation/colon";
import { largeIntestine } from "../../app/body/largeIntestine";
import { bladderJoin } from "../../app/body/urinaryTransit";
import { lungCircuit } from "../../app/body/pulmonaryCircuit";
import { cranialBase, neckInlets } from "../../app/body/cranialBase";
import { headSupply, brainInPlace } from "../../app/body/headSupply";
import { cavalReturn } from "../../app/body/cavalReturn";
import { renalContext, renalLinks } from "../../app/body/renalConnections";
import { traceOrganVessels } from "../../app/body/organVessels";
import { viewsInHeart, fansInHeart } from "../../app/body/heartVisit";
import { valveBlood } from "../../app/body/valveBlood";
import { prepareRidges } from "../../app/pulse/trabeculae";
import { sectionFromBody } from "../../app/pulse/anatomy";
import { prepareTouch } from "../../app/body/touchPath";
import { touchScene } from "../../app/body/touch";
import { brainBlock } from "../../app/body/brainSurface";
import { branchFamily, exteriorList, lobeView, lobeSupply, partEntry } from "../../app/body/surfaceParts";
import { transfers } from "../../app/body/transfers";
import { beadAge, skinClock, evaporates, beadPresent } from "../../app/body/skinSurface";
import {
  atEmission,
  landmarksOnSkin,
  studyBead,
  chosenSkin,
  skinName,
  showSkin,
  pickSkin,
} from "../../app/body/skinSite";
import { musclePull } from "../../app/body/MusclePull";
import { exposedInExercise } from "../../app/body/perfusion";
import { exercisePose } from "../../app/body/exercisePose";
import { walkingScene } from "../../app/body/walkingAnatomy";
import { functionOf } from "../../app/body/inspect";
import { voidingScene } from "../../app/body/voiding";
import { pancreaticBlock, samples as isletSamples } from "../../app/body/pancreasSites";
import { pancreasSection, pancreaticVessels } from "../../app/body/pancreasSection";
import { depthAt, levelAt } from "../../app/body/pancreaticSlice";
import { regionForBranch, tissueBlock } from "../../app/body/liverSurface";
import { liverSection } from "../../app/body/liverSection";
import { hepaticBranches } from "../../app/body/hepaticBranches";
import { absorptionField, portalStation, portalRegion } from "../../app/body/absorbed";
import { mealSeats } from "../../app/body/mealInterior";
import { mouthfuls } from "../../app/body/bolus";
import { gastricState } from "../../app/body/gastric";
import { grid as stomachGrid } from "../../app/body/stomachVolume";
import { abdominalSignal } from "../../app/body/abdominal";
import { lymphReturnScene } from "../../app/body/lymphReturn";
import { thymusScene } from "../../app/body/thymus";
import { pinealScene } from "../../app/body/pineal";
import { channelY } from "../../app/body/pinealBed";
import { circadianScene } from "../../app/body/circadian";
import { parathyroidScene } from "../../app/body/parathyroid";
import { parathyroids } from "../../app/body/calciumStudy";
import { thyroidAxis } from "../../app/body/thyroidAxis";
import { portalPaths } from "../../app/body/anteriorPituitary";
import { pacemakerScene } from "../../app/body/pacemaker";
import { thyroidScene } from "../../app/body/thyroid";
import { adrenalScene } from "../../app/body/adrenal";
import { pituitaryScene, sagittal } from "../../app/body/pituitary";
import { bolusEye, followSwallow, swallowScene, bodyEsophagus } from "../../app/body/swallowScene";
import { swallowAt } from "../../app/body/swallow";
import { releaseAtInlet } from "../../app/body/bodyIntake";
import { aromaRoute, flavorScene } from "../../app/body/flavor";
import { prepareNose } from "../../app/body/nasalPassage";
import { chewingScene } from "../../app/body/chewing";
import { sternumFrame, sternumScene } from "../../app/body/sternum";
import { spleenScene, splenicFrame } from "../../app/body/spleen";
import { contour } from "../../app/body/incision";
import { landmarks, extraOrgans, locationsList } from "../../app/body/landmarks";
import { findLocations } from "../../app/body/Locations";
import { type Piece } from "../../app/body/explore";
import { address, studyFor } from "../../app/body/depth";
import outline from "../../app/body/locations.json" with { type: "json" };
import { flowVolume, flowLayer, traceRegion } from "../../app/body/flow";
import { legBlood, deliveryIds } from "../../app/body/trails";
import { connectSupply, forkView } from "../../app/body/coronarySurface";
import { chestArch } from "../../app/body/chestArch";
import { outflowAt, recoilPhase } from "../../app/body/arterialCycle";
import { heartLinks } from "../../app/body/heartLinks";
import {
  heartChoices,
  surfaceInlet,
  heartRanges,
  heartHit,
  heartNetwork,
  onHeart,
  pumpLink,
} from "../../app/body/heartSurface";
import { valveOrigin, valveNormal } from "../../app/pulse/valveSeat";
import { heartReturn, thoraxIds } from "../../app/body/pump";
import { stations, alongRoute, locate, wallIndex } from "../../app/body/vascular";
import { heartCycle } from "../../app/simulation/heart";
import type { VesselGraph } from "../../app/physical/vessel-flow";
import { inWall, ribIndex, chestMotion } from "../../app/body/chestWall";
import { breathAt, respiratoryHits, respiratoryPose } from "../../app/body/breathing";
import * as T from "three";
import { refine } from "../../app/pulse/refine";
import { opticIds } from "../../app/body/visualStudy";
import { elbowScene } from "../../app/body/elbow";
import { elbowStudy, upperLimb, turnStudy } from "../../app/body/elbowStudy";
import { legScene } from "../../app/body/knee";
import { kneePlane } from "../../app/body/jointSection";
import { kneeStudy, rightLegIds } from "../../app/body/movement";
import { kneeAt, flexionLimit, padTravel } from "../../app/simulation/knee";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import test from "node:test";
import { decodeLayers, decodeSurface, surfaces, type Surface } from "../../app/surfaces/data";

import type { Atlas } from "../../app/anatomy";
import { loadBody, paint, mergeBodyParts } from "../../app/body/anatomy";
import { snapshot, timeline } from "../../app/body/model";
import { createBody } from "../../app/simulation/engine";
import {
  interior,
  detailsFor,
  picked,
  closeUp,
  sections,
  groupBranches,
  selectedPart,
} from "../../app/body/explore";

function asset(name: Surface | "layers") {
  const source = readFileSync("public/models/surfaces/" + name + ".bin.gz");
  return new Uint8Array(gunzipSync(source)).buffer;
}

const expected = {
  stomach: { kinds: [12], center: [38, 1177, 38], size: [134, 116, 113] },
  kidneys: { kinds: [10], center: [1, 1107, -14], size: [178, 123, 52] },
  pancreas: { kinds: [13], center: [12, 1119, 21], size: [120, 73, 51] },
  bladder: { kinds: [11], center: [-1, 889, -8], size: [66, 38, 71] },
  gut: { kinds: [14, 15, 16, 17], center: [-5, 995, 4], size: [244, 319, 185] },
  heart: { kinds: [0, 1, 2, 3, 4, 5], center: [18, 1329, 11], size: [123, 153, 131] },
  brain: { kinds: [6, 7, 8], center: [-1, 1626, -20], size: [141, 166, 180] },
  liver: { kinds: [9], center: [-11, 1184, 23], size: [208, 155, 159] },
};
for (const name of surfaces)
  test(name + " retains its parts, contact shadows and atlas registration", () => {
    const g = decodeSurface(asset(name)),
      { kinds, center, size } = expected[name];
    const kind = g.getAttribute("kind").array,
      index = g.getIndex()!.array;
    assert.deepEqual([...new Set(kind)].sort(), kinds);
    // A convex surface such as the bladder has little self-occlusion.
    assert.ok(new Set(g.getAttribute("contact").array).size >= (name === "bladder" ? 4 : 45));
    assert.equal(
      g.getAttribute("fat").array.some((x) => x > 0),
      name === "heart",
    );
    assert.ok(g.getAttribute("normal").array.every(Number.isFinite));
    for (let i = 0; i < index.length; i += 3) {
      assert.equal(kind[index[i]], kind[index[i + 1]]);
      assert.equal(kind[index[i]], kind[index[i + 2]]);
    }
    g.computeBoundingBox();
    const box = g.boundingBox!;
    for (let i = 0; i < 3; i++) {
      const min = box.min.getComponent(i),
        max = box.max.getComponent(i);
      assert.ok(Math.abs((min + max) / 2 - center[i]) < 4);
      assert.ok(Math.abs(max - min - size[i]) < 5);
    }
  });
test("the acinar tree is one enclosed surface with folds and an attached inlet", () => {
  for (const close of ["overview", false, true] as const) {
    const g = terminalCluster(close),
      p = g.getAttribute("position"),
      light = g.getAttribute("exposure");
    assert.ok(p.count > 900 && p.count < (close === "overview" ? 3000 : close ? 57000 : 18000));
    assert.ok([...g.getAttribute("normal").array].every(Number.isFinite));
    assert.ok([...p.array].every(Number.isFinite));
    assert.equal(p.count, light.count);
    assert.ok(Math.min(...light.array) < 0.6 && Math.max(...light.array) > 0.95);
    const neighbours = new Map<string, Set<string>>(),
      edges = new Map<string, number>();
    const vertex = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e5)).join(",");
    let inlet = false;
    for (let i = 0; i < p.count; i += 3)
      for (let j = 0; j < 3; j++) {
        const a = vertex(i + j),
          b = vertex(i + ((j + 1) % 3));
        if (!neighbours.has(a)) neighbours.set(a, new Set());
        neighbours.get(a)!.add(b);
        const edge = [a, b].sort().join("/");
        edges.set(edge, (edges.get(edge) ?? 0) + 1);
        if (p.getZ(i + j) < -0.5 && Math.hypot(p.getX(i + j), p.getY(i + j)) < 0.14) inlet = true;
      }
    assert.ok(inlet);
    assert.ok(
      [...edges.values()].every((n) => n === 2),
      "each edge should have exactly two adjoining faces",
    );
    const connected = new Set([vertex(0)]);
    for (const v of connected) for (const u of neighbours.get(v)!) connected.add(u);
    assert.equal(connected.size, neighbours.size, "no detached sacs or closed bubbles inside the tissue");
    g.dispose();
  }
});

test("rejects truncated, incompatible and out-of-bounds surface data", () => {
  const data = asset("liver");
  assert.throws(() => decodeSurface(data.slice(0, 6)), /Invalid display/);
  assert.throws(() => decodeSurface(data.slice(0, -1)), /Invalid display/);
  const v = new DataView(data);
  v.setUint16(12 + 9 * v.getUint32(4, true), 65535, true);
  assert.throws(() => decodeSurface(data), /Invalid surface index/);
  v.setUint8(0, 0);
  assert.throws(() => decodeSurface(data), /Invalid display/);
});
test("contact maps match the source vertex order for all five lobes and the body layers", () => {
  const buffer = asset("layers"),
    masks = decodeLayers(buffer);
  const manifest = (file: string): Atlas =>
    JSON.parse(readFileSync("public/models/" + file + ".json", "utf8"));
  const source = [
    ...manifest("lung-surfaces").parts,
    ...manifest("atlas").parts.filter(
      (p) => p.id === "FJ2810" || ["muscular", "skeletal", "connective"].includes(p.system),
    ),
  ];
  assert.equal(masks.size, source.length);
  for (const p of source) assert.equal(masks.get(p.id)?.length, p.vertexCount, p.id);
  assert.throws(() => decodeLayers(buffer.slice(0, -1)), /Invalid shading range/);
});

test("The displayed flow reverses and one inspiration adds exactly one tidal volume", () => {
  for (const tidal of [392, 992]) {
    const f = { tidal, breaths: 23 };
    const inhale = breathAt(f, 0.21),
      exhale = breathAt(f, 0.71);
    assert.ok(inhale.flow > 0 && exhale.flow < 0);
    assert.ok(Math.abs(inhale.air - exhale.air) < 1e-7);
    assert.equal(breathAt(f, 0.42).air, tidal);
    assert.equal(breathAt(f, 1).air, 0);
    let incoming = 0,
      outgoing = 0;
    for (let n = 0; n < 1000; n++) {
      const change = (breathAt(f, (n + 0.5) / 1000).flow * 60) / f.breaths;
      if (change >= 0) incoming += change;
      else outgoing -= change;
    }
    assert.ok(Math.abs(tidal - incoming) < 0.01 && Math.abs(tidal - outgoing) < 0.01);
  }
  const dome = new T.Vector3(23, 1260, 42);
  assert.ok(respiratoryPose(dome.clone(), 1, true).y < dome.y - 15);
  const origin = new T.Vector3(0, 1070, 0);
  assert.equal(respiratoryPose(origin.clone(), 1, true).y, origin.y);
});
test("body layers preserve parts and packed shading across the 16-bit index limit", () => {
  function part(count: number, shade: number) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("contact", new T.BufferAttribute(new Uint8Array(count).fill(shade), 1, true));
    return g.setIndex([1, 0, count - 1]);
  }
  const a = part(3, 27);
  assert.equal(mergeBodyParts([a]), a);
  for (const n of [10, 65532, 65533, 65536]) {
    const mesh = mergeBodyParts([part(n, 190), a]);
    const indices = mesh.index!.array;
    assert.equal(indices.BYTES_PER_ELEMENT, n + 3 >= 65536 ? 4 : 2);
    assert.deepEqual(Array.from(indices), [1, 0, n - 1, n + 1, n, n + 2]);
    const shading = mesh.getAttribute("contact");
    assert.ok(shading.normalized);
    assert.equal(shading.array[n - 1], 190);
    assert.equal(shading.array[n], 27);
    assert.equal(mesh.getAttribute("position").count, n + 3);
  }
});

test("the assembled body retains every selectable range, group and connection", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    // The server uses the query for cache revisions, never as part of the filename.
    assert.ok(url.startsWith("/models/"));
    return new Response(new Uint8Array(readFileSync("public" + new URL(url, "http://localhost").pathname)));
  });
  const body = await loadBody(new AbortController().signal);
  await t.test("All four fitted blood spaces fill and empty with the displayed beat", async () => {
    const { inMovingHeart } = await import("../../app/body/ventricularPassage");
    const exercise = timeline("run", 60);
    for (const id of ["lv", "rv", "la", "ra"] as const) {
      const mesh = body.structures.get({ lv: "FJ2422", rv: "FJ2423", la: "FJ2425", ra: "FJ2424" }[id])!;
      const source = mesh.attributes.position,
        index = mesh.index!;
      const points = Array.from({ length: source.count }, () => new T.Vector3());
      const origin = new T.Vector3(20, 1332, 22),
        cross = new T.Vector3();
      for (const frame of [exercise[0], exercise[48]]) {
        const c = heartCycle(frame);
        // Signed volume of the moving atlas triangles. The cast has its own
        // absolute size. Only its fractional change can represent this beat.
        const fraction = Array.from({ length: c.samples }, (_, i) => {
          for (let j = 0; j < points.length; j++)
            inMovingHeart(points[j].fromBufferAttribute(source, j).sub(origin), c, i / c.samples);
          let sum = 0;
          for (let j = 0; j < index.count; j += 3) {
            const a = points[index.getX(j)],
              b = points[index.getX(j + 1)],
              d = points[index.getX(j + 2)];
            sum += a.dot(cross.crossVectors(b, d));
          }
          return Math.abs(sum) / 6000;
        });
        const full = Math.max(...fraction),
          low = Math.min(...fraction),
          v = c.volume[id],
          ed = c.summary.endDiastolic[id];
        assert.ok(Math.abs(low / full - Math.min(...v) / ed) < 0.04, id + " change over a beat");
        for (const [j, amount] of fraction.entries())
          assert.ok(Math.abs(amount / full - v[j] / ed) < 0.08, id + " sample " + j);
      }
    }
  });
  await t.test("The left duct sample changes the strand and leaves the moving bite alone", () => {
    const scene = chewingScene(body),
      frame = snapshot(createBody());
    const meshes: T.Mesh[] = [];
    scene.group.traverse((o) => {
      if (o instanceof T.Mesh) meshes.push(o);
    });
    const stream = meshes.find((m) => m.userData.reference === "saliva-film")!;
    const compare = (mode: string) => {
      const study = studyFor("stomach", "chew~body~~opening-" + mode, "meal")!;
      scene.update(frame, 0, 0, "", 1, 0.52, false, study);
      const a = stream.geometry.getAttribute("position");
      const width = new T.Vector3()
        .fromBufferAttribute(a, 31 * 25)
        .distanceTo(new T.Vector3().fromBufferAttribute(a, 31 * 25 + 12));
      const solid = meshes
        .filter((m) => m.name === "bite")
        .map((m) => m.geometry.getAttribute("position").array.slice());
      return { width, solid };
    };
    try {
      const a = compare("a"),
        b = compare("b");
      assert.ok(Math.abs(b.width / a.width - 0.5) < 0.002);
      assert.deepEqual(a.solid, b.solid);
      assert.equal(compare("example").width, a.width);
    } finally {
      scene.dispose();
    }
  });
  await t.test("The salivary film contacts the duct and the same vertex of a moving piece", () => {
    const study = studyFor("stomach", "chew~body~~opening", "meal")!;
    assert.ok(study.papilla);
    const scene = chewingScene(body),
      frame = snapshot(createBody());
    const mouth = salivaPath(body).getPoint(1);
    const meshes: T.Mesh[] = [];
    scene.group.traverse((m) => {
      if (m instanceof T.Mesh) meshes.push(m);
    });
    const find = (ref: string) => meshes.find((m) => m.userData.reference === ref)!;
    const stream = find("saliva-film");
    const fragments = meshes.filter((m) => m.name === "bite");
    const distances: number[] = [];
    try {
      for (const at of [0.21, 0.32, 0.45, 0.56, 0.61, 0.68, 0.32]) {
        scene.update(frame, 0, 0, "", 1, at, false, study);
        assert.ok(stream.visible && find("parotid-papilla").visible);
        assert.ok(!find("left-parotid-duct").visible);
        const ring = stream.geometry.getAttribute("position");
        const centre = (from: number) => {
          const p = new T.Vector3();
          for (let j = 0; j < 24; j++) p.add(new T.Vector3().fromBufferAttribute(ring, from + j));
          return p.divideScalar(24);
        };
        const contact = centre(ring.count - 25);
        const { piece, index } = stream.userData;
        const expected = new T.Vector3().fromBufferAttribute(
          fragments[piece].geometry.getAttribute("position"),
          index,
        );
        assert.ok(mouth.distanceTo(centre(0)) < 0.002);
        assert.ok(contact.distanceTo(expected) < 0.002);
        distances.push(contact.distanceTo(mouth));
      }
      assert.equal(distances[1], distances.at(-1));
      assert.ok(Math.max(...distances) - Math.min(...distances) > 4);
      scene.update(frame, 0, 0, "", 1, 1, false, study);
      assert.equal(stream.visible, false);
    } finally {
      scene.dispose();
    }
  });
  await t.test("muscle search resolves to the same named and sided parts as the rendered body", async () => {
    const { muscleIndex, searchParts } = await import("../../app/body/layerPicker");
    const muscles = await muscleIndex();
    const actual = detailsFor(body.get("muscle")!.geometry);
    assert.equal(muscles.length, actual.length);
    assert.equal(new Set(muscles.map((p) => p.label)).size, muscles.length);
    for (const part of actual) {
      const map = muscles.find((p) => p.id === part.id)!;
      assert.equal(map.name, part.name);
      assert.ok(map.width > 0 && map.height > 0, part.name);
      const c = part.bounds.getCenter(new T.Vector3());
      assert.ok(Math.hypot(map.x - 450 - c.x, map.y - 1735 + c.y) < 4, part.name);
    }
    const matches = (q: string) => searchParts(muscles, q);
    assert.equal(matches("Where is my right biceps?")[0].id, "FJ1478");
    assert.equal(matches("left frontalis")[0].id, "ZA-left-frontalis");
    assert.equal(matches("calves").length, 6);
    assert.equal(matches("left calf").length, 3);
    assert.ok(matches("right quad").every((p) => p.part === "Legs" && /right/i.test(p.name)));
    assert.equal(matches("right quad").length, 4);
    assert.equal(matches("right biceps femoris").length, 2);
    assert.equal(matches("right adrenal gland").length, 0);
  });
  await t.test("bone and vessel maps use the same side, name and target as the anatomy", async () => {
    const { layerIndex, searchParts } = await import("../../app/body/layerPicker");
    for (const layer of ["bones", "vessels"] as const) {
      const items = await layerIndex(layer);
      const keys = layer === "bones" ? (["bones"] as const) : (["vessels", "veins"] as const);
      const parts = keys.flatMap((key) => detailsFor(body.get(key)!.geometry));
      const byId = new Map(items.map((p) => [p.id, p]));
      assert.equal(items.length, parts.length);
      assert.equal(byId.size, parts.length);
      assert.equal(new Set(items.map((p) => p.label)).size, items.length);
      for (const part of parts) {
        const map = byId.get(part.id)!;
        assert.equal(map.layer, layer);
        assert.equal(map.key, part.key);
        assert.equal(map.name, part.name);
        assert.ok(map.width > 0 && map.height > 0, part.name);
        const c = part.bounds.getCenter(new T.Vector3());
        assert.ok(Math.hypot(map.x - 450 - c.x, map.y - 1735 + c.y) < 4, part.name);
      }
      const pick = (q: string) => searchParts(items, q)[0]?.name;
      if (layer === "bones") {
        assert.equal(pick("right kneecap"), "Right patella");
        assert.equal(pick("Where is my left shin bone?"), "Left tibia");
        assert.equal(pick("right shoulder blade"), "Right scapula");
        assert.equal(pick("thigh artery"), undefined);
      } else {
        assert.equal(pick("right vein behind knee"), "Right popliteal vein");
        assert.equal(pick("left femoral artery"), "Left femoral artery");
        assert.equal(pick("right radial artery"), "Right radial artery");
        assert.equal(pick("right thigh bone"), undefined);
      }
    }
  });
  await t.test("the muscle layer explains its visible entries without confusing similar labels", async () => {
    const { muscleActions } = await import("../../app/body/muscleActions");
    const { muscleCue } = await import("../../app/body/MuscleGuide");
    const layer = detailsFor(body.get("muscle")!.geometry);
    assert.ok(layer.length >= 461);
    for (const m of layer) {
      assert.doesNotMatch(functionOf(m), /not mapped|Part of the muscular system/i, m.name);
      const cue = muscleCue(m);
      assert.ok(cue?.name && cue.action, m.name);
      assert.ok(cue.name.length <= 13 && cue.action.length <= 19, m.name);
      assert.ok(muscleActions.filter(([match]) => match.test(m.name)).length <= 1, m.name);
    }
    for (const [id, pattern] of [
      ["FJ1488", /upper arm.*chest/],
      ["FJ1492", /hand.*fingers/],
      ["FJ1406", /four smaller toes/],
      ["FJ1294", /gaze/],
      ["FJ1557", /bend your neck/],
      ["FJ1452", /opposite side/],
      ["FJ2542", /tailbone/],
      ["FJ2544", /pelvic organs/],
      ["FJ1450", /regional label/],
      ["FJ1450M", /anal canal/],
      ["FJ2782", /vocal folds apart/],
    ] as const) {
      assert.match(functionOf(layer.find((p) => p.id === id)!), pattern, id);
    }
  });
  await t.test(
    "the muscle sample sits on visible tissue and keeps its meal-dependent shading through selection",
    async () => {
      const { muscleDeposit } = await import("../../app/body/perfusion");
      const frames = timeline("meal", 75, false, null, "mixed");
      const muscle = body.get("muscle")!,
        liver = body.get("liver")!;
      const input = muscle.material.uniforms.transfer.value;
      for (const carbs of [true, false]) {
        let previous = -1;
        for (const n of [0, 90, 180]) {
          const f = frames[n];
          paint(
            body,
            null,
            f,
            frames[0],
            0,
            0,
            -1,
            "meal",
            true,
            "Activity",
            100,
            null,
            null,
            0,
            false,
            null,
            false,
            undefined,
            undefined,
            false,
            false,
            false,
            0,
            undefined,
            undefined,
            carbs ? "Carbs" : "Protein",
            undefined,
            false,
            0,
            "activity",
            carbs ? "mealStored" : "proteinStored",
          );
          assert.ok(muscle.visible && muscle.material.depthWrite);
          assert.equal(muscle.material.blending, T.NormalBlending);
          if (carbs) assert.ok(liver.visible && liver.material.depthWrite);
          assert.ok(input.y > previous);
          if (!n) assert.equal(input.y, 0);
          previous = input.y;
          const chosen = new T.Vector4();
          muscleDeposit(chosen, f, carbs, true);
          assert.equal(chosen.y, input.y);
          assert.equal(chosen.w, 2);
        }
      }
      paint(body, null, frames[0], frames[0], 0, 0, -1, "meal", true);
      assert.equal(muscle.visible, false);
    },
  );
  await t.test(
    "Cerebrospinal fluid reverses in the atlas aqueduct and every space stays registered",
    async () => {
      const { fluidBeat, ventricularCast } = await import("../../app/body/ventricles");
      const { fluidSite } = await import("../../app/body/brainSection");
      const s = ventricularCast(body.structures);
      try {
        assert.equal(s.sites.length, 8);
        assert.equal(s.sites.filter((x) => fluidSite(x.id)).length, s.sites.length);
        const axis = new T.Vector3(0, -1, -0.26).normalize();
        const center = (n: number) =>
          s.sites.find((x) => x.id === "surface~FJ" + n)!.bounds.getCenter(new T.Vector3());
        const direction = center(1731).sub(center(1730)).normalize();
        assert.ok(axis.dot(direction) > 0.9);
        const tube = s.sites.find((p) => p.id === "surface~FJ1738")!;
        const neck = s.group.children.find((m) => m.userData.site.id === tube.id) as T.Mesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >;
        for (const t of [0.11, 0.25, 0.4, 0.62, 0.76, 0.94]) {
          const state = s.update(t, tube, true, false);
          assert.ok(Math.abs(state.arc - fluidBeat(t + 1).arc) < 1e-12);
          assert.equal(neck.material.uniforms.swing.value, state.arc);
          assert.equal(state.velocity > 0, fluidBeat(t + 0.001).arc > state.arc);
          assert.equal(state.direction, state.velocity > 0 ? "Toward fourth" : "Toward third");
        }
        for (const m of s.group.children as T.Mesh<T.BufferGeometry, T.ShaderMaterial>[]) {
          m.geometry.computeBoundingBox();
          const p = m.geometry.getAttribute("position");
          assert.ok(p.array.every(Number.isFinite));
          assert.ok(m.userData.site.bounds.clone().expandByScalar(0.02).containsBox(m.geometry.boundingBox!));
          assert.ok(m === neck || m.material.uniforms.alpha.value < neck.material.uniforms.alpha.value);
        }
        s.update(0.7, tube, false, true);
        assert.deepEqual(
          s.group.children.filter((m) => m.visible).map((m) => m.name),
          [tube.name],
        );
      } finally {
        s.dispose();
      }
    },
  );
  await t.test(
    "Brain sections pick the visible atlas volume and recover the same contour when reversed",
    async () => {
      const { brainSection, deepBrainIds, brainInteriorParts, brainPlane } =
        await import("../../app/body/brainSection");
      const section = brainSection(body.get("brain")!.geometry, body.structures);
      const rayAt = (x: number, y: number) =>
        new T.Raycaster(new T.Vector3(x, y, 130), new T.Vector3(0, 0, -1));
      try {
        assert.equal(deepBrainIds.length, 25);
        const sites = brainInteriorParts(body.structures);
        assert.equal(sites.length, deepBrainIds.length);
        const inspect = () => {
          for (const [x, y, id] of [
            [8, 1647, 1767],
            [7, 1634, 1782],
            [25, 1615, 1759],
            [34, 1663, 1758],
            [-8, 1647, 1814],
            [0, 1629, 1730],
            [0, 1651, 1742],
          ]) {
            assert.equal(section.hit(rayAt(x, y))?.id, "surface~FJ" + id);
          }
        };
        section.update(0, 0.3, null, false);
        assert.equal(section.mesh.visible, false);
        let saved;
        for (const cut of [27, 37, 52, 56, 64, 86, 100, 52]) {
          const z = section.update(cut, 0.3, null, false);
          assert.equal(z, brainPlane(cut));
          const g = section.mesh.geometry,
            p = g.getAttribute("position");
          assert.ok(p.count > 0 && p.array.every(Number.isFinite));
          assert.ok(g.index!.array.every((id) => id < p.count));
          for (let i = 0; i < p.count; i++) assert.ok(Math.abs(p.getZ(i) - z) < 0.17);
          if (cut === 52) {
            inspect();
            if (saved) assert.deepEqual(p.array, saved);
            saved = p.array.slice();
            section.update(cut, 0.7, sites[1], false);
            assert.equal(section.mesh.geometry, g);
            inspect();
          }
        }
        section.update(52, 0.4, sites[2], true);
        assert.equal(section.mesh.visible, false);
        assert.equal(section.hit(rayAt(7, 1634)), undefined);
      } finally {
        section.dispose();
      }
    },
  );
  await t.test(
    "Both ureter rides carry the final wave to the moving inlet and stop when production falls to zero",
    async () => {
      const { inletPosition, urinaryArrival } = await import("../../app/body/urinaryArrival");
      const bladder = body.get("bladder")!.geometry,
        tubes = body.get("ureters")!.geometry;
      const landing = urinaryArrival(bladder, tubes);
      const sample = (bladder: number, urine = 3.4) =>
        ({ bladder, urine }) as import("../../app/body/model").Frame;
      try {
        for (const side of ["left", "right"] as const) {
          for (const stored of [42, 390, 704]) {
            const fill = 0.7 + Math.min(1.1, Math.cbrt(stored / 600)),
              path = tubes.userData.tubes[side] as T.CatmullRomCurve3;
            assert.equal(landing.update(side, 0.45, sample(stored)), undefined);
            assert.equal(landing.group.visible, false);
            assert.equal(landing.update(side, 0.76, sample(stored))!.jet.visible, false);
            assert.equal(landing.update(side, 0.89, sample(stored))!.jet.visible, false);
            assert.equal(landing.update(side, 0.96, sample(stored))!.jet.visible, true);
            const tip = landing.update(side, 1, sample(stored))!;
            const here = inletPosition(path, side, fill);
            assert.ok(here.distanceTo(tip.mouth.position) < 0.001);
            assert.ok(here.distanceTo(path.getPointAt(1).add(bladderJoin(side, fill))) < 0.001);
            assert.ok(tip.jet.visible);
            const aim = new T.Raycaster(here.clone().add(new T.Vector3(0, 0, 20)), new T.Vector3(0, 0, -1));
            landing.group.updateMatrixWorld(true);
            assert.ok(landing.pick(aim));
            assert.equal(landing.update(side, 1, sample(stored, 0))!.jet.visible, false);
            assert.equal(landing.update(side, 1, sample(0))!.jet.visible, false);
            assert.ok(landing.update(side, 1, sample(stored))!.jet.visible);
            landing.update(side, 0.1, sample(stored));
            assert.equal(landing.pick(aim), false);
          }
        }
      } finally {
        landing.dispose();
      }
    },
  );
  await t.test(
    "The two moving ureters can be picked at the wall, the squeeze and the bladder entry",
    async () => {
      const { setTransit, timeForWave, inletPhase, rideFromInletPhase } =
        await import("../../app/body/urinaryTransit");
      const tube = body.get("ureters")!,
        u = tube.material.uniforms;
      const g = tube.geometry,
        r = g.getAttribute("ring"),
        p = g.getAttribute("position");
      const saved = u.transfer.value.clone();
      const point = new T.Vector3(),
        radial = new T.Vector3();
      try {
        for (const side of ["right", "left"] as const) {
          for (const at of [0, 0.12, 0.49, 0.72, 0.989, 1]) {
            const phase = inletPhase(timeForWave(at, side));
            assert.ok(Math.abs(rideFromInletPhase(phase, side) - at) < 1e-6);
          }
          const path = g.userData.tubes[side] as T.CatmullRomCurve3;
          // A section across two separate collecting branches used to
          // jump 15 atlas mm sideways at the top of the right ureter.
          path.points.slice(1).forEach((point, i) => assert.ok(point.distanceTo(path.points[i]) < 7));
          const course = g.getAttribute("course");
          const tangent = new T.Vector3();
          const joined = u[side + "Join"].value.clone();
          try {
            const shift = bladderJoin(side, 1.52);
            u[side + "Join"].value.copy(shift);
            let checked = 0,
              joinedAtTip = false;
            for (let i = 0; i < p.count; ++i) {
              if (p.getX(i) > 0 !== (side === "left")) continue;
              const at = r.getW(i);
              if (at >= 0) {
                assert.ok(radial.fromBufferAttribute(r, i).length() < 4);
                assert.ok(Math.abs(tangent.fromBufferAttribute(course, i).length() - 1) < 1e-5);
                assert.ok(Math.abs(course.getW(i) - path.getLength()) < 1e-4);
              }
              if (at === 1) {
                const tip = new T.Vector3().fromBufferAttribute(p, i).add(shift);
                assert.ok(tube.getVertexPosition(i, point).distanceTo(tip) < 1e-6);
                joinedAtTip = true;
              }
              if (at < 0.1 || at > 0.83) continue;
              radial.fromBufferAttribute(r, i);
              const base = new T.Vector3().fromBufferAttribute(p, i).sub(radial);
              const width = (t: number, rate = 3) => {
                setTransit(u.transfer.value, rate, timeForWave(t, side));
                return tube.getVertexPosition(i, point).distanceTo(base);
              };
              const rest = width(at, 0);
              assert.ok(width(at) > 1.75 * rest);
              assert.ok(width(at + 0.0865) < 0.7 * rest);
              checked++;
            }
            assert.ok(checked > 1000 && joinedAtTip);
          } finally {
            u[side + "Join"].value.copy(joined);
          }
        }
      } finally {
        u.transfer.value.copy(saved);
      }
    },
  );
  await t.test(
    "The opened ureter follows the wave and holds its pocket inside the folds on either side",
    async () => {
      const { livingUreter } = await import("../../app/body/ureterRide");
      const source = body.get("ureters")!.geometry;
      const view = livingUreter(source);
      try {
        const [coat, lining, water] = view.group.children.filter((m): m is T.Mesh => m instanceof T.Mesh);
        const uv = coat.geometry.getAttribute("uv");
        const middle = Array.from({ length: uv.count }, (_, k) => k).filter((k) => uv.getX(k) === 0.5);
        assert.ok(middle.length > 12);
        for (const side of ["left", "right"] as const) {
          const center = (source.userData.tubes[side] as T.CatmullRomCurve3).getPointAt(0.5);
          const radii = (mesh: T.Mesh) =>
            middle.map((k) =>
              new T.Vector3()
                .fromBufferAttribute(mesh.geometry.getAttribute("position"), k)
                .distanceTo(center),
            );
          for (const opening of [0, 0.5, 1]) {
            view.update(side, 0.5, 3.39, 42, opening);
            const wall = radii(coat),
              inner = radii(lining),
              fluid = radii(water);
            assert.ok(inner.every((r, k) => r < wall[k]));
            assert.ok(Math.min(...inner) > Math.max(...fluid));
            assert.ok(Math.min(...fluid) > 1);
            view.update(side, 0.59, 3.39, 42, opening);
            assert.ok(Math.max(...radii(coat)) < Math.min(...wall) * 0.6);
            assert.ok(Math.max(...radii(water)) < 0.001);
            view.update(side, 0.5, 0, 42, opening);
            assert.equal(water.visible, false);
            assert.ok(Math.max(...radii(water)) < 0.001);
          }
        }
      } finally {
        view.dispose();
      }
    },
  );

  await t.test("Both renal walls cover their own collecting branches before a cut reveals them", async () => {
    const { openKidneys, cupTips } = await import("../../app/body/kidneySurface");
    const shell = body.get("kidneys")!,
      tubes = body.get("ureters")!,
      scene = openKidneys(shell.geometry, tubes.geometry);
    const sections = [shell, body.get("renalA")!, body.get("renalV")!];
    try {
      const channelAt = (amount: number) => {
        const planes = scene.update(amount, 0, 2, null, false);
        const hit = cupTips.map(([x, y]) => {
          const ray = new T.Raycaster(new T.Vector3(x, y, 250), new T.Vector3(0, 0, -1));
          return scene.pick(ray, ray.intersectObjects(sections, false), planes)?.id;
        });
        for (const m of scene.group.children) {
          const g = (m as T.Mesh).geometry as T.BufferGeometry;
          if (!m.visible || m.userData.site.key !== "kidneys") continue;
          const z = m.userData.site.id.endsWith("left") ? planes.x : planes.y;
          const p = g.getAttribute("position");
          for (let i = 0; i < p.count; i++) assert.ok(Math.abs(p.getZ(i) - z) < 1e-4);
        }
        return hit;
      };
      const close = channelAt(1),
        mid = channelAt(54),
        far = channelAt(92);
      assert.ok(close.every((id, i) => id === "surface~kidney-" + (cupTips[i][0] > 0 ? "left" : "right")));
      for (const side of ["left", "right"]) {
        const count = (ids: typeof mid) => ids.filter((n) => n === "surface~ureter-" + side).length;
        assert.ok(count(mid) > 0 && count(mid) < count(far));
        const tube = scene.group.children.find(
          (m) => m.userData.site.id === "surface~ureter-" + side,
        ) as T.Mesh;
        const geometry = tube.geometry as T.BufferGeometry;
        const route = geometry.getAttribute("route");
        assert.ok(route.array.every(Number.isFinite));
        assert.ok(route.array.some((n) => n > 55) && route.array.some((n) => n < -16));
        // Each illustrated fan is attached to an actual terminal wall.
        const p = geometry.getAttribute("position"),
          q = new T.Vector3();
        for (const [x, y, z] of cupTips.filter((a) => a[0] > 0 === (side === "left"))) {
          const tip = new T.Vector3(x, y, z);
          let nearest = Infinity;
          for (let i = 0; i < p.count; i++)
            nearest = Math.min(nearest, q.fromBufferAttribute(p, i).distanceTo(tip));
          assert.ok(nearest < 0.12);
        }
      }
      assert.deepEqual(channelAt(1), close);
    } finally {
      scene.dispose();
    }
  });
  await t.test("Each cut through the lungs stays on its own lobe during inflation", async () => {
    const { lungPlane, lungSection, lobeBeforeCut, lungView } = await import("../../app/body/lungSection");
    const g = body.get("lungs")!.geometry,
      cuts = lungSection(g);
    try {
      const at = 54,
        scale = 1.95;
      cuts.update(at, 0, false);
      assert.equal(cuts.group.children.filter((x) => x.visible).length, 5);
      for (const child of cuts.group.children) {
        const mesh = child as T.Mesh<T.BufferGeometry>,
          back = mesh.geometry.getAttribute("resting");
        assert.ok(back.count > 50);
        const weight = /7337|7371/.test(mesh.name) ? 1 : /7333|7370/.test(mesh.name) ? -1 : 0;
        cuts.update(at, scale, true);
        const copy = mesh.geometry.getAttribute("position");
        for (let i = 0; i < back.count; i += 17) {
          const p = new T.Vector3().fromBufferAttribute(back, i);
          assert.ok(Math.abs(p.z - lungPlane(at)) < 0.0001);
          const expanded = respiratoryPose(p, scale * (1 + weight * 0.054));
          assert.ok(expanded.distanceTo(new T.Vector3().fromBufferAttribute(copy, i)) < 0.0002);
        }
        cuts.update(at, 0, false);
        assert.equal(copy.getY(12), back.getY(12));
      }
      const origin = "surface~BP3D3-FMA7333",
        selected = lungView(lungView(origin), "FJ2458");
      assert.equal(lobeBeforeCut(selected), origin);
      assert.equal(lobeBeforeCut(spotView(selected, 2)), origin);
      assert.equal(lobeBeforeCut(spotView(lungView("surface", "FJ2455"), 0)), "surface");
      cuts.update(100, scale, false);
      assert.ok(!cuts.group.visible);
    } finally {
      cuts.dispose();
    }
  });
  await t.test(
    "The closed heart and the cut use the same atlas coordinates on either side of a chamber visit",
    async () => {
      const { cardiacSection } = await import("../../app/body/chamberSection");
      const surface = body.get("heart")!.geometry;
      await prepareRidges();
      const scene = cardiacSection(body);
      const wall = studyFor("heart", "chambers~surface~lv~wall", "run")!;
      const f = snapshot(createBody());
      const a = heartCycle({ heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.15 });
      try {
        let mesh: T.Mesh | undefined;
        scene.group.traverse((o) => {
          if (
            o instanceof T.Mesh &&
            o.geometry.getAttribute("fat") &&
            o.geometry.attributes.position.count === surface.attributes.position.count
          )
            mesh = o;
        });
        assert.ok(mesh);
        const original = surface.attributes.position;
        for (const inside of [false, true, false]) {
          scene.update(f, 0, 0, "lv", 0.93, 0.31, undefined, {
            ...wall,
            pulse: a,
            inRoom: inside ? "lv" : undefined,
          });
          scene.group.updateMatrixWorld(true);
          if (inside) {
            assert.deepEqual(scene.group.position.toArray(), [0, 0, 0]);
            continue;
          }
          for (let i = 0; i < original.count; i += Math.ceil(original.count / 83)) {
            const atlas = new T.Vector3().fromBufferAttribute(original, i);
            const copy = new T.Vector3()
              .fromBufferAttribute(mesh.geometry.attributes.position, i)
              .applyMatrix4(mesh.matrixWorld);
            assert.ok(atlas.distanceTo(copy) < 0.001);
          }
        }
      } finally {
        scene.dispose();
      }
    },
  );
  await t.test(
    "A small pancreatic tributary and main duct contain the journey up to the illustrated join",
    () => {
      const source = body.structures.get("FJ1896")!;
      const cast = new T.Mesh(source, new T.MeshBasicMaterial({ side: T.DoubleSide }));
      const course = new T.CatmullRomCurve3(juiceStations.map((p) => new T.Vector3(...p)));
      const frames = course.computeFrenetFrames(180, false);
      // An outward-facing first hit distinguishes the inside from a
      // neighbouring branch or a line drawn over the outer surface.
      const view = studyFor("pancreas", address("juice-path", "biliary~~juice"), "meal", true)!;
      const room = juicePathScene(body);
      const frame = snapshot(createBody());
      try {
        assert.equal(view.parent, "biliary~~juice");
        const parent = address("pancreas-cut", "", "ductule");
        const entry = studyFor("pancreas", address("juice-path", parent), "meal", true)!;
        assert.ok(entry.replay!.start < 0.1);
        assert.equal(entry.parent, parent);
        const fork = (room: { group: T.Group }) =>
          (room.group.children as T.Mesh[]).find((m) => m.userData.feedsReplay)!.geometry;
        const gland = pancreasSection(body);
        try {
          const a = fork(gland).getAttribute("position"),
            b = fork(room).getAttribute("position");
          assert.ok(a.count > 0);
          assert.equal(a.count, b.count);
          for (let i = 0; i < a.count; i++)
            assert.ok(
              new T.Vector3()
                .fromBufferAttribute(a, i)
                .distanceToSquared(new T.Vector3().fromBufferAttribute(b, i)) < 1e-8,
            );
        } finally {
          gland.dispose();
        }
        assert.equal(studyFor("pancreas", "juice-path", "drink"), null);
        assert.equal(studyFor("gut", "juice-path", "meal", false), null);
        let previous = -1;
        for (let k = 0; k <= 100; k++) {
          const t = k / 100;
          assert.ok(fluidDistance(t) > previous);
          previous = fluidDistance(t);
          room.update(frame, 0, 0, "", 1, t, false, view);
          assert.ok(juicePosition(t).distanceTo(room.follow!) < 1e-7);
        }
        assert.equal(previous, 1);
        assert.ok(room.follow!.distanceTo(new T.Vector3(...ductEnds.juice.at(-1)!)) < 1e-5);
        for (let i = 0; i <= 180 * fluidDistance(0.928); i++) {
          const origin = course.getPointAt(i / 180);
          for (let j = 0; j < 4; j++) {
            const d = frames.normals[i].clone().applyAxisAngle(frames.tangents[i], (j * Math.PI) / 2);
            const hit = new T.Raycaster(origin, d, 0.001, 5).intersectObject(cast, false)[0];
            assert.ok(hit && hit.face!.normal.dot(d) > 0, `Outside FJ1896 at ${i} in direction ${j}`);
          }
        }
      } finally {
        room.dispose();
        cast.material.dispose();
      }
    },
  );
  await t.test("The moving chest shares a breath and hit positions with both lungs", () => {
    const bones = body.get("bones")!,
      skin = body.get("skin")!;
    const parts = detailsFor(bones.geometry).filter(inWall);
    assert.equal(parts.length, 41);
    const muscle = body.get("muscle")!.geometry;
    const pairs = detailsFor(muscle).filter((p) => /intercostal/i.test(p.name));
    assert.equal(pairs.length, 6);
    assert.deepEqual(
      pairs.map((part) => ribIndex(muscle, part.id)).sort((a, b) => a - b),
      [-3, -2, -1, 1, 2, 3],
    );
    for (const part of pairs) {
      assert.equal(
        muscle.getAttribute("chestShift").getW(muscle.index!.getX(part.start)),
        ribIndex(muscle, part.id),
      );
    }
    assert.equal(parts.filter((p) => /rib$/i.test(p.name)).length, 24);
    const f = { ...snapshot(createBody()), tidal: 900 };
    function draw(phase: number) {
      paint(body, null, f, f, 0, phase, -1, "run", false, "Activity", 75, null, null, 0, false, "lungs");
    }
    const spine = bones.geometry.getAttribute("position"),
      ids = bones.geometry.index!;
    const sternum = parts.find((p) => p.id === "FJ3178")!;
    const index = ids.getX(sternum.start);
    const shift = bones.geometry.getAttribute("chestShift");
    assert.equal(shift.getW(index), ribIndex(bones.geometry, sternum.id));
    const read = () => bones.getVertexPosition(index, new T.Vector3());
    draw(0);
    const resting = read();
    assert.ok(resting.equals(new T.Vector3().fromBufferAttribute(spine, index)));
    draw(1);
    const lifted = read();
    assert.ok(lifted.y > resting.y + 3 && lifted.z > resting.z + 3, "the sternum rises and advances");
    const uniform = bones.material.uniforms.chestMotion.value.x;
    assert.equal(uniform, body.get("lungs")!.material.uniforms.breath.value);
    assert.equal(uniform, skin.material.uniforms.chestMotion.value.x);
    const onScreen = resting
      .clone()
      .addScaledVector(new T.Vector3().fromBufferAttribute(shift, index), uniform / 16);
    assert.ok(lifted.distanceTo(onScreen) < 1e-6);
    const n = (x: number, z: number) => chestMotion(x, 1260, z, false, new T.Vector3());
    assert.ok(n(125, 5).x > 2 && n(-125, 5).x < -2);
    assert.ok(n(0, -65).length() < 0.01);
    draw(0);
    assert.ok(resting.equals(read()));
  });
  await t.test(
    "A ray through either pupil lands on its lid during closure and returns to the same eye",
    () => {
      const face = body.get("face")!,
        g = face.geometry;
      const ray = new T.Raycaster();
      const id = (x: number) => {
        ray.set(new T.Vector3(x, 1595.7, 131), new T.Vector3(0, 0, -1));
        const h = ray.intersectObject(face)[0];
        return picked(g, h.faceIndex!)?.id;
      };
      for (const [seconds, hit] of [
        [0, "eye"],
        [1.69, "lid"],
        [2.9, "eye"],
      ] as const) {
        moveLids(g, headBlink(seconds));
        assert.equal(id(-31), "surface~face-right-" + hit);
        assert.equal(id(29.75), "surface~face-left-" + hit);
      }
      const part = exteriorList(detailsFor(g), "face").find((a) => a.id === "surface~face-left-lid")!;
      const copy = closeUp(g, part, false);
      moveLids(copy, 0.8);
      moveLids(g, 0.8);
      const expected = closeUp(g, part, false);
      assert.deepEqual(copy.getAttribute("position").array, expected.getAttribute("position").array);
      moveLids(g, 0);
    },
  );
  await t.test("Both sides of the face resolve in place, including the two pinnae from a single mesh", () => {
    const g = body.get("face")!.geometry,
      ranges = detailsFor(g),
      list = exteriorList(ranges, "face");
    assert.equal(list.length, 83);
    assert.equal(new Set(list.map((p) => p.id)).size, list.length);
    assert.equal(
      list.reduce((a, p) => a + p.count, 0),
      g.index!.count,
    );
    for (const part of list) {
      for (const piece of part.pieces ?? [part]) {
        assert.equal(picked(g, piece.start / 3)?.id, part.id);
        assert.equal(picked(g, (piece.start + piece.count) / 3 - 1)?.id, part.id);
      }
      const surface = closeUp(g, part, false);
      surface.computeBoundingBox();
      assert.ok(surface.boundingBox!.min.distanceTo(part.bounds.min) < 0.002, part.name);
      assert.ok(surface.boundingBox!.max.distanceTo(part.bounds.max) < 0.002, part.name);
      if (part.name.startsWith("Right")) assert.ok(part.bounds.max.x < 1, part.name);
      if (part.name.startsWith("Left")) assert.ok(part.bounds.min.x > -2, part.name);
      assert.equal(surface.getAttribute("faceTissue").count, surface.getAttribute("position").count);
    }
    const f = snapshot(createBody());
    paint(body, "face", f, f, 0.4, 0.35, -1, "meal", false, "Surface", 0);
    assert.ok(body.get("bones")!.visible && body.get("bones")!.material.transparent);
    assert.ok(body.get("face")!.visible && !body.get("face")!.material.transparent);
  });
  await t.test("Both pinnae remain in front of the fitted skin in the walking portrait", () => {
    const f = snapshot(createBody());
    const face = body.get("face")!,
      skin = body.get("skin")!;
    showFaceLayer(face.geometry, false, true);
    const sample = (sign: number) => {
      const ray = new T.Raycaster(new T.Vector3(sign * 154, 1581, -16), new T.Vector3(-sign, 0, 0));
      const first = ray.intersectObjects([skin, face])[0];
      return first.object === skin ? "skin" : picked(face.geometry, first.faceIndex!)?.id;
    };
    // The depth pass must use the same fit without changing the atlas in other studies.
    paint(body, null, f, f, 0, 0, -1, "run", false);
    assert.equal(sample(-1), "surface~face-right-ear");
    assert.equal(sample(1), "surface~face-left-ear");
    paint(body, "face", f, f, 0, 0, -1, "meal", false, "Surface", 0);
    assert.equal(sample(-1), "skin");
    assert.equal(sample(1), "skin");
    showFaceLayer(face.geometry, false);
  });
  await t.test(
    "Chewing and expression have matching surfaces in both layers, with working picks underneath",
    () => {
      const face = body.get("face")!,
        g = face.geometry;
      const layer = detailsFor(body.get("muscle")!.geometry);
      const list = exteriorList(detailsFor(g), "face");
      assert.equal(layer.length, 461);
      for (const e of expressions) {
        const part = list.find((p) => p.id === "surface~face-" + e.code)!;
        assert.equal(part.name, e.name);
        assert.equal(part.site!.text, e.text);
        const m = layer.find((p) => p.id === e.id);
        if (!e.muscle) {
          assert.equal(m, undefined);
          continue;
        }
        assert.ok(m);
        assert.ok(m.bounds.equals(part.bounds));
        assert.equal(functionOf(m), e.text);
      }
      const ray = new T.Raycaster(new T.Vector3(145, 1549, 36), new T.Vector3(-1, 0, 0));
      const hits = () => ray.intersectObject(face).map((h) => picked(g, h.faceIndex!)!.id);
      assert.equal(hits()[0], "surface~face-left-masseter");
      showFaceLayer(g, false, true);
      assert.ok(!hits().some((id) => /masseter|gums|molars/.test(id)));
      const uncovered = detailsFor(g).filter((d) => d.start < g.drawRange.count);
      assert.equal(
        uncovered.reduce((n, d) => n + d.count, 0),
        g.drawRange.count,
      );
      assert.deepEqual([...new Set(uncovered.map((d) => d.id.replace("surface~face-", "")))].sort(), [
        "left-ear",
        "left-eye",
        "left-lid",
        "lips",
        "right-ear",
        "right-eye",
        "right-lid",
      ]);
      showFaceLayer(g, true);
      assert.equal(hits()[0], "surface~face-gums");
      assert.ok(hits().includes("surface~face-molars"));
      showFaceLayer(g, false);
      assert.equal(hits()[0], "surface~face-left-masseter");
    },
  );
  await t.test(
    "A shared bite holds the upper attachment still, carries the lower one and lands at the duct outlet",
    () => {
      const scene = chewingScene(body),
        frame = snapshot(createBody());
      const cheek = studyFor("stomach", "chew~body~~cheek", "meal")!;
      const inside = studyFor("stomach", "chew~body", "meal")!;
      assert.equal(cheek.cheek, true);
      const meshes: T.Mesh[] = [];
      scene.group.traverse((o) => {
        if (o instanceof T.Mesh) meshes.push(o);
      });
      const find = (id: string) => meshes.find((m) => m.userData.reference === id)!;
      const jaw = find("FJ3289"),
        m = find("surface~face-left-masseter");
      const p = m.geometry.getAttribute("position");
      const bind = p.clone();
      const point = (q: typeof p, i: number) => new T.Vector3().fromBufferAttribute(q, i);
      const duct = salivaPath(body);
      assert.equal(duct.points.length, 49);
      const origin = new T.Vector3(478, 4, 69);
      const ray = new T.Raycaster(origin, new T.Vector3(27, 9, -16).sub(origin).normalize());
      const sample = (at: number, view: typeof cheek) => {
        scene.update(frame, 0, 0, "", 1, at, false, view);
        scene.group.updateMatrixWorld(true);
        const tube = find("left-parotid-duct").geometry.getAttribute("position");
        const outlet = new T.Vector3();
        for (let i = tube.count - 18; i < tube.count - 1; i++) outlet.add(point(tube, i));
        assert.ok(outlet.multiplyScalar(1 / 17).distanceTo(duct.getPoint(1)) < 0.001);
        return meshes
          .filter((m) => m.name === "bite")
          .map((m) => m.geometry.getAttribute("position").array.slice());
      };
      for (const at of [0.08, 0.2, 0.32, 0.44, 0.83, 0.08]) {
        const pieces = sample(at, cheek);
        let top = 0,
          low = 0;
        for (let i = 0; i < p.count; i++) {
          const from = point(bind, i),
            actual = point(p, i);
          if (from.y >= 1571) {
            top++;
            assert.ok(actual.distanceTo(from) < 0.001);
          }
          if (from.y <= 1531) {
            low++;
            const expected = jaw.localToWorld(from);
            assert.ok(expected.distanceTo(m.localToWorld(actual)) < 0.001);
          }
        }
        assert.ok(top > 10 && low > 10);
        assert.equal(scene.pick(ray), "masseter");
        assert.deepEqual(sample(at, inside), pieces);
        assert.notEqual(scene.pick(ray), "masseter");
      }
      scene.dispose();
    },
  );
  await t.test(
    "A nasal breath clears the lining, turns through a continuous throat and reverses in place",
    async () => {
      await prepareNose();
      const f = snapshot(createBody());
      const view = nasalBreath(body);
      const set = (phase: number, chest = false) => {
        const b = breathAt(f, phase);
        view.update(
          f,
          0,
          b.full,
          "",
          1,
          0,
          false,
          studyFor("lungs", "air-entry~activity" + (chest ? "~~chest" : ""), "run")!,
          b,
        );
        view.group.updateMatrixWorld(true);
        return b;
      };
      set(0.21);
      const roots = view.group.getObjectsByProperty("name", "jaw"),
        sling = view.group.getObjectsByProperty("name", "floor");
      assert.ok(roots.some((m) => m.userData.reference === "FJ3289"));
      assert.ok(roots.some((m) => m.userData.reference === "FJ3375"));
      assert.equal(
        roots.filter(
          (m) =>
            Number(m.userData.reference?.slice(2)) >= 1268 && Number(m.userData.reference?.slice(2)) <= 1281,
        ).length,
        14,
      );
      for (const id of [1556, 1580, 1583, 2750, 2751])
        assert.ok(sling.some((m) => m.userData.reference === "FJ" + id));
      for (const [y, z, part] of [
        [1514, 49, "floor"],
        [1531, 52, "tongue"],
        [1545, 61, "jaw"],
        [1536, 2, "throat"],
      ] as const) {
        assert.equal(view.pick(new T.Raycaster(new T.Vector3(400, y, z), new T.Vector3(-1, 0, 0))), part);
        assert.equal(studyFor("lungs", "air-entry~activity~" + part, "run")?.target, part);
      }
      const walls = view.group.getObjectsByProperty("name", "throat") as T.Mesh[];
      const a = walls.find((m) => m.userData.rim)!,
        b = walls.find((m) => m.userData.junction)!;
      const p = a.geometry.getAttribute("position"),
        q = b.geometry.getAttribute("position");
      for (let i = 0; i < 33; i++)
        assert.ok(
          a
            .localToWorld(new T.Vector3().fromBufferAttribute(p, p.count - 33 + i))
            .distanceTo(b.localToWorld(new T.Vector3().fromBufferAttribute(q, i))) < 0.001,
        );
      for (const high of [false, true]) {
        const c = inspiredPath(high);
        let last = c.getPoint(0);
        for (let i = 1; i <= 120; i++) {
          const next = c.getPoint(i / 120);
          const hit = view.pick(
            new T.Raycaster(last, next.clone().sub(last).normalize(), 0.001, next.distanceTo(last)),
          );
          assert.ok(!hit, "Stream crosses " + hit + " at step " + i);
          last = next;
        }
      }
      for (const path of ["main", "roof"]) {
        let flow: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined;
        view.group.traverse((m) => {
          if (m instanceof T.Mesh && m.userData.current === path) flow = m;
        });
        assert.ok(flow);
        const uniform = flow.material.uniforms.state.value as T.Vector4;
        for (const phase of [0, 0.21, 0.42, 0.71, 1]) {
          const breath = set(phase);
          assert.equal(uniform.x, breath.full);
          assert.equal(flow.visible, [0.21, 0.71].includes(phase));
          if (flow.visible) assert.equal(uniform.y, phase === 0.71 ? 1 : 0);
        }
      }
      set(0.2, true);
      const from = new T.Vector3(607, 1392, 1152);
      for (const [x, y, z, name] of [
        [36, 1343, -20, "bronchi"],
        [55, 1320, 0, "lungs"],
        [46, 1180, 56, "diaphragm"],
      ] as const) {
        assert.equal(view.pick(new T.Raycaster(from, new T.Vector3(x, y, z).sub(from).normalize())), name);
      }
      view.dispose();
    },
  );
  await t.test(
    "Both lungs connect the main fork to the named segmental trees inside a continuous wall",
    async () => {
      await Promise.all([prepareNose(), prepareCast()]);
      const actual = groupBranches(detailsFor(body.get("bronchi")!.geometry)).filter((p) => lobeView(p));
      assert.deepEqual(actual.map((p) => p.id).sort(), branches.map((p) => p.id).sort());
      const view = nasalBreath(body),
        f = snapshot(createBody()),
        b = breathAt(f, 0.21);
      const origin = new T.Vector3(0, 0, passageEye.radius);
      const ray = new T.Raycaster(origin, new T.Vector3(0, 0, -1), 0.015);
      const openings = new Set<string>();
      for (const part of actual) {
        const study = studyFor("lungs", "air-entry~activity!" + part.id + "~~to-" + part.id, "run")!;
        assert.equal(study.bronchus, part.id);
        assert.equal(study.parent, "activity~" + part.id);
        const [main, split] = splitStops(part.id)!;
        assert.ok(0 < main && main < split && split < 100);
        const { eye } = onBranch(part.id, 1);
        assert.ok(part.bounds.containsPoint(eye), part.id);
        for (const at of [0, main, split, 90, segmentEntry, 96, 97, 98, 99, 100]) {
          view.update(f, 0, b.full, "", at / 100, 0, false, study, b);
          view.group.updateMatrixWorld(true);
          const cast = view.group.getObjectByName("bronchial lumen") as T.Mesh;
          const hit = ray.intersectObject(cast)[0];
          assert.ok(
            hit && hit.distance > 1 && hit.face!.normal.clone().transformDirection(cast.matrixWorld).z > 0,
            "See a facing wall at " + part.id + " " + at,
          );
          const id = view.pick(ray);
          assert.ok(id && /^FJ\d+$/.test(id));
          if (at >= segmentEntry) {
            assert.ok(hit.distance > 15, part.id + " at " + at + "% should look along the remaining lumen");
            assert.equal(id, part.id, "The camera must face the segment that was selected");
            const corridor = cast.geometry.getAttribute("corridor");
            assert.ok(corridor.getX(hit.face!.a) > 0.9, "The same wall carries the route");
          }
          if (at >= 90) openings.add(id);
        }
        // The current reverses at the same place in the named lumen. It
        // cannot intercept a tap or remain as a streak at zero flow.
        const gas = view.group
          .getObjectsByProperty("isMesh", true)
          .find((m) => m.userData.current === "bronchial") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
        assert.ok(gas?.visible);
        const state = gas.material.uniforms.air.value as T.Vector3;
        assert.equal(state.y, 0);
        assert.ok(state.x > 0 && state.z > 0);
        assert.equal(ray.intersectObject(gas).length, 0);
        const atEnd = view.pick(ray);
        const p = gas.geometry.getAttribute("position");
        const bounds = new T.Box3().setFromBufferAttribute(p as T.BufferAttribute);
        assert.ok(bounds.containsPoint(eye), part.id);
        for (const phase of [0.71, 0.42, 1]) {
          const cycle = breathAt(f, phase);
          view.update(f, 0, cycle.full, "", 1, 0, false, study, cycle);
          view.group.updateMatrixWorld(true);
          assert.equal(view.pick(ray), atEnd);
          assert.equal(gas.visible, phase === 0.71);
          if (phase === 0.71) assert.equal(state.y, 1);
        }
      }
      assert.deepEqual(
        branches.filter((p) => !openings.has(p.id)).map((p) => p.id),
        [],
      );
      assert.equal(studyFor("lungs", "air-entry~activity~~to-FJ9999", "run"), null);
      view.dispose();
    },
  );
  {
    const outline = upperProfile(body.get("skin")!.geometry)
      .split(" ")
      .map((p) => p.split(",").map(Number));
    assert.equal(lobeProfiles(body.get("lungs")!.geometry).length, 5);
    const nose = airwayPosition(0),
      turn = airwayPosition(0.36),
      fork = airwayPosition(1);
    assert.ok(turn[0] - nose[0] > 80 && fork[1] - turn[1] > 150);
    for (let step = 0; step <= 100; step++) {
      const [x, y] = airwayPosition(step / 100);
      const row = outline.filter((p) => p[1] === Math.round(y / 2) * 2);
      assert.equal(row.length, 2);
      assert.ok(row[0][0] <= x && x <= row[1][0], "Inside the upper airway profile at " + step);
    }
  }
  await t.test(
    "Travel follows the nasal opening through the folds and arrives at two joined, selectable bronchi",
    async () => {
      await Promise.all([prepareNose(), prepareCast()]);
      const f = snapshot(createBody()),
        view = nasalBreath(body);
      const inside = studyFor("lungs", "air-entry~air-entry!activity~~inside", "run")!;
      const origin = new T.Vector3(0, 0, passageEye.radius);
      const see = (at: number, phase = 0.21) => {
        const b = breathAt(f, phase);
        view.update(f, 0, b.full, "", at, 0, false, inside, b);
        view.group.updateMatrixWorld(true);
        const { eye, aim, frame } = alongAirway(at);
        assert.ok(eye.applyMatrix4(frame).distanceTo(origin) < 1e-7);
        const q = aim.applyMatrix4(frame);
        assert.ok(Math.hypot(q.x, q.y) < 1e-7 && q.z < 0);
      };
      const ray = (x: number, y = 0, end = Infinity) =>
        new T.Raycaster(origin, new T.Vector3(x, y, -1).normalize(), 0.015, end);
      see(0.61);
      const parts = view.group
        .getObjectsByProperty("name", "cords")
        .filter((m) => m.userData.side) as T.Mesh[];
      assert.equal(parts.length, 2);
      const width = () => {
        const x = parts.map((m) => m.geometry.getAttribute("position").getX(20 * 45));
        return Math.abs(x[1] - x[0]);
      };
      const wide = width();
      see(0.61, 0.71);
      assert.ok(width() > 0 && width() < wide * 0.85);
      see(0.61);
      assert.equal(width(), wide);
      for (const at of [
        0, 0.1, 0.26, 0.33, 0.39, 0.46, 0.54, 0.59, 0.61, 0.63, 0.65, 0.66, 0.67, 0.69, 0.78, 0.94, 1,
      ]) {
        see(at);
        assert.ok(!view.pick(ray(0, 0, 0.44)), "Near wall in front of camera at " + at);
      }
      for (const phase of [0.21, 0.71]) {
        see(1, phase);
        assert.equal(view.pick(ray(-0.33)), "right-main");
        assert.equal(view.pick(ray(0.33)), "left-main");
      }
      // Look into both routes from the last station in the windpipe.
      // The cast and the view at the fork are the same on both sides.
      const cast = view.group.getObjectByName("bronchial lumen") as T.Mesh;
      const held = cast.matrixWorld.clone();
      for (const id of ["FJ2458", "FJ2443"]) {
        const route = studyFor("lungs", "air-entry~activity~~to-" + id, "run")!;
        const b = breathAt(f, 0.71);
        view.update(f, 0, b.full, "", 0, 0, false, route, b);
        view.group.updateMatrixWorld(true);
        assert.equal(view.group.getObjectByName("bronchial lumen"), cast);
        assert.ok(held.elements.every((x, i) => Math.abs(x - cast.matrixWorld.elements[i]) < 1e-6));
        assert.equal(view.pick(ray(-0.33)), "FJ2539");
        assert.equal(view.pick(ray(0.33)), "FJ2450");
      }
      // The cast has a single open rim here, exactly on the end of
      // the tracheal lining. The join must have no other open edges.
      see(1);
      const p = cast.geometry.getAttribute("position"),
        faces = cast.geometry.getIndex()!.array,
        edges = new Map<number, number>();
      for (let i = 0; i < faces.length; i += 3)
        for (let j = 0; j < 3; j++) {
          const a = faces[i + j],
            b = faces[i + ((j + 1) % 3)];
          if (p.getY(a) < 1384 || p.getY(b) < 1384 || Math.abs(p.getX(a)) > 16 || Math.abs(p.getX(b)) > 16)
            continue;
          const edge = Math.min(a, b) * p.count + Math.max(a, b);
          edges.set(edge, (edges.get(edge) ?? 0) + 1);
        }
      const rim = [...edges].filter(([, n]) => n === 1);
      assert.equal(rim.length, 44);
      const lining = view.group
        .getObjectsByProperty("name", "airway")
        .filter((o): o is T.Mesh => o instanceof T.Mesh && o.visible)
        .map((o) => o.geometry.getAttribute("position"));
      assert.ok(
        lining.some((points) =>
          Array.from({ length: 44 }, (_, j) => j).every(
            (j) =>
              new T.Vector3()
                .fromBufferAttribute(points, j)
                .distanceTo(new T.Vector3().fromBufferAttribute(p, p.count - 44 + j)) < 1e-5,
          ),
        ),
      );
      for (const [edge] of rim) {
        assert.equal(p.getY(Math.floor(edge / p.count)), 1394);
        assert.equal(p.getY(edge % p.count), 1394);
      }
      view.update(
        f,
        0,
        0,
        "",
        0.6,
        0,
        false,
        studyFor("lungs", "air-entry~activity~~throat", "run")!,
        breathAt(f, 0.2),
      );
      view.group.updateMatrixWorld(true);
      assert.ok(!cast.visible);
      assert.ok(cast.localToWorld(new T.Vector3()).length() < 0.001);
      view.dispose();
    },
  );
  await t.test("A selected surface opens the matching site and obeys the active experiment", () => {
    const parts = [...body.values()].flatMap((m) => detailsFor(m.geometry));
    for (const [region, id, expected] of [
      ["kidneys", "kidney-right", "kidney~surface!kidney-right~ureter"],
      ["kidneys", "renalA-left", "kidney~surface!renalA-left~blood"],
      ["thyroid", "FJ3671", "thyroid~surface!FJ3671~left"],
      ["parathyroids", "FJ3674", "parathyroid~surface!FJ3674~upper-left"],
      ["brain", "FJ1770", "eyes~surface!FJ1770"],
      ["liver", "lateral", "liver-cut~surface!lateral~FJ3126"],
      ["pancreas", "tail", "pancreas-cut~surface!tail~cluster-12"],
      ["pancreas", "pancreaticBend", "bend~surface!pancreaticBend"],
    ] as const) {
      const part = exteriorList(parts, region, false, true).find((p) => p.id === "surface~" + id)!;
      assert.equal(partEntry(region, part, "meal", true)?.destination, expected);
    }
    const large = exteriorList(parts, "gut", true, true).find((p) => p.id === "surface~large~activity")!;
    assert.ok(partEntry("gut", large, "meal", true)?.destination.startsWith("colon-path~"));
    assert.equal(partEntry("gut", large, "drink", false), undefined);
  });
  await t.test("An organ stays distinct while nearby walls and connections remain visible", () => {
    const f = snapshot(createBody());
    for (const [trial, id, others] of [
      ["meal", "stomach", ["gut", "liver", "pancreas", "esophagus", "portal"]],
      ["meal", "pancreas", ["gut", "stomach", "liver", "mesenteric"]],
      ["drink", "kidneys", ["bladder", "adrenals"]],
      ["drink", "bladder", ["kidneys", "ureters"]],
      ["run", "heart", ["lungs", "airway", "pulmonaryA", "pulmonaryV"]],
      ["run", "lungs", ["heart", "liver"]],
    ] as const) {
      paint(
        body,
        null,
        f,
        f,
        0.34,
        0.2,
        -1,
        trial,
        trial !== "run",
        "Activity",
        100,
        null,
        null,
        0,
        false,
        id,
      );
      const chosen = body.get(id)!;
      assert.ok(chosen.visible && !chosen.material.transparent, id);
      for (const key of others) {
        const m = body.get(key)!;
        assert.ok(m.visible && m.material.transparent && !m.material.depthWrite, id + " near " + key);
        assert.ok(m.material.uniforms.nearby.value > 0, key);
      }
      assert.ok(body.get("bones")!.material.uniforms.nearby.value < 0);
    }
    paint(body, null, f, f, 0, 0, -1, "meal", true);
    assert.ok([...body.values()].every((m) => m.material.uniforms.nearby.value === 0));
    paint(body, "stomach", f, f, 0, 0, -1, "meal", false, "Surface");
    assert.equal(body.get("portal")!.visible, false);
  });
  await t.test("Sweat leaves the exterior as mist or follows a connected downhill path", () => {
    const effects = transfers(body);
    const { outer, drops, vapor, trails } = effects;
    try {
      const faces = new Set(outer.faces);
      let fall = 0;
      for (let i = 0; i < 128; i++) {
        const path = outer.downhill(outer.drop(i), 11);
        fall += path[0].point.y - path.at(-1)!.point.y;
        for (const [j, s] of path.entries()) {
          assert.ok(faces.has(s.face));
          if (!j) continue;
          const prev = path[j - 1];
          assert.ok(s.point.y <= prev.point.y);
          assert.ok(s.point.distanceTo(prev.point) < 13);
          if (i % 31 === 0) assert.ok(outer.nearest(s.point).point.distanceTo(s.point) < 1e-4);
        }
      }
      assert.ok(fall > 128 * 48);
      const f = { ...snapshot(createBody()), sweat: 5.19, efficiency: 0.75 };
      const run = (efficiency: number, only?: string, dt = 0) =>
        effects.update("heat", null, { ...f, efficiency }, dt, true, undefined, undefined, only);
      run(0.75);
      const n = drops.count,
        m = vapor.count,
        tracks = trails.count;
      const state = () => Array.from(drops.instanceMatrix.array.slice(0, 16 * n));
      const at = state();
      assert.ok(Math.abs(m / n - 0.75) < 0.01 && tracks > 0);
      run(0.75, "runoff");
      assert.equal(vapor.count, 0);
      assert.equal(drops.count, n - m);
      assert.equal(trails.count, tracks);
      run(0.75, "vapor");
      assert.equal(trails.count, 0);
      assert.equal(drops.count, m);
      run(0.25);
      assert.equal(drops.count, n);
      assert.ok(Math.abs(vapor.count / n - 0.25) < 0.01 && trails.count > tracks * 2);
      run(0.75);
      assert.deepEqual(state(), at);
      const lens = new T.PerspectiveCamera(27, 1306 / 580, 1, 11000);
      lens.position.set(0, 914.036, 3935.766);
      lens.lookAt(0, 855, 0);
      lens.updateMatrixWorld();
      const ray = new T.Raycaster();
      const hit = (x: number, y: number, limit?: number) => {
        ray.setFromCamera(new T.Vector2((x - 30) / 653 - 1, 1 - (y - 73) / 290), lens);
        return effects.water.pick(
          ray.ray,
          lens,
          580,
          1.9,
          limit ?? ray.intersectObject(body.get("skin")!)[0]?.distance,
        );
      };
      const picked = hit(572, 353)!;
      assert.equal(picked.kind, "Mist");
      assert.equal(picked.source, 35);
      assert.equal(hit(572, 353, 120), undefined, "no plumes through the foreground");
      assert.equal(hit(642, 347)?.kind, "Runoff");
      assert.equal(hit(642, 355)?.source, hit(642, 347)?.source);
      run(0.75, "vapor");
      assert.equal(hit(642, 347), undefined);
      assert.equal(hit(572, 353)?.source, picked.source);
      run(0.75, "runoff");
      assert.equal(hit(572, 353), undefined);
      assert.equal(hit(642, 347)?.source, 45);
      for (const [id, spot] of effects.water.sites.entries()) {
        const patch = atEmission(spot.point, id, true);
        const selected = chosenSkin(studyBead(studyBead(patch), 0));
        assert.equal(selected?.source, id);
        assert.equal(selected?.bead, 0);
        assert.ok(selected!.point!.distanceTo(spot.point) < 0.87);
        for (const fraction of [0.25, 0.75]) {
          assert.equal(evaporates(0, fraction, id), (id * 0.754877666) % 1 < fraction);
        }
      }
      assert.equal(chosenSkin(atEmission(picked.point, 780))?.source, undefined);
      assert.ok(beadPresent(0, f.sweat, picked.source) && !beadPresent(0, 0.3, picked.source));
      assert.ok(evaporates(0, 0.75, picked.source) && !evaporates(0, 0.25, picked.source));
      // The second trail remains a trail in the patch,
      // even though the unlinked example at pore zero evaporates.
      assert.ok(!evaporates(0, 0.75, 45) && evaporates(0, 0.75));
      run(0.75);
      run(0.75, undefined, 0.25);
      assert.notDeepEqual(state(), at);

      // The plume above the abdomen crosses the left forearm in front
      // view. The same point must keep naming the arm through the motion.
      lens.aspect = 737.65625 / 429;
      lens.updateProjectionMatrix();
      ray.setFromCamera(new T.Vector2((2 * 0.13) / lens.aspect, 1 - 2 * 0.415), lens);
      const arm = ray.intersectObject(body.get("skin")!)[0];
      assert.equal(skinName(arm.point), "Left forearm");
      effects.water.update(0.4375, f.sweat, f.efficiency);
      const passing = effects.water.pick(ray.ray, lens, 429, 1.9)!;
      assert.equal(passing.kind, "Mist");
      assert.equal(skinName(passing.point), "Abdomen");
      for (const pad of [1.9, 4]) {
        assert.equal(effects.water.pick(ray.ray, lens, 429, pad, arm.distance), undefined);
      }
      // At touch width, a distant trail is almost invisible while the
      // arm is selected. Its padding must shrink with the visible water.
      lens.aspect = 362 / 326;
      lens.updateProjectionMatrix();
      ray.setFromCamera(new T.Vector2(32 / 362, 1 - 506 / 326), lens);
      const leg = ray.intersectObject(body.get("skin")!)[0];
      assert.equal(skinName(leg.point), "Left lower leg");
      effects.water.update(0.47, f.sweat, f.efficiency, arm.point);
      assert.equal(effects.water.pick(ray.ray, lens, 326, 4, leg.distance), undefined);
    } finally {
      effects.dispose();
    }
  });
  await t.test("Whole-body steps keep skin, vessels, bones and muscle together under a pick", async (t) => {
    const scene = new T.Scene(),
      walk = exercisePose(body, scene);
    const parts = ["skin", "muscle", "veins", "vessels", "bones"] as const;
    const start = new T.Vector3(90, 170, 0);
    const group = parts.map((key) => {
      const mesh = body.get(key)!,
        p = mesh.geometry.getAttribute("position");
      const v = new T.Vector3();
      let i = 0,
        best = Infinity;
      for (let j = 0; j < p.count; j++) {
        const d = v.fromBufferAttribute(p, j).distanceToSquared(start);
        if (d < best) {
          best = d;
          i = j;
        }
      }
      const position = () => mesh.getVertexPosition(i, new T.Vector3());
      const rest = position();
      return { key, i, mesh, rest, position };
    });
    const muscles = body.get("muscle")!;
    const uv = muscles.geometry.getAttribute("uv");
    const mask = (id: string) => {
      const detail = detailsFor(muscles.geometry).find((d) => d.id === id)!;
      const values = new Set<boolean>();
      for (let j = detail.start; j < detail.start + detail.count; j++) {
        const i = muscles.geometry.index!.getX(j);
        values.add(exposedInExercise(new T.Vector2(uv.getX(i), uv.getY(i))));
      }
      return values;
    };
    for (const suffix of ["", "M"]) {
      assert.deepEqual(
        mask("FJ1464" + suffix),
        new Set([false, true]),
        "See through the medial chest, keep the sides",
      );
      assert.deepEqual(mask("FJ1520" + suffix), new Set([true]), "Keep the back of the trapezius");
      assert.deepEqual(mask("FJ1452" + suffix), new Set([false, true]), "Keep the oblique over the flank");
      assert.deepEqual(mask("FJ1433" + suffix), new Set([true]), "Keep the thigh");
    }
    const hips = detailsFor(muscles.geometry).filter((part) => /tensor fasciae latae/i.test(part.name));
    assert.equal(hips.length, 2);
    let traveled = 0;
    for (const phase of [0, 0.12, 0.25, 0.38, 0.5, 0.64, 0.78, 0.92]) {
      walk.show(true, phase);
      for (const sign of [-1, 1]) {
        const palm = new T.Vector3(sign * 254, 847, 28);
        const face = palm.clone().add(new T.Vector3(0, 0, 20));
        const foot = new T.Vector3(sign * 94, 60, -23);
        for (const point of [palm, face, foot]) walk.project(point, "skin");
        assert.ok((face.x - palm.x) * sign < -15, "The palm turns toward this thigh");
        assert.ok(palm.x * sign > 190, "The wrist stays clear of the pelvis");
        if (phase === 0 || phase === 0.5) assert.ok(palm.z * foot.z < 0, "Arm opposes leg at heel strike");
      }
      for (const hip of hips) {
        const i = muscles.geometry.index!.getX(hip.start);
        const point = muscles.getVertexPosition(i, new T.Vector3());
        const pin = new T.Vector3().fromBufferAttribute(muscles.geometry.getAttribute("position"), i);
        walk.project(pin, "muscle");
        assert.ok(point.distanceTo(pin) < 5, "hip muscle must follow pelvis and thigh");
      }
      const offsets = group.map(({ key, i, mesh, position, rest }) => {
        const point = position(),
          pin = rest.clone();
        walk.project(pin, key, mesh, i);
        assert.ok(point.distanceTo(pin) < 0.001, key + " pin");
        return point.sub(rest);
      });
      traveled = Math.max(traveled, Math.abs(offsets[0].z));
      for (const d of offsets)
        assert.ok(d.distanceTo(offsets[0]) < 78, "moving shin stays within the skin envelope");
      const neck = detailsFor(muscles.geometry).find((d) => d.id === "FJ1558")!;
      let checked = 0;
      for (let j = neck.start; j < neck.start + neck.count; j += 13) {
        const i = muscles.geometry.index!.getX(j);
        const pin = new T.Vector3().fromBufferAttribute(muscles.geometry.getAttribute("position"), i);
        if (pin.y <= 1450 || pin.y >= 1520) continue;
        walk.project(pin, "skin");
        assert.ok(muscles.getVertexPosition(i, new T.Vector3()).distanceTo(pin) < 0.18);
        checked++;
      }
      assert.ok(checked > 0);
      const eye = new T.Vector3(30, 1600, 71);
      const insert = eye.clone().applyMatrix4(body.get("face")!.matrix);
      walk.project(eye, "skin");
      assert.ok(eye.distanceTo(insert) < 0.001, "moving eye stays in its socket");
      const heart = body.get("heart")!,
        point = new T.Vector3(25, 1240, 29);
      const pin = point.clone();
      walk.project(pin, "heart");
      assert.ok(point.applyMatrix4(heart.matrix).distanceTo(pin) < 0.001);
    }
    // Both the loupe and the marker must use the geometry under the
    // cursor at the frozen phase, including an ankle far from its rest pose.
    for (const [key, id] of [
      ["bones", "FJ3381"],
      ["bones", "FJ3277"], // radius turns with the left wrist
      ["bones", "FJ3391"], // ulna follows the right elbow
      ["muscle", "FJ1487M"],
      ["vessels", "FJ2143"],
      ["veins", "FJ2171"],
    ] as const) {
      const source = body.get(key)!;
      const part = detailsFor(source.geometry).find((d) => d.id === id)!;
      const mesh = new T.Mesh(closeUp(source.geometry, part, false), source.material.clone());
      try {
        for (const t of [0.08, 0.72]) {
          walk.show(true, t, mesh, key, part);
          assert.equal(mesh.frustumCulled, false);
          const fitted = new T.Box3();
          walk.fitPart(part, t, fitted);
          const v = new T.Vector3(),
            shown = new T.Box3(),
            data = mesh.geometry.getAttribute("position");
          for (let i = 0; i < data.count; i++) {
            v.fromBufferAttribute(data, i);
            walk.project(v, key, mesh, i);
            shown.expandByPoint(v);
          }
          assert.ok(
            shown.min.distanceTo(fitted.min) < 0.001 && shown.max.distanceTo(fitted.max) < 0.001,
            part.name,
          );
        }
      } finally {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }
    const vastus = detailsFor(muscles.geometry).find((part) => part.id === "FJ1443")!;
    const enlarged = new T.Mesh(closeUp(muscles.geometry, vastus, true), muscles.material.clone());
    const point = new T.Vector3(),
      box = new T.Box3();
    for (const phase of [0.12, 0.74972]) {
      walk.fitPart(vastus, phase, box);
      walk.show(true, phase, enlarged, "muscle", vastus);
      assert.equal(enlarged.material.uniforms.takingStep.value, true);
      assert.equal(enlarged.material.defines.STEP, 1);
      assert.equal(enlarged.frustumCulled, false);
      assert.equal(
        enlarged.material.uniforms.walkSignal.value,
        0,
        "No trace was recorded at the inner thigh",
      );
      assert.ok(enlarged.geometry.hasAttribute("strideLink"));
      const positions = enlarged.geometry.getAttribute("position");
      const shown = new T.Box3();
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i);
        walk.project(point, "muscle", enlarged, i);
        shown.expandByPoint(point);
      }
      assert.ok(
        shown.min.distanceTo(box.min) < 5 && shown.max.distanceTo(box.max) < 5,
        "Framing follows the posed thigh after refinement",
      );
    }
    enlarged.geometry.dispose();
    enlarged.material.dispose();
    const entries = detailsFor(muscles.geometry);
    for (const [id, peak, low] of [
      ["FJ1442", 0.08, 0.82],
      ["FJ1394", 0.46, 0.87],
      ["FJ1439", 0.05, 0.53],
      ["FJ1395", 0.99, 0.32],
    ] as const) {
      for (const mirrored of [false, true]) {
        const part = entries.find((d) => d.id === id + (mirrored ? "M" : ""))!;
        const muscle = new T.Mesh(closeUp(muscles.geometry, part, false), muscles.material.clone());
        const sample = (phase: number, active = true) => {
          walk.show(active, (phase + (mirrored ? 0.5 : 0)) % 1, muscle, "muscle", part);
          return muscle.material.uniforms.walkSignal.value;
        };
        assert.ok(sample(peak) > sample(low) * 3, part.name);
        assert.equal(sample(peak, false), 0, "Standing removes the example");
        muscle.geometry.dispose();
        muscle.material.dispose();
      }
    }
    await t.test("Arm and calf muscles keep their attachments on both sides through a stride", () => {
      type Surface = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      // Pick the nearest two vertices once, before the stride. Letting
      // the pair change at every pose would hide a sliding attachment.
      function gap(a: Surface, b: Surface, at: T.Vector3, limit = 2) {
        const p = new T.Vector3(),
          q = new T.Vector3(),
          va = a.geometry.getAttribute("position"),
          vb = b.geometry.getAttribute("position");
        let best = Infinity,
          iA = 0,
          iB = 0;
        for (let i = 0; i < va.count; i++) {
          p.fromBufferAttribute(va, i);
          if (p.distanceTo(at) > 42) continue;
          for (let j = 0; j < vb.count; j++) {
            const d = p.distanceToSquared(q.fromBufferAttribute(vb, j));
            if (d < best) {
              best = d;
              iA = i;
              iB = j;
            }
          }
        }
        assert.ok(best < limit * limit);
        return () => {
          p.fromBufferAttribute(va, iA);
          q.fromBufferAttribute(vb, iB);
          walk.project(p, "muscle", a, iA);
          walk.project(q, "bones", b, iB);
          return p.distanceTo(q);
        };
      }
      for (const side of ["", "M"])
        for (const id of ["FJ1394", "FJ1397", "FJ1437"]) {
          const part = entries.find((s) => s.id === id + side)!;
          const m = new T.Mesh(closeUp(muscles.geometry, part, false), muscles.material);
          const chain = musclePull(scene, body, part.id)!;
          const [origin, tendon, heel] = chain.entries;
          assert.equal(tendon.site.id, "FJ1405" + side);
          assert.equal(heel.site.id, side ? "FJ3256" : "FJ3360");
          const distances = [
            gap(m, origin.mesh, new T.Vector3(...origin.site.near)),
            gap(m, tendon.mesh, new T.Vector3(side ? 79 : -79, id === "FJ1437" ? 144 : 224, -64)),
            gap(tendon.mesh, heel.mesh, new T.Vector3(...heel.site.near)),
          ];
          for (let step = 0; step < 20; step++) {
            walk.show(true, step / 20);
            chain.draw(tendon.site.id, walk.project);
            for (const measure of distances) assert.ok(measure() < 2, part.name + " at " + step / 20);
            const aim = tendon.position.clone();
            const ray = new T.Raycaster(aim.clone().add(new T.Vector3(0, 0, -300)), new T.Vector3(0, 0, 1));
            assert.equal(chain.pick(ray)?.id, tendon.site.id);
          }
          chain.dispose();
          m.geometry.dispose();
        }
      for (const side of ["", "M"])
        for (const id of [1478, 1512, 1486, 1487, 1479, 1477, 1480]) {
          const part = entries.find((p) => p.id === "FJ" + id + side)!;
          const muscle = new T.Mesh(closeUp(muscles.geometry, part, false), muscles.material);
          const chain = musclePull(scene, body, part.id)!;
          const start = chain.entries[0],
            end = chain.entries.at(-1)!;
          const flexor = id === 1478 || id === 1512;
          const tendon = flexor ? chain.entries[1] : undefined;
          if (tendon) {
            assert.equal(tendon.site.id, "FJ1478" + side);
            const g = tendon.mesh.geometry;
            const pos = g.getAttribute("position");
            assert.ok(
              g.index!.count > 0 && g.index!.count < entries.find((p) => p.id === tendon.site.id)!.count,
            );
            // Long triangles can straddle the soft boundary. An
            // invisible extension into the arm must not take a tap.
            chain.draw("");
            let upper = 0;
            for (let j = 0; j < g.index!.count; j += 3) {
              const tri = [0, 1, 2]
                .map((k) => new T.Vector3().fromBufferAttribute(pos, g.index!.getX(j + k)))
                .sort((a, b) => a.y - b.y);
              assert.ok(tri[0].y < 1160);
              if (tri[2].y < 1180) continue;
              const point = tri[2].clone().lerp(tri[0].clone().lerp(tri[1], 0.5), 0.14);
              const ray = new T.Raycaster(point.add(new T.Vector3(0, 0, -100)), new T.Vector3(0, 0, 1));
              if (!ray.intersectObject(tendon.mesh, false).length) continue;
              upper++;
              assert.notEqual(chain.pick(ray)?.id, tendon.site.id);
            }
            assert.ok(upper > 0);
            const aim = tendon.position.clone().add(new T.Vector3(0, 0, 100));
            assert.equal(chain.pick(new T.Raycaster(aim, new T.Vector3(0, 0, -1)))?.id, tendon.site.id);
          }
          const origin = gap(muscle, start.mesh, new T.Vector3(...start.site.near), 3);
          const insertion = gap(tendon?.mesh ?? muscle, end.mesh, new T.Vector3(...end.site.near), 3);
          for (let step = 0; step < 16; step++) {
            walk.show(true, step / 16);
            chain.draw("", walk.project);
            assert.ok(origin() < 3 && insertion() < 3, part.name + " at " + step / 16);
          }
          chain.dispose();
          muscle.geometry.dispose();
        }
      assert.equal(musclePull(scene, body, "FJ1439"), undefined);
    });
    assert.ok(traveled > 135);
    walk.show(false, 0);
    for (const part of group) assert.ok(part.position().equals(part.rest));
    assert.equal(body.get("heart")!.matrixAutoUpdate, true);
    walk.dispose();
  });
  {
    const d = largeIntestine(body),
      view = studyFor("gut", "colon-path~large", "meal")!;
    const frame = snapshot(createBody()),
      parcel = d.group.children.find((m) => m.name === "sample") as T.Mesh;
    d.group.updateMatrixWorld(true);
    try {
      for (const [hour, part] of [
        [4, ""],
        [6, "ascending"],
        [12, "transverse"],
        [19, "descending"],
        [26, "rectum"],
      ] as const) {
        view.colon = colonAt([{ hour: 5, share: 1 }], hour, false, true);
        d.update(frame, 0, 0, "", 1, 0, false, view);
        assert.equal(parcel.visible, !!part);
        if (!part) continue;
        parcel.geometry.computeBoundingBox();
        const point = parcel.geometry.boundingBox!.getCenter(new T.Vector3());
        point.z = 800;
        assert.equal(d.pick(new T.Raycaster(point, new T.Vector3(0, 0, -1))), part);
      }
      for (const [x, y, part] of [
        [-102, 1021, "ascending"],
        [0, 1095, "transverse"],
        [95, 1010, "descending"],
        [55, 939, "sigmoid"],
        [-3, 879, "rectum"],
        [-99, 968, "cecum"],
      ] as const) {
        const r = new T.Raycaster(new T.Vector3(x, y, 800), new T.Vector3(0, 0, -1));
        assert.equal(d.pick(r), part);
        d.update(frame, 0, 0, part, 0, 0, false, view);
        assert.equal(d.pick(r), part);
        d.update(frame, 0, 0, "", 1, 0, false, view);
      }
      // Look along the actual fitted geometry on both sides of the
      // flexures and before arrival. Every open view must be enclosed.
      const inside = studyFor("gut", "colon-path~colon-path!large!transverse~~inside", "meal")!;
      const eye = new T.Vector3(0, 0, passageEye.radius);
      const targets = new Set<string>();
      for (const h of [4, 7, 9, 12, 15, 18, 21, 24, 26]) {
        inside.colon = colonAt([{ hour: 5, share: 1 }], h, false, true);
        for (const position of [0, 0.23, 0.65, 1]) {
          d.update(frame, 0.12, 0, "", position, 0, false, inside);
          d.group.updateMatrixWorld(true);
          for (const [x, y, z] of [
            [0, 0, -1],
            [0, -1, -1],
            [0, 1, 0],
            [-1, 0, 0],
            [0, 0, 1],
          ]) {
            const key = d.pick(new T.Raycaster(eye, new T.Vector3(x, y, z).normalize()));
            assert.ok(key, "open gap at " + [h, position, x, y, z]);
            targets.add(key);
          }
        }
      }
      for (const key of ["lining", "folds", "fluid", "sample"]) assert.ok(targets.has(key), key);
      const caps = d.group.getObjectByName("gas") as T.InstancedMesh;
      const water = d.group.getObjectByName("fluid") as T.Mesh<T.BufferGeometry, T.Material>;
      const showAt = (hour: number, fast: boolean, fibre: boolean) => {
        inside.colon = colonAt([{ hour: 5, share: 1 }], hour, fast, fibre);
        d.update(frame, 0, 0, "", 0.23, 0, false, inside);
        d.group.updateMatrixWorld(true);
        return caps.count;
      };
      const early = showAt(6, false, true);
      assert.ok(early > 20 && caps.visible && water.material.transparent && !water.material.depthWrite);
      // The illuminated band must follow the part of the folded
      // surface actually under water. The dry wall stays unmarked.
      const lining = d.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry>;
      const contact = () => {
        const level = lining.geometry.getAttribute("line"),
          wall = lining.geometry.getAttribute("slope");
        let wet = 0,
          deepest = 0;
        for (let i = 0; i < level.count; i++) {
          const depth = wall.getX(i) - level.getX(i);
          if (depth > 0) {
            assert.ok(wall.getX(i) > 0, "dry roof marked as wet");
            deepest = Math.max(deepest, depth);
            wet++;
          }
        }
        return { wet, deepest };
      };
      const high = contact();
      assert.ok(high.deepest > 0.61 && high.wet > 100);
      showAt(20, false, true);
      const low = contact();
      assert.ok(low.wet > 0 && low.wet < high.wet * 0.62 && low.deepest < high.deepest * 0.5);
      showAt(4, false, true);
      assert.equal(contact().wet, 0);
      showAt(6, false, true);
      assert.deepEqual(contact(), high);
      const hit = new T.Vector3(),
        matrix = new T.Matrix4();
      let gas = false;
      for (let i = 0; i < caps.count; i++) {
        caps.getMatrixAt(i, matrix);
        assert.ok(matrix.elements.every(Number.isFinite));
        hit.set(0, 0.54, 0).applyMatrix4(matrix).applyMatrix4(caps.matrixWorld);
        if (!gas) gas = d.pick(new T.Raycaster(eye, hit.sub(eye).normalize())) === "gas";
      }
      assert.ok(gas, "at least one cap can be selected in the passage");
      const waterBalance = () => [inside.colon!.water, inside.colon!.recovered, inside.colon!.uptake];
      const content = waterBalance();
      assert.equal(showAt(6, false, false), 0);
      assert.ok(!caps.visible && water.visible);
      assert.deepEqual(waterBalance(), content);
      assert.ok(showAt(16, false, true) < early && caps.count > 0);
      assert.equal(showAt(16, true, true), 0);
      assert.equal(showAt(26, false, true), 0);
      assert.equal(showAt(4, false, true), 0);
      assert.ok(!water.visible);
      inside.mixAt = 0;
      showAt(12, false, true);
      const lens = new T.PerspectiveCamera(passageEye.fov, 1.94, 0.01, 400);
      lens.position.copy(eye);
      lens.updateMatrixWorld();
      const chosen = d.visibleStrand!(lens);
      assert.match(chosen ?? "", /^strand-\d+$/);
      const fibre = d.group.getObjectByName("fibre") as T.Mesh<T.BufferGeometry, T.Material>;
      const band = fibre.children[0] as T.Mesh<T.BufferGeometry, T.Material>;
      d.update(frame, 0, 0, chosen ?? "", 0.23, 0, false, inside);
      assert.ok(band.visible && band.geometry.drawRange.count > 0 && fibre.material.opacity < 0.3);
      assert.equal(band.geometry.getAttribute("position"), fibre.geometry.getAttribute("position"));
      const origins = new T.Vector3();
      const screen = new T.Vector3();
      const probe = new T.Raycaster();
      const first = band.geometry.drawRange.start;
      let picked = 0;
      if (band.visible)
        for (let j = 1; j < 16; j++) {
          const k = band.geometry.index!.getX(first + j * 24 + 9);
          origins
            .fromBufferAttribute(band.geometry.getAttribute("position"), k)
            .applyMatrix4(band.matrixWorld);
          screen.copy(origins).project(lens);
          probe.setFromCamera(new T.Vector2(screen.x, screen.y), lens);
          if (d.pick(probe) === chosen) {
            picked++;
          }
        }
      assert.ok(picked > 0, "a click on the original geometry selects the marked strand");
      const before = band.geometry.drawRange.start;
      showAt(12, false, false);
      assert.ok(!band.visible && !d.visibleStrand!(lens));
      showAt(12, false, true);
      d.update(frame, 0, 0, chosen ?? "", 0.23, 0, false, inside);
      assert.ok(band.visible && band.geometry.drawRange.start === before);
      // Outside again, near-wall clipping and raycasts must be restored.
      d.update(frame, 0, 0, "", 1, 0, false, view);
      d.group.updateMatrixWorld(true);
      assert.equal(
        d.pick(new T.Raycaster(new T.Vector3(-102, 1021, 800), new T.Vector3(0, 0, -1))),
        "ascending",
      );
    } finally {
      d.dispose();
    }
  }
  {
    const frame = snapshot(createBody());
    for (const key of ["thyroid", "parathyroids", "thymus", "adrenals"] as const) {
      const g = body.get(key)!.geometry;
      const pieces = exteriorList(detailsFor(g), key);
      assert.deepEqual(pieces.map((e) => e.id.split("~")[1]).sort(), [...landmarks[key].ids].sort());
      assert.equal(
        pieces.reduce((n, p) => n + p.count, 0),
        g.index!.count,
      );
      for (const p of pieces) {
        assert.equal(picked(g, p.start / 3)?.id, p.id);
        assert.equal(picked(g, (p.start + p.count) / 3 - 1)?.id, p.id);
        const m = closeUp(g, p, false);
        m.computeBoundingBox();
        const center = m.boundingBox!.getCenter(new T.Vector3());
        if (p.name.startsWith("Left")) assert.ok(center.x > 0);
        if (p.name.startsWith("Right")) assert.ok(center.x < 0);
        m.dispose();
      }
    }
    const section = adrenalScene(body, true);
    const probes = [
      [-7.91, -2.64],
      [-16.24, 1.62],
      [2.8, 4.46],
      [1.61, 4.46],
      [-6.72, 4.46],
      [-7.91, 10.14],
    ];
    const sample = (u: number) => {
      section.update(frame, 0.016, 0, "", u);
      section.group.updateMatrixWorld(true);
      return probes.map(([x, y]) =>
        section.pick(new T.Raycaster(new T.Vector3(x, y, 35), new T.Vector3(0, 0, -1))),
      );
    };
    assert.deepEqual(
      sample(0),
      probes.map(() => "capsule"),
    );
    assert.deepEqual(sample(1), ["supply", "cords", "net", "core", "nerve", "vein"]);
    assert.deepEqual(
      sample(0),
      probes.map(() => "capsule"),
    );
    section.dispose();
    const lobe = thymusScene(body, true);
    for (const [t, site] of [
      [0.38, "cortex"],
      [0.67, "medulla"],
      [0.99, "blood"],
    ] as const) {
      lobe.update(frame, 0, 0, "", 1, t);
      lobe.group.updateMatrixWorld(true);
      const cell = lobe.group.getObjectByName("cell")!;
      assert.equal(cell.userData.site, site);
      assert.ok(cell.position.x > 0);
      assert.equal(
        lobe.pick(
          new T.Raycaster(new T.Vector3(cell.position.x, cell.position.y, 35), new T.Vector3(0, 0, -1)),
        ),
        "cell",
      );
    }
    lobe.dispose();
  }
  {
    await prepareNose();
    const scene = flavorScene(body),
      f = snapshot(createBody());
    const update = (t: number, pinched: boolean, open = 1) => {
      const d = studyFor("stomach", "flavor~chew!body" + (pinched ? "~~pinched" : ""), "meal")!;
      scene.update(f, 0, 0, "", open, t, false, d);
      scene.group.updateMatrixWorld(true);
    };
    update(0.71, false);
    const parts: T.Mesh[] = [];
    scene.group.traverse((o) => {
      if (o instanceof T.Mesh) parts.push(o);
    });
    const names = (id: string) => parts.filter((o) => o.name === id);
    const lining = names("passage").find((m) => !m.userData.septum)!;
    const roof = names("smell")[0];
    const gate = names("passage").find((m) => m.userData.septum)!;
    const noseWalls = [lining, roof].map(
      (m) => new T.Mesh(m.geometry, new T.MeshBasicMaterial({ side: T.DoubleSide })),
    );
    for (const high of [true, false]) {
      const path = aromaRoute(high);
      for (let i = 1; i < 120; i++) {
        const u = (8 + ((path.points.length - 1 - 8) * i) / 120) / (path.points.length - 1);
        const p = path.getPoint(u);
        const hits = new T.Raycaster(new T.Vector3(1, p.y, p.z), new T.Vector3(-1, 0, 0)).intersectObjects(
          noseWalls,
        );
        assert.equal(
          hits.filter((h) => h.point.x > p.x).length % 2,
          1,
          "center outside air space " + high + " " + i,
        );
      }
    }
    noseWalls.forEach((m) => m.material.dispose());
    assert.equal(lining.geometry.index!.count + roof.geometry.index!.count, 26000 * 3);
    assert.equal(names("nerve").length, 7);
    assert.equal(names("bite").length, 19);
    assert.equal(gate.visible, false);
    const sweet = names("tongue").find((m) => m instanceof T.InstancedMesh && m.count < 82)!;
    const sense = (p: T.Mesh) => (p.material as T.MeshStandardMaterial).emissiveIntensity;
    const on = sense(sweet);
    assert.ok(on > 0 && sense(roof) > 0);
    assert.ok(names("nerve").every((m) => sense(m) > 0));
    update(0.71, true);
    assert.equal(sense(sweet), on);
    assert.equal(sense(roof), 0);
    assert.ok(names("nerve").every((m) => sense(m) === 0));
    update(0.71, false, 0);
    assert.equal(gate.visible, true);
    assert.equal(sense(sweet), on);
    scene.dispose();
  }
  {
    await prepareTouch();
    const s = touchScene(body),
      f = snapshot(createBody());
    const show = (held: boolean) => {
      const study = studyFor("brain", "touch~~finger~left" + (held ? "-held" : ""), "run")!;
      s.update(f, 0, 1, "", 1, 0.97, false, study);
      s.group.updateMatrixWorld(true);
    };
    show(false);
    const part = (key: string, side = 1) => {
      const a = s.group.children.find(
        (child) =>
          child.name === key && child instanceof T.Mesh && child.material.uniforms.energized.value === side,
      );
      assert.ok(a, key);
      return a as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    };
    const tip = part("finger"),
      median = part("median"),
      right = part("cortex");
    const a = tip.geometry.getAttribute("position"),
      b = median.geometry.getAttribute("position");
    let gap = Infinity;
    const pa = new T.Vector3(),
      pb = new T.Vector3();
    for (let i = 0; i < a.count; i++)
      if (a.getY(i) > 858)
        for (let j = 0; j < b.count; j++)
          if (b.getY(j) < 867)
            gap = Math.min(gap, pa.fromBufferAttribute(a, i).distanceTo(pb.fromBufferAttribute(b, j)));
    assert.ok(gap < 0.8, "index branch to median nerve " + gap);
    assert.ok(new T.Box3().setFromObject(tip).min.x > 240);
    assert.ok(new T.Box3().setFromObject(right).max.x < 0);
    assert.equal(right.material.uniforms.phase.value, 0.97);
    show(true);
    assert.equal(right.material.uniforms.halt.value, 1);
    assert.ok(right.material.uniforms.phase.value < 0.19);
    for (const id of ["crossing", "cord", "relay", "cortex"])
      assert.ok(part(id).geometry.getAttribute("arrival").getX(0) > 0.19);
    show(false);
    assert.equal(right.material.uniforms.halt.value, 0);
    s.dispose();
  }
  {
    const effects = transfers(body);
    try {
      // The atlas also contains an inward-facing shell of almost the
      // same size. It must never supply surface droplets.
      const { outer, near, drops } = effects;
      assert.equal(outer.faces.length, 22379);
      assert.ok(outer.area > 1.77e6 && outer.area < 1.79e6);
      for (const { point, name } of landmarksOnSkin) {
        assert.ok(outer.nearest(point).point.distanceTo(point) < 0.5);
        assert.ok(outer.nearest(point).normal.z > 0.78);
        assert.ok(skinName(point).toLowerCase().includes(name.toLowerCase()));
        const mark = showSkin("activity", point, point);
        assert.ok(chosenSkin(mark)?.anchor?.equals(point));
        assert.equal(chosenSkin(pickSkin(mark, point))?.point, undefined);
        for (const path of outer.field(point)) {
          assert.ok(path.at(-1)!.point.y < path[0].point.y);
          for (let i = 1; i < path.length; i++) assert.ok(path[i].point.distanceTo(path[i - 1].point) < 5);
        }
      }
      const p = landmarksOnSkin[1].point;
      assert.equal(chosenSkin("surface~999,601,31"), undefined);
      const f = { ...snapshot(createBody()), sweat: 5.19, efficiency: 0.75 };
      effects.update("heat", "skin", f, 0.22, true);
      assert.ok(drops.visible && !near.group.visible && drops.count > 200);
      effects.update("heat", "skin", f, 0.23, true, p, p);
      const pose = Array.from(near.water.instanceMatrix.array);
      const vapor = near.mist.count;
      const tracks = near.film.count;
      assert.ok(tracks > 0);
      const mtx = new T.Matrix4(),
        axis = new T.Vector3(),
        foot = new T.Vector3();
      // The caps sit on the actual forearm. Their openings turn with
      // its slope, as opposed to following the camera.
      for (let i = 0; i < near.water.count; i += 6) {
        near.water.getMatrixAt(i, mtx);
        foot.setFromMatrixPosition(mtx);
        const hit = outer.nearest(foot);
        assert.ok(foot.distanceTo(hit.point) < 0.42, "attached cap " + i);
        axis.setFromMatrixColumn(mtx, 2);
        if (axis.length() > 0.025) assert.ok(axis.normalize().dot(hit.normal) > 0.67, "outward cap " + i);
      }
      for (let i = 0; i < tracks; i++) {
        near.film.getMatrixAt(i, mtx);
        assert.ok(mtx.elements.every(Number.isFinite));
        assert.ok(new T.Vector3().setFromMatrixColumn(mtx, 1).y >= -1e-5);
      }
      assert.ok(near.group.visible && !drops.visible && near.water.count === 49 && vapor > 0);
      effects.update("heat", "skin", f, 0, true, p, p);
      assert.deepEqual(Array.from(near.water.instanceMatrix.array), pose);
      effects.update("heat", "skin", { ...f, efficiency: 0.25 }, 0, true, p, p);
      assert.ok(near.mist.count < vapor && near.film.count > 2 * tracks);
      assert.notDeepEqual(Array.from(near.water.instanceMatrix.array), pose);
      const frame = showSkin("surface", p, p);
      for (let i = 0; i < 66; i++) {
        assert.equal(chosenSkin(studyBead(frame, i))?.bead, i);
        for (const a of [0.06, 0.46, 0.711, 0.995]) {
          assert.ok(Math.abs(beadAge(i, skinClock(i, a)) - a) < 1e-6);
        }
        if (evaporates(i, 0.25)) assert.ok(evaporates(i, 0.75));
      }
      assert.equal(studyBead(studyBead(frame, 3)), frame);
      assert.equal(chosenSkin(frame + "~bead-66")?.bead, undefined);
      near.update(p, 0.64, 5.19, 0.75, 0);
      const high = near.marker.clone();
      assert.equal(near.pick(high, 1.4), 0);
      const layer = near.water.geometry.getAttribute("emphasis");
      assert.equal(layer.getX(0), 1);
      assert.ok(layer.getX(1) < 0.3);
      near.update(p, 0.64, 5.19, 0.25, 0);
      assert.ok(near.marker.y < high.y - 4);
      near.update(p, 0.64, 0.25, 0.25, 15);
      assert.equal(layer.getX(1), 1, "missing bead must not dim the patch");
      near.update(p, 0.64, 5.19, 0.75, 0);
      assert.ok(near.marker.distanceTo(high) < 1e-7);
      // The pair isolates one sample of the original skin patch.
      // Its footprint and growth agree before the two endings diverge.
      const hand = effects.water.sites[35].point;
      const one = (u: number, wet: boolean, rate = 5.19) => {
        near.update(hand, u, rate, wet ? 0.25 : 0.75, 0, 35, true);
        near.water.getMatrixAt(0, mtx);
        return {
          mark: near.marker.clone(),
          matrix: mtx.clone(),
          trail: near.film.count,
          vapor: near.mist.count,
        };
      };
      assert.ok(one(0.31, false).matrix.equals(one(0.31, true).matrix));
      assert.equal(Number(near.water.count), 1);
      const drying = one(0.71, false);
      const leaving = one(0.71, true);
      assert.equal(drying.vapor, 1);
      assert.equal(drying.trail, 0);
      assert.equal(leaving.vapor, 0);
      assert.ok(leaving.trail > 2 && leaving.mark.y < drying.mark.y - 4);
      assert.ok(drying.matrix.equals(one(0.71, false).matrix));
      const idle = one(0.71, true, 0.3);
      assert.equal(idle.vapor + idle.trail, 0);
      assert.equal(idle.matrix.determinant(), 0);
      near.update(hand, 0.71, 5.19, 0.75, 0, 35);
      assert.ok(near.water.count > 1);
      near.water.getMatrixAt(0, mtx);
      assert.ok(mtx.equals(drying.matrix));
      effects.update("heat", "skin", f, 0, false);
      assert.ok(!near.group.visible && !drops.visible);
    } finally {
      effects.dispose();
    }
  }
  {
    const muscle = detailsFor(body.get("muscle")!.geometry),
      bones = detailsFor(body.get("bones")!.geometry);
    for (const [id, action] of [
      [1409, "sole outward"],
      [1410, "sole outward"],
      [1411, "lifts the foot"],
      [1438, "pelvis"],
      [1439, "lifts your foot"],
      [1440, "arch"],
      [1504, "inward"],
      [1532, "lift the shoulder blade"],
    ] as const) {
      for (const suffix of ["", "M"]) {
        const key = "FJ" + id + suffix;
        const hit = muscle.find((x) => x.id === key);
        assert.ok(hit, key);
        assert.equal(hit.key, "muscle");
        assert.ok(!bones.some((x) => x.id === key));
        assert.ok(hit.count > 0 && functionOf(hit).includes(action), key);
      }
    }
    assert.ok(bones.some((x) => x.id === "FJ3387" && x.name === "Right tibia"));
    assert.ok(bones.some((x) => x.id === "FJ1405" && x.name === "Right calcaneal tendon"));
  }
  {
    const scene = walkingScene(body),
      f = { ...snapshot(createBody()), exercise: 0.6 };
    const ref = studyFor("muscle", "stride~body~~veins-4", "run")!;
    scene.update(f, 0, 0, "", 1, 0.42, false, ref);
    const route = scene.group.children.find((m) => m instanceof T.Group)!.children as T.SkinnedMesh[];
    const sites = ["sinus", "popliteal", "femoral", "iliac", "cava"];
    const groups = sites.map((name) => route.filter((m) => m.name === name));
    assert.deepEqual(
      groups.slice(1).map((g) => g.length),
      [1, 1, 2, 3],
    );
    const vertices = (m: T.SkinnedMesh) =>
      Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) =>
        m.getVertexPosition(i, new T.Vector3()),
      );
    for (const phase of [0, 0.19, 0.46, 0.59, 0.71, 0.94]) {
      scene.update(f, 0, 0, "", 1, phase, false, ref);
      scene.group.updateMatrixWorld(true);
      const parts = groups.map((g, i) => g.slice(0, i === 0 ? 1 : i === 4 ? 2 : g.length).flatMap(vertices));
      for (let j = 1; j < parts.length; j++) {
        const upper = Math.max(...parts[j - 1].map((v) => v.y));
        const seam = parts[j - 1].filter((p) => p.y > upper - 42);
        assert.ok(
          parts[j].some((p) => seam.some((q) => q.distanceTo(p) < 1.5)),
          sites[j],
        );
      }
    }
    scene.update(f, 0, 0, "", 1, 0.46, false, studyFor("muscle", "stride~body", "run")!);
    assert.equal(route[0].parent!.visible, false);
    scene.dispose();
  }
  {
    const scene = walkingScene(body);
    const f = { ...snapshot(createBody()), exercise: 0.6 };
    const ref = studyFor("muscle", "stride~body", "run")!;
    const items = scene.group.children.filter(
      (m): m is T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial> => m instanceof T.SkinnedMesh,
    );
    const sample = (m: T.SkinnedMesh) => m.getVertexPosition(m.geometry.index!.getX(4), new T.Vector3());
    const pose = (phase: number, target = "", exercise = 0.6) => {
      scene.update({ ...f, exercise }, 0, 0, target, 1, phase, false, ref);
      scene.group.updateMatrixWorld(true);
    };
    const pair = items.filter((m) => m.name === "calf");
    assert.equal(pair.length, 2);
    assert.equal(items.length, 10);
    pose(0.46);
    const [near, far] = pair.sort((a, b) => sample(a).x - sample(b).x);
    assert.ok(near.material.emissiveIntensity > far.material.emissiveIntensity * 3);
    const start = sample(near);
    pose(0.46, "calf");
    assert.deepEqual(start, sample(near));
    assert.ok(items.every((m) => m.material.transparent === (m.name !== "calf")));
    const target = near.geometry.index!;
    const p = sample(near);
    let hits = 0;
    for (let i = 0; i < target.count; i += 180) {
      near.getVertexPosition(target.getX(i), p);
      if (scene.pick(new T.Raycaster(new T.Vector3(-330, p.y, p.z), new T.Vector3(1, 0, 0))) === "calf")
        hits++;
    }
    assert.ok(hits > 2);
    pose(0.96);
    assert.ok(start.distanceTo(sample(near)) > 120);
    assert.ok(near.material.emissiveIntensity < far.material.emissiveIntensity);
    pose(0.46, "", 0);
    assert.equal(near.material.emissiveIntensity, 0);
    assert.deepEqual(
      sample(near),
      new T.Vector3().fromBufferAttribute(near.geometry.getAttribute("position"), target.getX(4)),
    );
    scene.dispose();
  }
  {
    const view = voidingScene(body),
      f = snapshot(createBody());
    const ray = (x: number, y: number) =>
      view.pick(new T.Raycaster(new T.Vector3(x, y, 90), new T.Vector3(0, 0, -1)));
    const sample = (cut: number, mode: string, t = 0.51) => {
      const chosen = studyFor("bladder", "voiding~reservoir~~" + mode, "drink", false, 305)!;
      view.update(f, 0, 0, "", cut, t, false, chosen);
      view.group.updateMatrixWorld(true);
      return view.group.children.find((m) => m.userData.section === 11)!.userData.bore;
    };
    sample(0, "open");
    assert.equal(ray(-2, -11), "prostate");
    const wide = sample(1, "open");
    assert.equal(ray(-2, -11), "urine");
    assert.equal(ray(6, -9), "prostate");
    assert.equal(ray(-14, -25), "sphincter");
    const narrow = sample(1, "narrow");
    assert.ok(narrow < wide * 0.88);
    assert.ok(Math.abs(sample(1, "weak") - wide) < 1e-6);
    sample(1, "weak", 1);
    assert.ok(Math.abs(view.group.userData.stored - 305 * 0.38) < 1e-5);
    assert.notEqual(ray(-2, -11), "urine");
    view.dispose();
  }
  {
    const pit = pituitaryScene(body);
    const baseline = snapshot(createBody());
    const ray = (x: number, y: number) => new T.Raycaster(new T.Vector3(x, y, 20), new T.Vector3(0, 0, -1));
    const g = sagittal(body.get("pituitary")!.geometry);
    assert.equal(contour(g, "z", 0).length, 1);
    for (const amount of [0, 0.28, 0.6, 1]) {
      pit.update(baseline, 0, 0, "", amount);
      pit.group.updateMatrixWorld(true);
      assert.equal(pit.pick(ray(-6, -9)), "front");
      if (amount === 0) assert.equal(pit.pick(ray(-1.4, -4)), "front");
    }
    const active = new Set<string | undefined>();
    for (let i = 0; i < 55; i++)
      for (let j = 0; j < 22; j++) active.add(pit.pick(ray(-2.3 + j * 0.13, -12.6 + i * 0.14)));
    assert.ok(active.has("terminal") && active.has("blood"));
    const endings = pit.group.children.filter((o) => o.name === "terminal" && o.userData.neuron);
    assert.equal(endings.length, 18);
    const nerveHits = Array.from(active).filter((t) => t?.startsWith("neuron-"));
    assert.ok(nerveHits.length >= 12, "Individual endings are accessible through the section");
    const held = nerveHits[0]!;
    pit.update(baseline, 0.3, 0, held, 1);
    pit.group.updateMatrixWorld(true);
    const focused = pit.group.children.filter(
      (o) => o.userData.neuron && (o as T.Mesh<T.BufferGeometry, T.Material>).material.opacity === 1,
    );
    assert.deepEqual(
      focused.map((o) => o.name),
      ["axon", "terminal"],
    );
    assert.ok(focused.every((o) => "neuron-" + o.userData.neuron === held));
    for (const part of endings) {
      const wire = pit.group.children.find(
        (o) => o.name === "axon" && o.userData.neuron === part.userData.neuron,
      ) as T.Mesh;
      const p = wire.geometry.getAttribute("position");
      const lo = new T.Box3().setFromObject(part);
      assert.ok(p.getY(0) > 1 && lo.max.y < -5);
      assert.ok(new T.Box3().setFromObject(wire).intersectsBox(lo));
    }
    pit.dispose();
    g.dispose();
  }
  {
    const routes = lymphReturnScene(body);
    routes.update(snapshot(createBody()), 0, 0, "", 1, 0.66);
    routes.group.updateMatrixWorld(true);
    for (const id of [2103, 2102, 3484, 3465, 3659, 3441, 3485, 3486, 3482, 3645])
      assert.ok(body.structures.get("FJ" + id), "missing vein " + id);
    const ray = (x: number, y: number) =>
      routes.pick(new T.Raycaster(new T.Vector3(x, y, 300), new T.Vector3(0, 0, -1)));
    assert.equal(ray(34, 856), "node");
    assert.equal(ray(54, 904), "pelvis");
    assert.equal(ray(-12, 1170), "vein");
    assert.ok(routes.group.getObjectByName("route")!.position.y > 1250);
    routes.dispose();
  }
  {
    const view = thymusScene(body),
      frame = snapshot(createBody());
    const hit = (x: number, y: number) =>
      view.pick(new T.Raycaster(new T.Vector3(x, y, 100), new T.Vector3(0, 0, -1)));
    const draw = (opening: number, t = 0.38, mode = "") => {
      view.update(frame, 0, 0, "", opening, t, false, studyFor("thymus", "thymus~~~" + mode, "run")!);
      view.group.updateMatrixWorld(true);
    };
    draw(0);
    assert.equal(hit(-19.58, -6.95), "capsule");
    draw(0.5);
    assert.equal(hit(-19.58, -6.95), "cell");
    assert.equal(hit(12, -21), "capsule");
    draw(1);
    assert.equal(hit(12, -21), "medulla");
    assert.equal(hit(-22, -7), "cortex");
    assert.equal(hit(-17, -4), "vein");
    const c = view.group.getObjectByName("cell")!;
    for (const t of [0, 0.04, 0.19, 0.38, 0.56, 0.7, 0.95]) {
      draw(1, t);
      assert.equal(hit(c.position.x, c.position.y), "cell");
      assert.ok(c.visible);
    }
    assert.equal(c.userData.site, "blood");
    draw(1, 0.95, "miss");
    assert.equal(c.visible, false);
    assert.ok(c.position.x < -18);
    draw(1, 0.95, "strong");
    assert.equal(c.visible, false);
    assert.ok(c.position.x > -12);
    view.group.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) assert.ok(obj.count <= obj.instanceMatrix.count);
    });
    view.dispose();
  }
  {
    const view = pinealScene(body),
      frame = snapshot(createBody());
    const hit = (x: number, y = channelY(x)) =>
      view.pick(new T.Raycaster(new T.Vector3(x, y, 13), new T.Vector3(0, 0, -1)));
    const draw = (opening: number, t = 10.5 / 24, room = false) => {
      view.update(
        frame,
        0,
        0,
        "",
        opening,
        t,
        false,
        studyFor("pineal", room ? "pineal~~~room" : "pineal", "run")!,
      );
      view.group.updateMatrixWorld(true);
    };
    draw(0);
    assert.equal(hit(0), "shell");
    draw(0.4);
    assert.equal(hit(-2), "vessel");
    assert.equal(hit(2), "shell");
    draw(1);
    for (let x = -5.16; x < 5.2; x += 0.14) assert.equal(hit(x), "vessel", "Continuity at " + x.toFixed(2));
    assert.equal(hit(-1.5, -1.12), "ending");
    assert.equal(hit(-1, 1), "cells");
    assert.equal(hit(0.8, -0.5), "stroma");
    const cells = view.group.getObjectByName("cells") as T.InstancedMesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    let red: T.InstancedMesh | undefined;
    view.group.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) {
        assert.ok(obj.count > 0 && obj.count <= obj.instanceMatrix.count);
        if (obj.name === "vessel" && obj.geometry.type === "LatheGeometry") red = obj;
      }
    });
    const active = cells.material.emissive.r;
    const before = red!.instanceMatrix.array.slice();
    draw(1, 10.5 / 24, true);
    assert.ok(cells.material.emissive.r < active / 3);
    assert.deepEqual(red!.instanceMatrix.array, before);
    draw(1, 11.25 / 24, true);
    assert.notDeepEqual(red!.instanceMatrix.array, before);
    view.dispose();
  }
  {
    const view = circadianScene(body),
      frame = snapshot(createBody());
    view.update(frame, 0, 0, "", 0, 10.5 / 24);
    view.group.updateMatrixWorld(true);
    const side = (y: number, z: number) =>
      view.pick(new T.Raycaster(new T.Vector3(-120, y - 1540, z), new T.Vector3(1, 0, 0)));
    assert.equal(side(1596, 51), "retina");
    assert.equal(side(1622, 4), "clock");
    assert.equal(side(1497, -32), "relay");
    assert.equal(side(1522, -8), "neck");
    assert.equal(side(1622, -35), "gland");
    for (const n of [4654, 4705, 4690, 3158]) assert.ok(body.structures.has("FJ" + n));
    const surface = (site: string) =>
      (view.group.getObjectByName(site) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
    const a = surface("gland").emissiveIntensity,
      b = surface("relay").emissiveIntensity,
      c = surface("clock").emissiveIntensity;
    view.update(frame, 0, 0, "", 0, 10.5 / 24, false, studyFor("pineal", "night~~~room", "run")!);
    assert.ok(a > surface("gland").emissiveIntensity * 3 && b > surface("relay").emissiveIntensity * 3);
    assert.equal(c, surface("clock").emissiveIntensity);
    view.dispose();
  }
  {
    const view = parathyroidScene(body),
      frame = snapshot(createBody());
    for (const amount of [0, 0.04, 0.5, 0.79, 1]) {
      view.update(frame, 0, 0, "", amount, 0.35);
      view.group.updateMatrixWorld(true);
      view.group.traverseVisible((o) => {
        if (o instanceof T.InstancedMesh)
          assert.ok(o.count <= o.instanceMatrix.count, o.name + " " + o.count + "/" + o.instanceMatrix.count);
        if (o instanceof T.Mesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
      });
      for (const [key, , , x, y, z] of parathyroids) {
        const hit = (h: number) =>
          view.pick(new T.Raycaster(new T.Vector3(x, y, h), new T.Vector3(0, 0, -1)));
        assert.equal(hit(100), key);
        const part = view.group.getObjectByName(key) as T.Mesh;
        const center = new T.Box3().setFromObject(part).getCenter(new T.Vector3());
        assert.ok(center.distanceTo(new T.Vector3(x, y, z)) < 0.25);
        if (amount === 1) assert.ok([key, "bed", "chief", "fat"].includes(hit(z + 18)!));
      }
    }
    const tissue = view.group.getObjectByName("chief") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const active = tissue.material.emissive.r;
    view.update(frame, 0, 0, "", 1, 0.35, false, studyFor("parathyroids", "parathyroid~~~fixed", "run")!);
    assert.ok(active > tissue.material.emissive.r * 4);
    view.dispose();
  }
  {
    const view = thyroidAxis(body),
      frame = snapshot(createBody());
    const ray = (x: number, y: number) => new T.Raycaster(new T.Vector3(x, y, 70), new T.Vector3(0, 0, -1));
    view.update(frame, 0, 0, "", 1, 0.375);
    view.group.updateMatrixWorld(true);
    const neck = view.group.getObjectByName("thyroid")!;
    const extent = new T.Box3().setFromObject(neck);
    assert.ok(extent.min.y < -162 && extent.max.y > -120);
    assert.equal(view.group.getObjectsByProperty("name", "artery").length, 3);
    view.group.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh)
        assert.ok(o.count <= o.instanceMatrix.count, o.name + " " + o.count + "/" + o.instanceMatrix.count);
    });
    const [x, y] = portalPaths[0][6];
    assert.equal(view.pick(ray(x, y)), "portal");
    assert.equal(view.pick(ray(-4.27, -7.41)), "signal");
    const cells = view.group.getObjectByName("signal") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const response = cells.material.emissiveIntensity;
    view.update(
      frame,
      0,
      0,
      "front",
      1,
      0.375,
      false,
      studyFor("thyroid", "thyroid-axis~thyroid~~steady", "run")!,
    );
    assert.ok(response > cells.material.emissiveIntensity);
    assert.ok(cells.material.opacity < 0.2);
    view.update(frame, 0, 0, "", 0, 0.375);
    assert.equal(view.pick(ray(-4.27, -7.41)), "front");
    view.dispose();
  }

  {
    const passage = bodyEsophagus(body.get("stomach")!.geometry, body);
    const active = () =>
      passage.group.children.find((m) => m.name === "bolus" && m.visible) as T.Mesh | undefined;
    const bounds = () => {
      const mesh = active()!;
      mesh.geometry.computeBoundingBox();
      return mesh.geometry.boundingBox!;
    };
    passage.update(1, null, false);
    assert.equal(active(), undefined, "An ordinary meal carries no repeated swallow");
    const windowNow = () => passage.windowAt!;
    assert.equal(windowNow(), undefined);
    const fromLens = () => {
      const { axis, center, scale } = windowNow();
      const camera = new T.PerspectiveCamera(27, 1, 0.1, 900);
      camera.position
        .copy(axis)
        .setLength(scale / (2 * Math.tan((camera.fov * Math.PI) / 360)))
        .add(center);
      camera.lookAt(center);
      camera.updateMatrixWorld(true);
      return camera;
    };
    for (const drink of [false, true]) {
      let y = 1500;
      for (const frame of [77, 100, 132, 184, 205, 221]) {
        passage.update(1, frame, drink);
        passage.group.updateMatrixWorld(true);
        const point = bounds().getCenter(new T.Vector3());
        assert.ok(point.y < y);
        y = point.y;
        const camera = fromLens();
        const spot = point.clone().project(camera);
        assert.ok(Math.hypot(spot.x, spot.y) < 0.52, "The advancing mouthful stays within the moving lens");
        const aim = new T.Raycaster();
        aim.setFromCamera(new T.Vector2(spot.x, spot.y), camera);
        assert.equal(passage.pick(aim)?.object.name, "bolus");
        const ray = new T.Raycaster(new T.Vector3(point.x, point.y, 400), new T.Vector3(0, 0, -1));
        assert.equal(passage.pick(ray)?.object.name, "bolus");
        passage.update(0, frame, drink);
        assert.notEqual(passage.pick(ray)?.object.name, "bolus", "The closed coat hides the contents");
      }
      passage.update(1, 239, drink, true);
      assert.ok(bounds().min.y > 1207, "A late opening holds the contents above the entry");
      passage.update(1, 239, drink);
      assert.ok(bounds().min.y < 1200, "From the same height, the usual swallow has entered");
      passage.update(1, 265, drink);
      if (drink) {
        assert.equal(active(), undefined);
        const pool = passage.group
          .getObjectsByProperty("name", "bolus")
          .find((m) => m.userData.pool && m.visible) as T.Mesh;
        assert.ok(pool.geometry.getAttribute("position").count > 60);
      } else assert.ok(bounds().max.y < 1145);
    }
    const first = {
      ...snapshot(createBody()),
      time: 0,
      water: 0,
      stomach: 75,
      stomachProtein: 24,
      stomachFat: 18,
      mixing: 0,
    };
    // Rewind through the mouth, the bend behind the airway and the neck.
    // The figure and window are two views of one moving surface.
    const beforeThroat = (frame: number, drink: boolean) => {
      passage.update(1, frame, drink, false, first, false, "", true);
      passage.group.updateMatrixWorld(true);
      const p = bounds().getCenter(new T.Vector3());
      const screen = p.clone().project(fromLens());
      assert.ok(Math.hypot(screen.x, screen.y) < 0.5, "Mouthful stays in the section at " + frame);
      const tongue = passage.group.getObjectByName("tongue") as T.Mesh;
      const flap = passage.group.getObjectByName("flap") as T.Mesh;
      assert.ok(tongue && flap);
      const vertices = tongue.geometry.getAttribute("position");
      tongue.geometry.computeBoundingBox();
      const lift = flap.getWorldPosition(new T.Vector3()).y;
      return {
        p,
        lift,
        y: tongue.geometry.boundingBox!.max.y,
        point: vertices.getY(Math.floor(vertices.count / 2)),
      };
    };
    for (const drink of [false, true]) {
      const ready = beforeThroat(0, drink),
        push = beforeThroat(21, drink);
      const past = beforeThroat(42, drink),
        neck = beforeThroat(56, drink);
      assert.ok(ready.p.z > push.p.z + 20);
      assert.ok(push.p.y > past.p.y && past.p.y > neck.p.y);
      assert.ok(past.lift > ready.lift + 7);
      assert.ok(Math.abs(push.y - ready.y) > 0.35);
      assert.deepEqual(beforeThroat(0, drink), ready);
      const alpha = (name: string) =>
        (
          (name === "bolus" ? active()! : passage.group.getObjectByName(name)) as T.Mesh<
            T.BufferGeometry,
            T.Material
          >
        ).material.opacity;
      const tongueAlpha = alpha("tongue"),
        foodAlpha = alpha("bolus");
      const eye = fromLens().position;
      const enamel = passage.group
        .getObjectsByProperty("type", "Mesh")
        .find((m) => m.userData.reference === "FJ1268")!;
      assert.ok(enamel);
      const tongue = passage.group.getObjectByName("tongue") as T.Mesh<T.BufferGeometry, T.Material>;
      const original = [tongue.material.transparent, tongue.material.depthWrite];
      for (const step of [0, 21, 39]) {
        const point = beforeThroat(step, drink).p;
        const ray = new T.Raycaster(new T.Vector3(point.x, point.y, 490), new T.Vector3(0, 0, -1));
        passage.front(1);
        assert.ok(!enamel.parent!.visible);
        assert.equal(alpha("bolus"), foodAlpha);
        assert.ok(alpha("tongue") < tongueAlpha * 0.4);
        assert.equal(passage.pickPassage(ray, [{ id: "tongue" }, { id: "bolus" }], true), "bolus");
        passage.side();
        assert.ok(enamel.parent!.visible);
        assert.equal(alpha("tongue"), tongueAlpha);
        assert.deepEqual([tongue.material.transparent, tongue.material.depthWrite], original);
      }
      beforeThroat(0, drink);
      for (const part of ["tongue", "bolus", ""]) {
        passage.update(1, 0, drink, false, first, false, part, true);
        assert.deepEqual(bounds().getCenter(new T.Vector3()), ready.p);
        assert.deepEqual(fromLens().position, eye);
        assert.equal(alpha("tongue") === tongueAlpha, part !== "bolus");
        assert.equal(alpha("bolus") === foodAlpha, part !== "tongue");
      }
    }
    const arrived = (frame: number, filling = true) => {
      passage.update(1, frame, false, false, first, filling);
      const pieces: T.InstancedMesh[] = [];
      passage.group.traverseVisible((m) => {
        if (m instanceof T.InstancedMesh && m.name === "meal") pieces.push(m);
      });
      assert.equal(pieces.length, 19);
      return pieces;
    };
    const pose = (pieces: T.InstancedMesh[]) =>
      pieces.map((m) => Array.from(m.instanceMatrix.array.slice(0, m.count * 16)));
    // At the inlet the same surfaces move from the flexible tube into
    // the stomach's instanced pieces. Match every vertex at the transfer.
    const fragments = (t: number, late = false, water = false) => {
      passage.update(1, t, water, late, first, false);
      const travelling: T.InstancedMesh[] = [],
        pool: T.InstancedMesh[] = [];
      passage.group.traverseVisible((o) => {
        if (!(o instanceof T.InstancedMesh) || o.count === 0) return;
        if (o.name === "bolus") travelling.push(o);
        if (o.name === "meal") pool.push(o);
      });
      const points: T.Vector3[] = [],
        matrix = new T.Matrix4();
      for (const part of travelling.concat(pool)) {
        const pos = part.geometry.getAttribute("position");
        part.getMatrixAt(0, matrix);
        for (let i = 0; i < pos.count; i++)
          points.push(new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(matrix));
      }
      return { travelling, pool, points };
    };
    const moving = fragments(135);
    assert.equal(moving.travelling.length, 19);
    assert.equal(moving.pool.length, 0);
    assert.ok(moving.points.length > 3000);
    for (const late of [false, true]) {
      let left = late ? 274 : 214,
        right = late ? 302 : 242;
      for (let j = 0; j < 24; j++) {
        const t = 0.5 * (left + right);
        if (swallowAt(t / 30, late).place < releaseAtInlet) left = t;
        else right = t;
      }
      const before = fragments(left, late),
        after = fragments(right, late);
      assert.equal(before.travelling.length, 19);
      assert.equal(before.pool.length, 0);
      assert.equal(after.pool.length, 19);
      assert.equal(after.travelling.length, 0);
      assert.equal(before.points.length, after.points.length);
      for (const [k, p] of before.points.entries()) assert.ok(p.distanceTo(after.points[k]) < 0.001);
    }
    assert.deepEqual(fragments(135).points, moving.points);
    assert.equal(fragments(140, false, true).points.length, 0);
    const one = pose(arrived(265, false));
    const landed = windowNow().center.clone();
    arrived(0);
    assert.ok(windowNow().center.distanceTo(landed) < 0.01, "No camera jump when the first bite lands");
    arrived(330);
    const high = windowNow().center.clone();
    assert.ok(high.y > landed.y + 15, "The window rises with the filling pool");
    assert.deepEqual(pose(arrived(0)), one, "the first bite does not change when filling starts");
    const matrix = new T.Matrix4(),
      p = new T.Vector3();
    const map = body.get("stomach")!.material.uniforms.gastricMap.value;
    assert.ok(map instanceof T.Data3DTexture);
    const { origin, pitch } = stomachGrid;
    const { data, width, height } = map.image;
    const contained = (pos: T.Vector3) =>
      data[
        Math.floor((pos.x - origin[0]) / pitch) +
          width * (Math.floor((pos.y - origin[1]) / pitch) + height * Math.floor((pos.z - origin[2]) / pitch))
      ];
    // Check every frame. A spot check missed pieces crossing the
    // inlet lip for just one frame before clearing the wall.
    for (let frame = 0; frame <= 330; frame++) {
      const pieces = arrived(frame);
      if (frame % 30 === 0) assert.equal(pieces[0].count, 1 + frame / 30);
      for (const m of pieces) {
        for (let k = 0; k < m.count; k++) {
          m.getMatrixAt(k, matrix);
          p.setFromMatrixPosition(matrix);
          assert.ok(contained(p) > 98, "each settled fragment lies in the atlas stomach at " + frame);
        }
      }
    }
    const full = pose(arrived(330));
    arrived(75);
    assert.deepEqual(pose(arrived(330)), full);
    // The same bite positions drive attenuation at the section and
    // the surface. Scrubbing must clear any pieces from a later batch.
    const optics = (t: number, filling = true) => {
      const pieces = arrived(t, filling);
      const surfaces: T.ShaderMaterial[] = [];
      passage.group.traverseVisible((o) => {
        if (o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && o.material.uniforms.pulse)
          surfaces.push(o.material);
      });
      assert.equal(surfaces.length, 2);
      const [u, v] = surfaces.map((s) => s.uniforms);
      for (const name of ["level", "pulse", "bites"]) assert.equal(u[name], v[name]);
      const clumps: T.Vector4[] = u.bites.value.filter((b: T.Vector4) => b.w > 0);
      assert.equal(clumps.length, pieces[0].count);
      return {
        level: u.level.value as number,
        crest: u.pulse.value.w as number,
        centres: clumps.map((b) => b.toArray()),
      };
    };
    const firstLanding = optics(265, false);
    assert.deepEqual(optics(0), firstLanding);
    const early = optics(75),
      splash = optics(171),
      finished = optics(330);
    assert.ok(
      firstLanding.level < early.level && early.level < splash.level && splash.level < finished.level,
    );
    assert.ok(splash.crest > early.crest && splash.crest > finished.crest);
    assert.deepEqual(optics(75), early);
    assert.deepEqual(optics(171), splash);
    assert.deepEqual(optics(330), finished);
    // The magnifier and its leader follow the chosen patch in the liquid.
    // The food stays at the original coordinates in the body.
    const poolPieces = arrived(330);
    const settled = pose(poolPieces);
    assert.equal(finished.centres.length, 12);
    for (const [i, clump] of finished.centres.entries()) {
      passage.update(1, 330, false, false, first, true, "bite-" + (i + 1));
      const { center, point } = windowNow();
      assert.deepEqual(center.toArray(), clump.slice(0, 3));
      assert.deepEqual(point, center.toArray());
      assert.deepEqual(pose(poolPieces), settled);
      const glass = fromLens();
      let selected = 0;
      passage.group.traverseVisible((m) => {
        if (!(m instanceof T.InstancedMesh) || m.name !== "chosen-bite") return;
        m.getMatrixAt(0, matrix);
        const at = p.setFromMatrixPosition(matrix).project(glass);
        assert.ok(Math.hypot(at.x, at.y) < 1, "The selected piece is in the magnifier");
        selected++;
      });
      assert.equal(selected, 19);
    }
    arrived(330);
    assert.deepEqual(windowNow().center, high);
    // Pick the group that is falling, then use the very same ray
    // with the wall closed. The identity follows arrival order even
    // though the renderer packs instances by their final seats.
    const [bx, by] = optics(165).centres[6];
    const fromFront = new T.Raycaster(new T.Vector3(bx, by, 320), new T.Vector3(0, 0, -1));
    passage.group.updateMatrixWorld(true);
    assert.equal(passage.pickIntake(fromFront), "bite-7");
    const focused = (target: string, at = 165) => {
      passage.update(1, at, false, false, first, true, target);
      const seen: T.InstancedMesh[] = [];
      passage.group.traverseVisible((m) => {
        if (m instanceof T.InstancedMesh && m.name === "chosen-bite") seen.push(m);
      });
      return pose(seen);
    };
    const held = focused("bite-7");
    assert.equal(held.length, 19);
    // Compare the direction of a fragment edge independently of the
    // group's translation and size as the bite turns and settles.
    const edge = (m: number[]) => new T.Vector3().fromArray(m).normalize();
    assert.ok(edge(held[0]).angleTo(edge(focused("bite-7", 171)[0])) > 0.1);
    assert.equal(focused("").length, 0);
    assert.deepEqual(focused("bite-7"), held);
    passage.update(0, 165, false, false, first, true);
    assert.equal(passage.pickIntake(fromFront), "stomach");
    const heightAt = (t: number, water: number) => {
      passage.update(1, t, true, false, { ...first, water, stomach: 0, stomachFat: 0, stomachProtein: 0 });
      let y = 0;
      passage.group.traverseVisible((m) => {
        if (!m.userData.height) return;
        assert.ok(m instanceof T.Mesh && m.geometry.index.count > 12);
        y = m.userData.height;
      });
      return y;
    };
    const sip = heightAt(0, 600),
      half = heightAt(150, 600),
      large = heightAt(330, 600);
    assert.equal(sip, 1131);
    assert.ok(large > half && half > sip);
    assert.ok(heightAt(330, 300) < large);
    assert.equal(heightAt(150, 600), half);
    passage.update(1, null, false);
    passage.group.traverseVisible((m) => assert.ok(!m.userData.height && m.name !== "meal"));
    passage.dispose();
  }
  {
    const view = swallowScene(body),
      water = { ...snapshot(createBody()), water: 600 };
    const pool = view.group.getObjectsByProperty("name", "bolus").find((o) => o.userData.pool) as T.Mesh;
    // The waterline follows the full internal surface. The outer atlas
    // is the containment boundary, with muscle between the two.
    view.update(water, 0, 0, "", 0, 0);
    const tree = view.group.getObjectByName("bronchi") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    const atlas = body.get("bronchi")!.geometry;
    const trachea = atlas.userData.details.find((d: { id: string }) => d.id === "FJ2541");
    assert.equal(tree.geometry.index!.count, atlas.index!.count - trachea.count);
    const vertices = tree.geometry.getAttribute("position");
    assert.ok(
      tree.geometry.index!.array.some((i) => vertices.getY(i) > 1400 && Math.abs(vertices.getX(i)) > 25),
    );
    const swallow = { ...studyFor("stomach", "swallow", "drink")!, swallowView: "chest" };
    view.update(water, 0, 0, "", 0.78, 0.2, false, swallow);
    const air = tree.material.uniforms.signal.value;
    assert.ok(tree.visible && air.y < 0);
    view.update(water, 0, 0, "lungs", 0.78, 1.4, false, swallow);
    assert.equal(Math.abs(air.y), 0);
    const retained = air.x;
    view.update(water, 0, 0, "lungs", 0.78, 1.8, false, swallow);
    assert.ok(Math.abs(air.x - retained) < 1e-12);
    view.update(water, 0, 0, "", 0.78, 2.8, false, swallow);
    assert.ok(air.y < 0 && air.x < retained);
    view.update(water, 0, 0, "", 0.78, 2.8, false, { ...swallow, swallowView: "oral" });
    assert.equal(tree.visible, false);
    view.update(water, 0, 0, "", 0, 0);
    const lining = (view.group.getObjectByName("folds") as T.Mesh).geometry;
    const slice = lining.clone().rotateX(Math.PI / 2);
    slice.setIndex(Array.from(lining.index!.array.slice(0, lining.drawRange.count)));
    const coat = body
      .get("stomach")!
      .geometry.clone()
      .rotateX(Math.PI / 2);
    for (const late of [true, false]) {
      let height = 0,
        count = 0;
      for (let tick = 235; tick <= 261; tick++) {
        view.update(water, 0, 0, "", 0.86, tick / 30 + (late ? 2 : 0), late);
        if (!pool.visible) {
          assert.equal(height, 0);
          continue;
        }
        pool.geometry.computeBoundingBox();
        const next = pool.geometry.boundingBox!.max.y;
        assert.ok(next >= height && next <= 1131);
        height = next;
        const outline = contour(slice, "z", height)[0],
          wall = new T.Box2().setFromPoints(outline);
        assert.ok(outline.length > 90);
        const points = pool.geometry.getAttribute("position");
        const surface = new T.Box2();
        for (let i = 0; i < points.count; i++) {
          if (points.getY(i) === height)
            surface.expandByPoint(new T.Vector2(points.getX(i), -points.getZ(i)));
        }
        assert.ok(wall.min.distanceTo(surface.min) + wall.max.distanceTo(surface.max) < 0.005);
        const outside = new T.Box2().setFromPoints(contour(coat, "z", height)[0]);
        assert.ok(outside.containsBox(surface.clone().expandByScalar(1)));
        count++;
      }
      assert.ok(count >= 8);
      assert.equal(height, 1131);
      view.update(water, 0, 0, "", 0.86, 1.3, late);
      assert.ok(!pool.visible);
    }
    const bite = { ...water, water: 0 };
    const [food, sip] = view.group.getObjectsByProperty("name", "bolus") as T.Mesh[];
    const carried = view.group
      .getObjectsByProperty("name", "bolus")
      .filter((o) => o.userData.fragment != null) as T.Mesh[];
    assert.equal(carried.length, 19);
    const jaw = chewingScene(body);
    jaw.update(bite, 0, 0, "", 0, 1);
    const partVertices = (m: T.Mesh) => m.geometry.attributes.position.array;
    const pieces = jaw.group.getObjectsByProperty("name", "bite") as T.Mesh[];
    const handoff = () => {
      view.update(bite, 0, 0, "", 1, 0);
      assert.deepEqual(
        partVertices(view.group.getObjectByName("tongue") as T.Mesh),
        partVertices(jaw.group.getObjectByName("tongue") as T.Mesh),
      );
      for (const [i, mesh] of carried.entries()) {
        assert.ok(mesh.visible);
        assert.deepEqual(partVertices(mesh), partVertices(pieces[i]));
        assert.deepEqual(
          mesh.geometry.getAttribute("grainSpace").array,
          pieces[i].geometry.getAttribute("grainSpace").array,
        );
      }
    };
    handoff();
    const palate = view.group
      .getObjectsByProperty("name", "palate")
      .find((m) => m.userData.reference === "oral-roof") as T.Mesh;
    // Measure the drawn surfaces along a line just inside the cut.
    const mouthPaint = new T.MeshBasicMaterial({ side: T.DoubleSide });
    const roof = new T.Mesh(palate.geometry, mouthPaint);
    const dorsum = new T.Mesh((view.group.getObjectByName("tongue") as T.Mesh).geometry, mouthPaint);
    const height = (m: T.Mesh, z: number) =>
      new T.Raycaster(new T.Vector3(-0.4, 1576, z), new T.Vector3(0, -1, 0)).intersectObject(m, false)[0]!
        .point.y;
    for (const f of [bite, water]) {
      const spacing = (frame: number) => {
        view.update(f, 0, 0, "", 0.87, frame / 30);
        const gap = (z: number) => height(roof, z) - height(dorsum, z);
        return { front: gap(60), back: gap(35), ridge: height(roof, 60), soft: height(roof, 10) };
      };
      const open = spacing(0),
        front = spacing(18),
        rear = spacing(34),
        released = spacing(60);
      assert.ok(open.front > 12 && open.back > 12);
      assert.ok(front.front >= 0 && front.front < 1 && front.back > 8);
      assert.ok(rear.front >= 0 && rear.front < 1 && rear.back >= 0 && rear.back < 1);
      assert.equal(open.ridge, rear.ridge);
      assert.ok(rear.soft > open.soft + 5);
      assert.ok(released.back > 12 && released.front > 12);
      assert.deepEqual(spacing(18), front);
    }
    mouthPaint.dispose();
    handoff();
    view.update(bite, 0, 0, "bolus", 1, 3.5);
    for (const mesh of carried) {
      assert.ok(mesh.visible);
      const pos = mesh.geometry.attributes.position;
      for (let j = 0; j < pos.count; j += 13) assert.ok(pos.getY(j) < 1430 && pos.getY(j) > 1290);
    }
    view.update(water, 0, 0, "", 1, 0);
    assert.ok(carried.every((m) => !m.visible));
    handoff();
    jaw.dispose();
    const frames = timeline("meal", 75, false, null, "mixed");
    const stomach = stomachScene();
    const mealPieces = stomach.group.children.filter((m) => m.userData.crumb) as T.InstancedMesh[];
    assert.equal(mealPieces.length, carried.length);
    for (const time of [0, 48, 0]) {
      stomach.update(frames[time], 0, 0, "", 1, 3.5);
      for (const [i, m] of mealPieces.entries()) {
        for (const key of ["grainSpace", "color"]) {
          assert.deepEqual(m.geometry.getAttribute(key).array, carried[i].geometry.getAttribute(key).array);
        }
      }
    }
    stomach.dispose();
    const read = (tick: number, open: number, drink: boolean) => {
      view.update(drink ? water : bite, 0, 0, "", open, tick / 30);
      view.group.updateMatrixWorld(true);
      // Cast through the same anatomical landmark the Follow button uses.
      // The midpoint of a bounding box can fall outside a bent stream.
      const phase = swallowAt(tick / 30);
      const center = followSwallow(phase.place, drink, phase.open);
      const toward = new T.Vector3(-1.37, 0, 1).normalize();
      return view.pick(new T.Raycaster(center.addScaledVector(toward, 176), toward.negate()));
    };
    for (const drink of [false, true]) {
      assert.equal(read(239, 0, drink), "stomach");
      assert.equal(read(239, 1, drink), "bolus");
    }
    // The lesser curvature bulges into a straight line between the opening
    // and the pool. Sample the actual moving surfaces against horizontal
    // cuts of the inner atlas, including the former collision at frame 243.
    const levels = [1194, 1186, 1182, 1178, 1174, 1170, 1162, 1154, 1146].map((h) => ({
      h,
      paths: contour(slice, "z", h),
    }));
    for (const drink of [false, true]) {
      let checks = 0;
      for (let tick = 236; tick <= 249; tick++) {
        view.update(drink ? water : bite, 0, 0, "", 1, tick / 30);
        for (const m of drink ? [sip] : [food, ...carried]) {
          const a = m.geometry.attributes.position;
          for (let j = 0; j < a.count; j += 2) {
            const x = a.getX(j),
              y = a.getY(j),
              z = -a.getZ(j);
            const cut = levels.find((l) => Math.abs(l.h - y) < 0.16);
            if (!cut) continue;
            let inBowl = false;
            for (const path of cut.paths) {
              let prev = path[path.length - 1];
              for (const pt of path) {
                if (
                  prev.y > z !== pt.y > z &&
                  x < prev.x + ((pt.x - prev.x) * (z - prev.y)) / (pt.y - prev.y)
                )
                  inBowl = !inBowl;
                prev = pt;
              }
            }
            assert.ok(inBowl, (drink ? "sip" : "bite") + " at " + tick + " outside stomach at " + [x, y, z]);
            checks++;
          }
        }
      }
      assert.ok(checks > 90);
    }
    // Cast into the actual deformed atlas, independently of its camera
    // transform. The surface can rise under and behind the trailing edge.
    const tongue = new T.Mesh(
      (view.group.getObjectByName("tongue") as T.Mesh).geometry,
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    );
    for (const drink of [false, true]) {
      for (const frameNo of [2, 8, 20, 25, 29, 30, 31, 34, 41, 45]) {
        const phase = swallowAt(frameNo / 30);
        const { eye, frame } = bolusEye(phase.place, drink, phase.open);
        view.update(drink ? water : bite, 0, 0, "", 0, frameNo / 30, false, {
          ...swallow,
          swallowView: "with-bite",
        });
        const look = new T.Vector3(0, 0, -1).transformDirection(frame.clone().invert());
        const ray = new T.Raycaster(eye, look, 0, 6);
        assert.equal(ray.intersectObject(tongue).length, 0);
        const top = new T.Raycaster(
          new T.Vector3(eye.x, 1570, eye.z),
          new T.Vector3(0, -1, 0),
        ).intersectObject(tongue)[0]?.point.y;
        if (top !== undefined) assert.ok(eye.y - top > 3);
      }
      assert.equal(read(239, 1, drink), "bolus");
    }
    tongue.material.dispose();
    // A smooth filling can conceal all nineteen pieces from the
    // following eye even if their vertices move correctly.
    const fromBehind = new T.Vector3(0, 0, passageEye.radius);
    for (const frame of [30, 55, 144, 232, 264]) {
      view.update(bite, 0, 0, "", 0, frame / 30, false, { ...swallow, swallowView: "with-bite" });
      view.group.updateMatrixWorld(true);
      let onFood = 0,
        visible = 0;
      const picked = new Set<number>();
      for (let x = -4; x <= 4; x++)
        for (let y = -4; y <= 4; y++) {
          const ray = new T.Raycaster(fromBehind, new T.Vector3(0.11 * x, 0.11 * y, -1).normalize());
          const hit = ray.intersectObjects([food, ...carried], false)[0];
          if (!hit) continue;
          onFood++;
          if (hit.object.userData.fragment !== undefined) {
            visible++;
            picked.add(hit.object.userData.fragment);
          }
        }
      assert.ok(picked.size >= 3 && visible > onFood * 0.5, "occluded chewed surfaces at frame " + frame);
    }
    // Each little flake turns with its supporting face, even through
    // the inlet. Compare the actual drawn plane with the mesh, without
    // using the same mapping as the renderer.
    const flecks = view.group
      .getObjectsByProperty("name", "bolus")
      .find((m) => m instanceof T.InstancedMesh) as T.InstancedMesh;
    const change = new T.Matrix4(),
      center = new T.Vector3(),
      up = new T.Vector3();
    const triangle = new T.Triangle(),
      nearest = new T.Vector3();
    const turned = (time: number) => {
      view.update(bite, 0, 0, "", 1, time);
      for (let i = 0; i < flecks.count; i += 53) {
        flecks.getMatrixAt(i, change);
        center.setFromMatrixPosition(change);
        up.setFromMatrixColumn(change, 1).normalize();
        const g = carried[i % carried.length].geometry;
        const pos = g.attributes.position,
          indices = g.index!.array;
        let touching = false;
        for (let k = 0; k < indices.length; k += 3) {
          triangle.setFromAttributeAndIndices(pos, indices[k], indices[k + 1], indices[k + 2]);
          if (
            triangle.closestPointToPoint(center, nearest).distanceTo(center) < 0.00015 &&
            Math.abs(up.dot(triangle.getNormal(nearest))) > 0.999
          ) {
            touching = true;
            break;
          }
        }
        assert.ok(touching, "a flake lost its moving face at " + time);
      }
      return flecks.instanceMatrix.array.slice();
    };
    const forward = turned(3.5);
    assert.notDeepEqual(turned(7.8), forward);
    assert.deepEqual(turned(3.5), forward);
    // The final closure must not draw the bite back up from the floor.
    read(261, 0, false);
    const material = [food, ...carried];
    const landed = material.map((m) => Array.from(partVertices(m)));
    read(330, 0, false);
    material.forEach((m, j) =>
      assert.ok(landed[j].every((v, i) => Math.abs(v - partVertices(m)[i]) < 0.002)),
    );
    let space = Infinity;
    const down = new T.Vector3(0, -1, 0),
      point = new T.Vector3(),
      floor = new T.Mesh(lining, new T.MeshBasicMaterial({ side: T.DoubleSide }));
    for (const m of material) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 4) {
        point.fromBufferAttribute(p, i);
        if (point.y > 1124) continue;
        point.y += 10;
        const contact = new T.Raycaster(point, down).intersectObject(floor, false)[0];
        if (contact) space = Math.min(space, contact.distance - 10);
      }
    }
    assert.ok(Math.abs(space) < 0.35, "the bite touches the lining");
    floor.material.dispose();
    view.dispose();
    slice.dispose();
    coat.dispose();
  }
  {
    const f = snapshot(createBody());
    assert.ok(!studyFor("stomach", "chew", "drink"));
    const scene = chewingScene(body);
    const surfaces: T.Mesh[] = [];
    scene.group.traverse((o) => {
      if (o instanceof T.Mesh) surfaces.push(o);
    });
    const fragments = surfaces.filter((m) => m.name === "bite");
    const teeth = surfaces.filter((m) => m.name === "back" || m.name === "front");
    assert.equal(teeth.length, 28);
    assert.equal(fragments.length, 19);
    for (const id of ["FJ3269", "FJ3375"]) {
      const g = surfaces.find((m) => m.userData.reference === id)!.geometry;
      const p = g.getAttribute("position"),
        idx = g.index!.array;
      let cap = 0;
      for (let i = 0; i < idx.length; i += 3) {
        const y = [idx[i], idx[i + 1], idx[i + 2]].map((k) => p.getY(k));
        assert.ok(Math.max(...y) < 1563.801);
        if (Math.min(...y) > 1563.799) cap++;
      }
      assert.ok(cap > 120);
    }
    const lining = surfaces.find((m) => m.userData.reference === "working-cheek")!;
    const window = surfaces.find((m) => m.userData.reference === "cheek-window")!;
    const outlet = salivaPath(body).getPoint(1);
    const lower = teeth.find((m) => m.userData.reference === "FJ1254")!;
    const upper = teeth.find((m) => m.userData.reference === "FJ1261")!;
    const measure = (phase: number) => {
      scene.update(f, 0, 0, "", 0, phase);
      scene.group.updateMatrixWorld(true);
      const b = new T.Box3();
      for (const m of fragments)
        b.union(
          new T.Box3().setFromBufferAttribute(m.geometry.getAttribute("position") as T.BufferAttribute),
        );
      const middle = b.getCenter(new T.Vector3());
      const camera = new T.Vector3(116, 13, 51);
      const hit = scene.pick(
        new T.Raycaster(
          camera,
          middle
            .clone()
            .sub(new T.Vector3(16, 1535, 43))
            .sub(camera)
            .normalize(),
        ),
      );
      return {
        middle,
        height: b.getSize(new T.Vector3()).y,
        lower: lower.matrixWorld.clone(),
        upper: upper.matrixWorld.clone(),
        hit,
      };
    };
    const start = measure(0.06),
      closed = measure(0.2),
      end = measure(1);
    assert.ok(start.upper.equals(closed.upper));
    assert.ok(!start.lower.equals(closed.lower));
    assert.ok(closed.height < 0.76 * start.height && closed.middle.y > start.middle.y + 5);
    assert.ok(start.middle.x > 19 && Math.abs(end.middle.x) < 2 && end.middle.y > 1545);
    assert.equal(start.hit, "bite");
    assert.equal(measure(0.83).hit, "bite", "The lifted upper teeth no longer intercept the transfer");
    assert.equal(window.visible, false);
    const cheek = studyFor("stomach", "chew~body~buccal", "meal")!;
    const motion: Float32Array[] = [];
    for (const phase of [0.09, 0.2, 0.09]) {
      scene.update(f, 0, 0, cheek.target, 1, phase, false, cheek);
      assert.ok(window.visible && lining.visible);
      const p = lining.geometry.getAttribute("position");
      const a = new T.Vector3();
      let closest = Infinity;
      for (let i = 0; i < p.count; i++)
        closest = Math.min(closest, a.fromBufferAttribute(p, i).distanceTo(outlet));
      assert.ok(closest < 1.1);
      motion.push(new Float32Array(p.array));
    }
    assert.deepEqual(motion[0], motion[2]);
    assert.notDeepEqual(motion[0], motion[1]);
    assert.equal(end.hit, "bite", "The fading arch should let the user click the collected bite");
    assert.deepEqual(measure(0.06), start);
    // Cast independently onto the animated tongue rather than sampling
    // the support used to place the food. Within the pickup, the soft
    // bite must approach the surface and stay there as the jaw closes.
    const tongue = new T.Mesh(
      surfaces.find((m) => m.name === "tongue")!.geometry,
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    );
    for (const t of [0.78, 0.82, 0.86, 0.91, 1]) {
      measure(t);
      let gap = Infinity;
      for (const mesh of fragments) {
        const p = mesh.geometry.attributes.position;
        for (let k = 0; k < p.count; k += 10) {
          const ray = new T.Raycaster(new T.Vector3(p.getX(k), 1585, p.getZ(k)), new T.Vector3(0, -1, 0));
          const roof = ray.intersectObject(tongue, false)[0]?.point.y;
          if (roof !== undefined) gap = Math.min(gap, p.getY(k) - roof);
        }
      }
      assert.ok(
        gap >= -0.2 && gap < (t < 0.82 ? 1.6 : 0.7),
        "Pickup at " + t + " differs from the tongue surface by " + gap + " mm",
      );
    }
    tongue.material.dispose();
    scene.dispose();
  }

  {
    const f = snapshot(createBody());
    const original = body.structures.get("FJ3178")!;
    const section = sternumFrame(original);
    const p = section.getAttribute("position"),
      index = section.index!.array;
    const edges = new Map<number, number>();
    for (let i = 0; i < index.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const a = index[i + k],
          b = index[i + ((k + 1) % 3)];
        const key = Math.min(a, b) * p.count + Math.max(a, b);
        edges.set(key, (edges.get(key) ?? 0) + 1);
      }
    assert.ok(Array.from(edges.values()).every((n) => n === 2));
    assert.equal(contour(section, "z", 0).length, 1);
    for (let x = -54; x <= 54; x++) assert.ok(contour(section, "x", x).length, "moving face at " + x);
    section.dispose();
    const scene = sternumScene(body);
    const hits = (opening: number) => {
      scene.update(f, 0.05, 0, "", opening);
      scene.group.updateMatrixWorld(true);
      return [
        [-35, 1],
        [36, 4],
        [0, 0],
        [-6, -2],
        [0, 6],
      ].map(([x, y]) => scene.pick(new T.Raycaster(new T.Vector3(x, y, 48), new T.Vector3(0, 0, -1))));
    };
    assert.deepEqual(hits(0), Array(5).fill("cortex"));
    assert.deepEqual(hits(0.5), ["marrow", "cortex", "struts", "sinus", "supply"]);
    assert.deepEqual(hits(1), ["marrow", "marrow", "struts", "sinus", "supply"]);
    scene.dispose();
    assert.equal(original.getAttribute("position").count, 2511);
  }

  {
    const frame = snapshot(createBody()),
      g = thyroidScene(body);
    const rays = [
      [-15, -2],
      [0, -13],
      [15, -2],
    ];
    function sample(cut: number) {
      g.update(frame, 0.02, 0, "", cut, 0.375);
      g.group.updateMatrixWorld(true);
      return rays.map(([x, y]) => g.pick(new T.Raycaster(new T.Vector3(x, y, 35), new T.Vector3(0, 0, -1))));
    }
    assert.deepEqual(sample(0), ["right", "bridge", "left"]);
    assert.deepEqual(sample(1), ["follicles", "bridge", "follicles"]);
    const faces = g.group.children.filter((c) => c.name === "follicles") as T.Mesh[];
    assert.equal(faces.length, 2);
    for (const face of faces) assert.ok(face.visible && face.geometry.getIndex()!.count > 500);
    assert.equal(g.group.children.filter((c) => c.name === "calcium").length, 4);
    for (const side of ["right", "left"]) {
      g.update(frame, 0.016, 0, side, 1);
      assert.equal(faces.filter((f) => (f.material as T.Material).opacity > 0.8).length, 1);
    }
    assert.deepEqual(sample(0), ["right", "bridge", "left"]);
    for (const face of faces) assert.equal(face.visible, false);
    g.dispose();
  }
  {
    const frame = snapshot(createBody()),
      g = adrenalScene(body);
    const xyz = [
      [-14, 4],
      [-10, -1],
      [4, 17],
      [4, 15],
      [9, 10],
      [4, 10],
      [-5, 5.45],
      [-3.6, 2.35],
    ];
    const sample = (cut: number, target = "") => {
      g.update(frame, 0.05, 0, target, cut);
      g.group.updateMatrixWorld(true);
      return xyz.map(([x, y]) => g.pick(new T.Raycaster(new T.Vector3(x, y, 35), new T.Vector3(0, 0, -1))));
    };
    const open = ["cords", "supply", "salt", "cords", "net", "core", "nerve", "vein"];
    assert.deepEqual(sample(0), Array(xyz.length).fill("capsule"));
    assert.deepEqual(sample(0.5), [
      "cords",
      "supply",
      "capsule",
      "capsule",
      "capsule",
      "capsule",
      "nerve",
      "capsule",
    ]);
    assert.deepEqual(sample(1), open);
    assert.deepEqual(sample(1, "core"), open);
    assert.deepEqual(sample(0), Array(xyz.length).fill("capsule"));
    g.dispose();
  }
  {
    const f = snapshot(createBody()),
      scene = spleenScene(body);
    const reference = splenicFrame(body.get("spleen")!.geometry);
    const [cut] = contour(reference, "z", 0);
    assert.ok(Math.abs(T.ShapeUtils.area(cut)) > 3000);
    for (let x = -49; x < 52; x++)
      assert.equal(contour(reference, "x", x).length, 1, "single cut through the central body");
    reference.dispose();
    const hits = (opening: number, target = "") => {
      scene.update(f, 0.05, 0, target, opening);
      scene.group.updateMatrixWorld(true);
      return [
        [-35, 1],
        [36, 4],
        [18, -9],
        [0, 0],
        [-42, 7],
      ].map(([x, y]) => scene.pick(new T.Raycaster(new T.Vector3(x, y, 58), new T.Vector3(0, 0, -1))));
    };
    assert.deepEqual(hits(0), Array(5).fill("capsule"));
    assert.deepEqual(hits(0.5), ["red", "capsule", "capsule", "capsule", "red"]);
    assert.deepEqual(hits(1), ["red", "white", "artery", "vein", "red"]);
    assert.deepEqual(hits(0.85, "vein"), hits(1));
    assert.deepEqual(hits(0), Array(5).fill("capsule"));
    scene.dispose();
  }
  {
    const f = snapshot(createBody());
    for (const key of extraOrgans) {
      const target = body.get(key)!;
      assert.ok(target.geometry.getAttribute("position").count > 500, key);
      paint(body, key, f, f, 0, 0, -1, "run", false, "Surface");
      const before = new T.Box3().setFromObject(target);
      assert.ok(target.visible && !target.material.transparent);
      const neighbors = landmarks[key].neighbors.map((k) => body.get(k as Piece)!);
      assert.ok(
        neighbors.every((n) => n.visible && n.material.transparent),
        key,
      );
      paint(
        body,
        key,
        f,
        f,
        0,
        0,
        -1,
        "run",
        false,
        "Surface",
        75,
        null,
        null,
        0,
        false,
        null,
        false,
        undefined,
        undefined,
        true,
      );
      assert.ok(!neighbors.some((n) => n.visible));
      assert.ok(new T.Box3().setFromObject(target).equals(before));
      paint(body, null, f, f, 0, 0, -1, "run", false, "Activity", 75, null, null, 0, false, key);
      assert.ok(target.visible && !target.material.transparent);
      assert.ok(body.get("brain")!.material.transparent);
    }
    // Keep the skin, muscles and adjacent organs visible except for the
    // selected silhouette. An inner wall keeps its own depth and color.
    for (const id of ["heart", "lungs", "brain", "liver", "pancreas", "kidneys", "bladder"] as const) {
      const part = body.get(id)!;
      const pos = part.position.clone();
      paint(body, null, f, f, 0.4, 0.3, -1, "run", false, "Activity", 0, null, null, 0, false, id);
      const m = part.material;
      assert.equal(m.stencilWrite, true, id);
      assert.equal(m.stencilZPass, T.ReplaceStencilOp, id);
      assert.ok(m.depthWrite && !m.transparent);
      assert.ok(pos.equals(part.position));
      const skin = body.get("skin")!.material;
      assert.ok(skin.stencilWrite && skin.stencilFunc === T.NotEqualStencilFunc);
      assert.equal(skin.stencilRef, m.stencilRef);
      assert.equal(skin.stencilZPass, T.KeepStencilOp);
      paint(body, null, f, f, 0.4, 0.3);
      assert.equal(m.stencilWrite, false);
      assert.equal(skin.stencilWrite, false);
    }
    await t.test("the great vessels carry the same surface selection across a moving crop", () => {
      const joins = heartLinks(body);
      assert.equal(joins.group.children.length, 34);
      const cast = (x: number, y: number) =>
        joins.pick(new T.Raycaster(new T.Vector3(x, y, 180), new T.Vector3(0, 0, -1)));
      const member = (name: string) =>
        joins.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      const cava = member("FJ3441"),
        other = member("FJ3427");
      // Both endpoints move. Compare to the atlas before atrial shortening.
      const p = cava.geometry.getAttribute("position"),
        q = p.clone(),
        alpha = cava.geometry.getAttribute("uv");
      joins.update(0);
      assert.equal(cast(-16, 1238)?.tag, "surface~ivc");
      assert.equal(cast(12, 1235)?.name, "Descending aorta");
      assert.equal(cast(-13, 1415)?.tag, "surface~aortic");
      assert.equal(cast(16, 1416)?.tag, "surface~svc");
      // The same viewing line meets the artery once the front vein fades.
      assert.equal(cast(16, 1421)?.tag, "surface~aortic");
      assert.equal(cast(-11, 1388)?.tag, "surface~svc");
      joins.update(1, "surface~ivc");
      let bound = 0,
        fixed = 0;
      for (let i = 0; i < p.count; i++) {
        const v = new T.Vector3().fromBufferAttribute(q, i),
          next = new T.Vector3().fromBufferAttribute(p, i);
        if (alpha.getX(i) < 0.3) continue;
        if (Math.abs(v.y - 1254) < 2) {
          assert.ok(next.distanceTo(onHeart(v, 1)) < 0.001);
          bound++;
        } else if (v.y < 1210) {
          assert.ok(v.equals(next));
          fixed++;
        }
      }
      assert.ok(bound && fixed);
      assert.ok(cava.material.depthWrite && !other.material.depthWrite);
      assert.ok(cava.material.uniforms.strength.value > other.material.uniforms.strength.value);
      assert.equal(cast(-16, 1242)?.tag, "surface~ivc");
      joins.group.visible = false;
      assert.equal(cast(-16, 1242), undefined);
      joins.dispose();
    });
    await t.test("the outside of the arch stretches and recoils with the same beat as its lining", () => {
      const heart = body.get("heart")!;
      const arch = exteriorList(detailsFor(heart.geometry), "heart").find((d) => d.id === "surface~aortic")!;
      const m = new T.Mesh(closeUp(heart.geometry, arch, false), heart.material.clone());
      const cycle = heartCycle({ heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.15 });
      const high = outflowAt(cycle, 0.19),
        low = outflowAt(cycle, recoilPhase(cycle)!);
      const pose = chestArch(m),
        p = m.geometry.getAttribute("position"),
        rest = p.clone();
      const open = pose(high).clone(),
        peak = p.clone();
      const closed = pose(low);
      assert.ok(open.z > 0 && open.w > 0 && closed.z === 0 && closed.w > 0);
      let widened = 0;
      const a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        a.fromBufferAttribute(rest, i);
        b.fromBufferAttribute(peak, i);
        c.fromBufferAttribute(p, i);
        const distance = a.distanceTo(b);
        assert.ok(distance <= 1.33 * high.stretch);
        if (distance > 0.3) {
          assert.ok(Math.abs(a.distanceTo(c) / distance - low.stretch / high.stretch) < 0.001);
          widened++;
        }
        if (a.y === 1254 || a.y === 1405) assert.ok(a.equals(b));
      }
      assert.ok(widened > p.count / 2);
      pose(high);
      assert.ok(peak.array.every((x, i) => x === p.array[i]));
      m.geometry.dispose();
      m.material.dispose();
    });
    assert.equal(findLocations("adrenal")[0], "adrenals");
    assert.equal(findLocations("parathyroid")[0], "parathyroids");
    assert.equal(findLocations("thyroid")[0], "thyroid");
    assert.equal(findLocations("melatonin")[0], "pineal");
    for (const k of locationsList) assert.ok(outline[k].startsWith("M"), k);
    const gland = body.get("gallbladder")!,
      byPancreas = body.get("pancreaticPouch")!;
    const neck = new T.Vector3(-29, 1168, 37);
    for (const reserve of [100, 82, 22, 100]) {
      const sample = { ...f, bileStore: reserve };
      paint(body, "pancreas", sample, f, 0, 0, -1, "meal", false, "Activity");
      const size = byPancreas.scale.x;
      assert.ok(Math.abs(size ** 3 - (0.18 + (0.82 * reserve) / 100)) < 1e-7);
      for (const preview of [true, false]) {
        paint(
          body,
          preview ? null : "gallbladder",
          sample,
          f,
          0,
          0,
          -1,
          "meal",
          false,
          "Surface",
          75,
          null,
          null,
          0,
          false,
          preview ? "gallbladder" : null,
        );
        assert.ok(gland.visible);
        assert.deepEqual(gland.scale.toArray(), [size, size, size]);
        assert.ok(neck.clone().multiply(gland.scale).add(gland.position).distanceTo(neck) < 1e-8);
      }
    }
    const bile = studyFor("gallbladder", "biliary~~reservoir", "meal", true);
    assert.equal(bile?.target, "reservoir");
    assert.equal(bile?.back, "Back to gallbladder");
  }
  for (const key of Object.keys(interior) as (keyof typeof interior)[]) {
    if (!key.startsWith("under")) assert.ok(body.get(key)?.geometry.index?.count, key);
  }
  assert.equal(
    sections.reduce((n, k) => n + body.get(k)!.geometry.index!.count, 0),
    body.get("gut")!.geometry.index!.count,
  );
  {
    const tree = body.get("cerebral")!,
      available = detailsFor(tree.geometry);
    const arteries = exteriorList(available, "brain", true);
    assert.equal(available.length, 146);
    assert.equal(arteries.length, 18);
    assert.equal(new Set(arteries.map((d) => d.name)).size, 18);
    for (const d of available) {
      assert.equal(picked(tree.geometry, d.start / 3)?.id, d.id);
      if (d.name.startsWith("Right")) assert.ok(d.bounds.min.x < 0, d.name);
      if (d.name.startsWith("Left")) assert.ok(d.bounds.max.x > 0, d.name);
    }
    const f = snapshot(createBody());
    paint(body, "brain", f, f, 0.5, 0.3, -1, "run", false, "Activity", 75);
    assert.ok(tree.visible && body.get("brain")!.material.transparent);
    assert.equal(tree.material.uniforms.transfer.value.y, Math.min(1.5, f.brainDelivery / 160));
    paint(body, "brain", f, f, 0.5, 0.3, -1, "run", false, "Activity", 0);
    assert.equal(body.get("brain")!.material.transparent, false);
    paint(body, "brain", f, f, 0.5, 0.3, -1, "run", false, "Inside", 75);
    assert.equal(tree.visible, false);
    const g = body.get("brain")!.geometry,
      parts = exteriorList(detailsFor(g), "brain");
    assert.equal(parts.length, 42);
    assert.equal(new Set(parts.map((d) => d.name)).size, 42);
    assert.equal(
      parts.reduce((n, d) => n + d.count, 0),
      g.index!.count,
    );
    for (const p of parts) {
      assert.equal(picked(g, p.start / 3)?.id, p.id);
      assert.equal(picked(g, (p.start + p.count) / 3 - 1)?.id, p.id);
      assert.equal(p.site?.scope, "Whole brain and circulation");
      const block = brainBlock(body.structures, p.id.split("~")[1])!;
      block.computeBoundingBox();
      const bounds = block.boundingBox!;
      assert.ok(p.bounds.intersectsBox(bounds), p.name);
      assert.ok(Math.min(...bounds.getSize(new T.Vector3()).toArray()) > 2, p.name);
      const x = bounds.getCenter(new T.Vector3()).x;
      if (p.name.startsWith("Left")) assert.ok(x > 0, p.name);
      if (p.name.startsWith("Right")) assert.ok(x < 0, p.name);
      block.dispose();
    }
    for (const active of [true, false])
      for (const p of exteriorList(detailsFor(g), "brain", active)) {
        const enter = p.site?.action?.[1];
        if (enter) assert.equal(studyFor("brain", enter, "run")?.parent, p.id, p.name);
      }
  }
  {
    const h = body.get("heart")!,
      g = h.geometry;
    const labels = detailsFor(g),
      sites = exteriorList(labels, "heart");
    assert.equal(sites.length, 17);

    const net = heartNetwork(
      sites.find((p) => p.id === "surface~coronary")!,
      sites,
    );
    const triangles = new Set<number>();
    for (const part of net.pieces!)
      for (let i = part.start; i < part.start + part.count; i += 3) triangles.add(i);
    assert.equal(triangles.size * 3, net.count);
    for (let i = 0; i < g.index!.count; i += 3) {
      const kind = g.getAttribute("kind").getX(g.index!.getX(i));
      assert.equal(triangles.has(i), kind === 3 || kind === 5);
    }
    for (const [code, n] of [
      ["left-main", 204],
      ["right-coronary", 990],
      ["circumflex", 646],
      ["lad", 666],
    ] as const) {
      const site = sites.find((p) => p.id === "surface~" + code)!;
      assert.equal(site.count, n * 3);
      assert.equal(heartNetwork(site, sites), site);
      if (code === "left-main" || code === "right-coronary") {
        const local = studyFor("heart", site.site!.action![1], "run")!;
        assert.equal(local.parent, site.id);
        assert.equal(local.target, code);
      }
    }
    assert.equal(
      sites.reduce((n, d) => n + d.count, 0),
      g.index!.count,
    );
    for (const entry of sites) {
      assert.equal(entry.site?.scope, "Whole heart");
      const next = entry.site!.action![1];
      if (next.startsWith("activity")) assert.equal(pumpLink(next, false), entry.id);
      for (const part of entry.pieces ?? [entry]) {
        assert.equal(picked(g, part.start / 3)?.id, entry.id);
        assert.equal(picked(g, (part.start + part.count) / 3 - 1)?.id, entry.id);
      }
    }
    const point = g.getAttribute("position");
    const original = new T.Vector3().fromBufferAttribute(point, 0);
    const artery = sites.find((e) => e.id === "surface~lad")!;
    const old = h.material.uniforms.beat.value;
    for (const beat of [0, 0.5, 1]) {
      h.material.uniforms.beat.value = beat;
      const pointAt = (i: number) =>
        onHeart(new T.Vector3().fromBufferAttribute(point, g.index!.getX(i)), beat);
      const start = artery.start,
        tri = new T.Triangle(pointAt(start), pointAt(start + 1), pointAt(start + 2));
      const dir = tri.getNormal(new T.Vector3()),
        ray = new T.Raycaster(tri.getMidpoint(new T.Vector3()).addScaledVector(dir, 0.08), dir.negate());
      const hits = heartHit(ray, h);
      assert.equal(hits[0].object, h);
      assert.ok(hits.some((hit) => hit.faceIndex === start / 3 && Math.abs(hit.distance - 0.08) < 0.0008));
    }
    h.material.uniforms.beat.value = old;
    assert.ok(original.equals(new T.Vector3().fromBufferAttribute(point, 0)));
  }
  {
    const g = body.get("gut")!.geometry;
    const pieces = detailsFor(g);
    for (const pulse of [true, false]) {
      const list = exteriorList(pieces, "gut", pulse);
      assert.deepEqual(
        list.map((e) => e.name),
        ["Duodenum", "Jejunum", "Ileum", "Large intestine"],
      );
      assert.equal(
        list.reduce((total, e) => total + e.count, 0),
        g.index!.count,
      );
      for (const [i, entry] of list.entries()) {
        const inside = studyFor("gut", entry.site!.action![1], "meal")!;
        assert.equal(inside.parent, entry.id);
        assert.equal(inside.kind, ["bend", "passage", "tunnel", "colon-path"][i]);
        const solid = closeUp(g, entry, false);
        const labels = solid.getAttribute("kind");
        for (let j = 0; j < labels.count; j++) assert.equal(labels.getX(j), 14 + i);
        assert.ok(solid.getAttribute("bowelArc"));
        solid.dispose();
      }
      assert.equal(exteriorList(pieces, "gut", pulse, false).at(-1)!.site!.action, undefined);
      const right = exteriorList(detailsFor(body.get("kidneys")!.geometry), "kidneys", pulse).find(
        (p) => p.name === "Right kidney",
      )!;
      const outlet = studyFor("kidneys", right.site!.action![1], "drink")!;
      assert.equal(outlet.kidneySide, "right");
      assert.equal(outlet.parent, right.id);
    }
  }
  {
    const b = body.get("bladder")!.geometry,
      g = body.get("ureters")!.geometry,
      orig = b.attributes.position,
      v = new T.Vector3(),
      p = g.attributes.position,
      ring = g.attributes.ring,
      direction = new T.Vector3(0.315, -0.16, 1).normalize();
    const a = b.clone(),
      m = new T.Mesh(a, new T.MeshBasicMaterial({ side: T.DoubleSide }));
    const ends = { left: [] as number[], right: [] as number[] };
    for (let i = 0; i < p.count; i++)
      if (ring.getW(i) > 0.988) ends[p.getX(i) > 0 ? "left" : "right"].push(i);
    const list = exteriorList(detailsFor(g), "kidneys", true);
    assert.equal(exteriorList(detailsFor(g), "kidneys").length, 0);
    assert.equal(list.length, 2);
    for (const d of list) {
      const wave = studyFor("kidneys", d.site!.action![1], "drink")!;
      assert.equal(wave.parent, d.id);
      assert.equal(wave.kidneySide, d.id.includes("right") ? "right" : "left");
      const path = g.userData.tubes[wave.kidneySide!] as T.CatmullRomCurve3;
      assert.ok(path.getLength() > 185 && path.getLength() < 300);
      const samples = path.getSpacedPoints(30);
      for (let j = 1; j < samples.length; j++) assert.ok(samples[j - 1].y > samples[j].y);
    }
    // Test the actual terminal rings against the deformed bladder, including
    // the empty state in which the atlas tips would be separated.
    for (const ml of [0, 15, 90, 350, 600]) {
      const f = 0.7 + Math.cbrt(ml / 600);
      for (let i = 0; i < orig.count; i++) {
        const x = orig.getX(i),
          y = orig.getY(i),
          z = orig.getZ(i);
        const r = 1 + (f - 1) * T.MathUtils.smoothstep(y, 868, 901) * 0.63;
        a.attributes.position.setXYZ(i, x * r, 868 + (y - 868) * (1 + (f - 1) * 1.45), -7 + (z + 7) * r);
      }
      a.computeBoundingBox();
      a.computeBoundingSphere();
      for (const side of ["left", "right"] as const) {
        const offset = bladderJoin(side, f);
        assert.ok(ends[side].length > 10);
        assert.ok(
          ends[side].every((i, j) => {
            if (j % 25) return true;
            v.fromBufferAttribute(p, i).addScaledVector(
              offset,
              T.MathUtils.smoothstep(ring.getW(i), 0.84, 1),
            );
            return new T.Raycaster(v, direction).intersectObject(m).length % 2 === 1;
          }),
        );
      }
    }
    a.dispose();
    m.material.dispose();
  }
  {
    const renal = exteriorList(
      ["kidneys", "renalA", "renalV"].flatMap((key) => detailsFor(body.get(key as Piece)!.geometry)),
      "kidneys",
    );
    assert.equal(renal.length, 8);
    for (const entry of renal) {
      const links = renalLinks(entry.id);
      assert.equal(links.length, 2);
      assert.deepEqual(renalLinks(entry.id + "~activity"), links);
      const rear = renalLinks(entry.id, true);
      links.forEach((link, i) => {
        assert.equal(rear[i][6].side, -link[6].side);
        assert.deepEqual(rear[i].slice(0, 5), link.slice(0, 5));
      });
      for (const [key, , x, y, z] of links) {
        const other = renal.find((p) => p.id === "surface~" + key)!;
        assert.ok(other.bounds.containsPoint(new T.Vector3(x, y, z)), key);
        assert.ok(renalLinks(other.id).some(([target]) => "surface~" + target === entry.id));
        if (other.key !== "kidneys") assert.ok(renalContext(other.key, entry.id));
      }
      const g = body.get(entry.key)!.geometry;
      const d = studyFor("kidneys", entry.site!.action![1], "drink")!;
      if (entry.id === "surface~renalAorta") {
        assert.equal(d.target, "filter");
        assert.equal(studyFor("kidneys", d.parent, "drink")!.parent, entry.id);
        continue;
      }
      if (entry.id === "surface~renalIVC") {
        assert.equal(d.kind, "caval-return");
        assert.ok(d.renalReturn);
        assert.equal(d.parent, entry.id);
        continue;
      }
      assert.equal(d.kidneySide, entry.id.endsWith("-right") ? "right" : "left");
      assert.equal(d.parent, entry.id);
      assert.equal(d.scope, "Both kidneys");
      if (entry.key === "kidneys") {
        assert.equal(d.target, "ureter");
        assert.ok(d.kidneySide === "right" ? entry.bounds.max.x < 0 : entry.bounds.min.x > 0);
      } else assert.equal(d.target, "blood");
      for (const part of entry.pieces ?? [entry]) {
        assert.equal(picked(g, part.start / 3)?.id, entry.id);
        assert.equal(picked(g, (part.start + part.count) / 3 - 1)?.id, entry.id);
      }
    }
  }
  await inspectWorkingSurfaces(t, body);
});

// Keep the assembled atlas and mocked fetch for the entire walk, but
// bound the amount of control flow TypeScript has to check in one pass.
async function inspectWorkingSurfaces(
  t: import("node:test").TestContext,
  body: Awaited<ReturnType<typeof loadBody>>,
) {
  const airway = body.get("bronchi")!.geometry;
  const parts = detailsFor(airway);
  const options = groupBranches(parts);
  assert.equal(parts.length, 101);
  assert.equal(options.length, 23);
  {
    const lung = body.get("lungs")!.geometry;
    const surfaces = exteriorList(
      [...detailsFor(lung), ...detailsFor(body.get("airway")!.geometry)],
      "lungs",
    );
    assert.equal(surfaces.length, 8);
    const seen = new Set<(typeof parts)[number]>();
    for (const p of surfaces) {
      const source = body.get(p.key)!.geometry;
      assert.equal(picked(source, p.start / 3), p);
      assert.equal(picked(source, (p.start + p.count) / 3 - 1), p);
      const id = p.site!.action![1];
      if (p.key === "airway") {
        assert.ok(selectedPart(options, id));
        continue;
      }
      const family = branchFamily(options, id)!;
      assert.equal(lobeView(family), p.id);
      for (const piece of family.pieces!) {
        assert.equal(lobeView(selectedPart(options, piece.id)), p.id);
        assert.ok(!seen.has(piece));
        seen.add(piece);
      }
      const copy = closeUp(lung, p, false);
      assert.equal(copy.index!.count, p.count);
      assert.ok(copy.getAttribute("lobe").count);
      copy.dispose();
    }
    assert.equal(seen.size, parts.length - 3);
    assert.equal(options.filter((o) => lobeView(o)).length, 20);
  }
  for (const part of parts) {
    const branch = selectedPart(options, part.id)!;
    assert.equal(branch.name, part.name);
    assert.ok(branch.pieces!.includes(part));
    assert.ok(branch.bounds.containsBox(part.bounds));
    const hit = picked(airway, part.start / 3);
    assert.equal(hit?.id, part.id);
    assert.equal(selectedPart(options, hit!.id), branch);
  }
  for (const branch of options) {
    const copy = closeUp(airway, branch, false);
    assert.equal(
      copy.index!.count,
      branch.pieces!.reduce((s, p) => s + p.count, 0),
    );
    assert.deepEqual(Object.keys(copy.attributes).sort(), Object.keys(airway.attributes).sort());
    assert.ok(copy.getAttribute("normal").array.every(Number.isFinite));
    copy.dispose();
  }
  const br = body.get("bronchi")!;
  const f = snapshot(createBody());
  const cycle = breathAt(f, 0.42);
  paint(
    body,
    "lungs",
    f,
    f,
    0,
    cycle.full,
    0,
    "run",
    false,
    "Activity",
    75,
    null,
    null,
    0,
    false,
    null,
    false,
    cycle,
  );
  assert.ok(br.visible && body.get("diaphragm")!.visible);
  assert.equal(body.get("airway")!.visible, false);
  assert.ok(br.geometry.attributes.airPath.array.every(Number.isFinite));
  await t.test("Each named airway reaches its own patches in the moving lobe", () => {
    const matrix = new T.Matrix4().makeRotationY(0.4);
    const near = new T.Vector3(),
      origin = new T.Vector3(),
      pose = new T.Matrix4();
    let originalSites = 0;
    for (const branch of branches) {
      const choice = selectedPart(options, branch.id)!;
      const lens = lobeWindow(body, branch.id)!;
      try {
        assert.equal(lens.segment?.group, branch.group);
        assert.ok(lens.bounds.equals(choice.bounds));
        const tissue = lens.group.getObjectByName("Tissue at fitted airway tips") as T.InstancedMesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >;
        assert.ok(tissue?.count, branch.id);
        const positions = airway.getAttribute("position");
        let n = 0;
        for (const added of [false, true])
          for (const part of choice.pieces!)
            for (const tip of airwayTips(part.id)) {
              if (tip.extra !== added) continue;
              if (!added) originalSites++;
              tissue.getMatrixAt(n++, pose);
              origin.setFromMatrixPosition(pose);
              assert.ok(origin.distanceTo(tip.end) < 0.001, part.id);
              assert.ok(new T.Vector3(0, 0, 1).transformDirection(pose).dot(tip.direction) > 0.999);
              let touches = false;
              for (let i = part.start + part.count - 1; i >= part.start; i--) {
                near.fromBufferAttribute(positions, airway.index!.getX(i));
                if (near.distanceToSquared(origin) < 0.61) {
                  touches = true;
                  break;
                }
              }
              assert.ok(touches, part.id + " terminal wall");
            }
        assert.equal(tissue.count, n);
        assert.equal(pinnedPatch(spotView("activity~" + branch.id + "~wall", n - 1), n), n - 1);
        for (const phase of [0, 0.21, 0.42, 0.71, 1]) {
          const cycle = breathAt(f, phase);
          const amount = cycle.full * Math.min(2, f.tidal / 500);
          lens.update(matrix, amount, cycle.full, cycle.flow);
          assert.equal(tissue.material.uniforms.breath.value, amount);
          assert.ok(lens.group.matrix.equals(matrix));
        }
        // A local narrowing changes only its own patch. The branch and
        // every other sample keep following the same whole-lung breath.
        const phase = 0.46,
          unit = chamber(23, 40);
        const cycle = breathAt({ tidal: 990, breaths: 23 }, phase);
        const sample = filling(null, cycle, unit);
        assert.ok(cycle.flow < 0 && sample.flow > 0);
        assert.equal(filling(null, cycle, chamber(23, 0)).fill, cycle.full);
        lens.update(matrix, cycle.full * 1.98, cycle.full, cycle.flow);
        lens.group.updateMatrixWorld(true);
        const camera = new T.PerspectiveCamera(27, 0.8, 1, 4000);
        const centre = choice.bounds.getCenter(new T.Vector3()).applyMatrix4(matrix);
        camera.position.copy(centre).add(new T.Vector3(-47, 5, 320));
        camera.lookAt(centre);
        camera.updateMatrixWorld();
        const patches = lens.patches!;
        const i = examplePatch(patches, camera);
        assert.ok(i >= 0 && i < n);
        const where = (index: number) => {
          const point = new T.Vector3();
          const radius = centreOfPatch(patches, index, point, pose);
          return { point, radius };
        };
        const j = (i + 1) % n,
          before = where(i),
          other = where(j);
        lens.inspect(i, sample.fill * 1.98, sample.flow);
        const after = where(i);
        assert.ok(after.radius < before.radius);
        assert.deepEqual(where(j), other);
        assert.equal(patches.material.uniforms.breath.value, cycle.full * 1.98);
        assert.equal(patches.material.uniforms.flow.value, sample.flow);
        lens.inspect(i, cycle.full * 1.98, cycle.flow);
        assert.deepEqual(where(i), before);
        const ray = new T.Raycaster(camera.position, before.point.clone().sub(camera.position).normalize());
        assert.equal(pickPatch(patches, ray, 0), i);
        assert.equal(pickPatch(patches, ray, 0, 1), -1);
        const base = "activity~" + branch.id + "~wall~BP3D3-FMA" + branch.group.slice(5);
        const inPlace = spotView(base, i);
        assert.equal(pinnedPatch(inPlace, n), i);
        assert.equal(pinnedPatch(spotView(base, n), n), -1);
        assert.equal(spotView(inPlace, -1), base);
        const closer = patchView(inPlace, i);
        assert.equal(branchParent(closer), inPlace);
        assert.equal(airwaySample(closer).key, airwaySample(inPlace).key);
        assert.notEqual(airwaySample(spotView(base, j)).key, airwaySample(inPlace).key);
        assert.notEqual(airwaySample(inPlace).key, airwaySample(base).key);
        const ends = lens.ends!;
        ends.updateMatrixWorld(true);
        assert.equal(ends.geometry, patches.geometry);
        assert.equal(ends.material, patches.material);
        assert.equal(pickPatch(ends, ray, 0), i);
        assert.equal(centreOfPatch(ends, i, near, pose), before.radius);
        assert.deepEqual(near, before.point);
        const marked = patchView(base, i);
        assert.equal(selectedPatch(marked, n), i);
        assert.equal(branchParent(marked), base);
        assert.equal(selectedPatch(patchView(marked, n), n), -1);
        assert.equal(selectedPatch(base, n), undefined);
      } finally {
        lens.dispose();
      }
    }
    // Appending peripheral sites must not renumber the saved set.
    assert.equal(originalSites, 780);
  });
  await t.test("Each breath keeps only the upstream wall and the supplied atlas lobe in focus", async () => {
    await prepareCast();
    const lung = body.get("lungs")!.geometry;
    const lit = (id: string) => {
      const piece = parts.find((p) => p.id === id)!;
      let sum = 0;
      for (let i = piece.start; i < piece.start + piece.count; i++) {
        const j = airway.index!.getX(i);
        sum += airway.attributes.airPath.getY(j);
      }
      return sum / piece.count;
    };
    const supplied = new Map<number, string>();
    const totals = new Set<string>();
    for (const b of branches) {
      const branch = selectedPart(options, b.id)!;
      followAirway(airway, b.id, bearings());
      assert.equal(lit("FJ2541"), 1);
      const main = lit(b.main);
      assert.ok(main > 0.04 && main < 1, b.id + " " + main);
      assert.equal(lit(b.main === "FJ2450" ? "FJ2539" : "FJ2450"), 0);
      assert.equal(lit(b.id), 0);
      const region = suppliedLobe(lung, branch)!;
      assert.equal(region.id, "surface~BP3D3-FMA" + b.group.slice(5));
      assert.equal(Math.sign(region.code), b.main === "FJ2450" ? 1 : -1);
      assert.deepEqual(region, suppliedLobe(lung, branchFamily(options, b.group)!));
      supplied.set(region.code, region.id);
      totals.add(main.toFixed(4));
    }
    assert.equal(supplied.size, 5);
    assert.ok(totals.size > 9);
    // The selected surface should open the same five groups. A ray
    // against any exposed branch must resolve to its grouped name,
    // even when the branch is behind the edge of an adjacent lobe.
    const lobes = exteriorList(detailsFor(lung), "lungs").filter((part) => lobeSupply(part));
    assert.equal(lobes.length, 5);
    const chest = new T.Matrix4().makeRotationY(-0.27);
    const castAt = (point: T.Vector3) =>
      new T.Raycaster(point.clone().add(new T.Vector3(0, 0, 370)), new T.Vector3(0, 0, -1));
    for (const shell of lobes) {
      const id = lobeSupply(shell)!;
      const family = branches.filter((b) => b.group === id);
      const inlet = family[0].main;
      const other = inlet === "FJ2450" ? "FJ2539" : "FJ2450";
      followAirway(airway, id, bearings());
      assert.ok(lit(inlet) > 0.04 && lit(other) === 0 && lit("FJ2541") === 1);
      paint(
        body,
        null,
        f,
        f,
        0,
        cycle.full,
        -1,
        "run",
        false,
        "Activity",
        75,
        null,
        shell,
        0,
        false,
        "lungs",
        false,
        cycle,
      );
      assert.ok(br.visible && br.material.transparent);
      assert.equal(br.material.uniforms.air.value.x, 3);
      assert.equal(br.material.uniforms.air.value.z, cycle.flow);
      const opened = lobeWindow(body, id)!;
      try {
        const strength = br.material.uniforms.breath.value;
        opened.update(chest, strength, cycle.full, cycle.flow);
        opened.group.updateMatrixWorld(true);
        for (const branch of family) {
          const choice = selectedPart(options, branch.id)!;
          const piece = choice.pieces!.at(-1)!;
          const vertex = airway.index!.getX(piece.start + piece.count - 1);
          const p = new T.Vector3().fromBufferAttribute(airway.attributes.position, vertex);
          respiratoryPose(p, strength);
          const hit = opened.branchAt(castAt(p.applyMatrix4(chest)), 0.003);
          assert.ok(
            family.some((b) => b.id === hit?.id),
            branch.id,
          );
        }
      } finally {
        opened.dispose();
      }
    }
    paint(
      body,
      "lungs",
      f,
      f,
      0,
      cycle.full,
      0,
      "run",
      false,
      "Activity",
      75,
      null,
      null,
      0,
      false,
      null,
      false,
      cycle,
    );
    followAirway(airway, "FJ2541", bearings());
    assert.equal(lit("FJ2541"), 0);
    assert.equal(lit("FJ2450") + lit("FJ2539"), 2);
    followAirway(airway, "", bearings());
    assert.equal(lit("FJ2541") + lit("FJ2450") + lit("FJ2539"), 0);
  });
  const offset = parts.find((p) => p.id === "FJ2458")!;
  // Last triangles of this segment belong to a fitted branch tip.
  const vertex = br.geometry.index!.getX(offset.start + offset.count - 1);
  const pos = new T.Vector3().fromBufferAttribute(br.geometry.attributes.position, vertex);
  respiratoryPose(pos, br.material.uniforms.breath.value);
  const ray = new T.Raycaster(pos.clone().add(new T.Vector3(0, 0, 400)), new T.Vector3(0, 0, -1));
  const hit = respiratoryHits(ray, [br], 0.004);
  assert.ok(hit.length > 0);
  assert.equal(br.material.uniforms.air.value.x, 1);
  const atChest = breathAt(f, 0.21);
  paint(
    body,
    null,
    f,
    f,
    0,
    atChest.full,
    -1,
    "run",
    false,
    "Activity",
    75,
    "bronchi",
    null,
    0,
    false,
    "lungs",
    false,
    atChest,
  );
  assert.ok(br.visible && body.get("diaphragm")!.visible && body.get("lungs")!.visible);
  assert.equal(br.material.uniforms.air.value.z, atChest.flow);
  assert.equal(body.get("lungs")!.material.uniforms.breath.value, br.material.uniforms.breath.value);
  assert.ok(body.get("ureters")!.material.uniforms.context.value < 0);
  assert.ok(!body.get("airway")!.visible);
  paint(
    body,
    null,
    f,
    f,
    0,
    atChest.full,
    -1,
    "run",
    false,
    "Activity",
    75,
    null,
    null,
    0,
    false,
    "lungs",
    false,
    atChest,
  );
  assert.ok(body.get("airway")!.visible && !br.visible);
  paint(body, "lungs", f, f, 0, 0, -1, "run", false, "Surface");
  assert.ok(!br.visible);
  const ids = new Set<string>();
  for (const k of ["muscle", "bones", "vessels", "veins"] as const) {
    const g = body.get(k)!.geometry;
    let cursor = 0;
    for (const item of detailsFor(g)) {
      assert.ok(!ids.has(item.id), item.id);
      ids.add(item.id);
      assert.equal(item.start, cursor);
      assert.equal(picked(g, cursor / 3)?.id, item.id);
      cursor += item.count;
      assert.equal(picked(g, cursor / 3 - 1)?.id, item.id);
      assert.ok(!item.bounds.isEmpty());
      if (["FJ3259", "FJ1464", "FJ3411", "FJ3477"].includes(item.id)) {
        const detail = closeUp(g, item);
        assert.ok(detail.index!.count >= item.count * 4);
        assert.ok(detail.attributes.position.array.every(Number.isFinite));
        assert.ok(detail.attributes.normal.array.every(Number.isFinite));
        assert.ok(item.bounds.clone().expandByScalar(0.1).containsPoint(detail.boundingSphere!.center));
        detail.dispose();
      }
    }
    assert.equal(cursor, g.index!.count);
  }
  assert.equal(ids.size, 1846);
  // Digestive overlays use atlas vessel walls. Check the upstream/downstream
  // meshes overlap in height at their junction and respond to the tracer.
  const gutVeins = body.get("mesenteric")!,
    portal = body.get("portal")!;
  for (const mesh of [gutVeins, portal]) mesh.geometry.computeBoundingBox();
  assert.ok(gutVeins.geometry.boundingBox!.max.y > portal.geometry.boundingBox!.min.y);
  const rest = snapshot(createBody());
  for (const id of [...opticIds, "FJ2814"]) {
    const src = body.structures.get(id)!;
    assert.ok(src, id);
    const res = refine(src, 1);
    src.computeBoundingBox();
    res.computeBoundingBox();
    assert.ok(
      src.boundingBox!.clone().expandByScalar(0.001).containsBox(res.boundingBox!),
      id + " grew a spike",
    );
    res.dispose();
  }
  for (const id of rightLegIds) assert.ok(body.structures.get(id), id);
  {
    for (const id of thoraxIds) assert.ok(body.structures.has(id), id);
    const graph: VesselGraph = JSON.parse(readFileSync("public/models/vessel-graph.json", "utf8"));
    {
      const g = body.get("heart")!.geometry;
      const marks = connectSupply(g, graph);
      assert.equal(marks.length, 4);
      const sites = exteriorList(detailsFor(g), "heart");
      const attr = g.getAttribute("coronaryPath");
      const distances = (id: string) => {
        const site = sites.find((s) => s.id === "surface~" + id)!;
        const values = new Set<number>();
        let hit = false;
        const mark = marks.find((m) => m.id === id);
        for (const d of site.pieces ?? [site])
          for (let i = d.start; i < d.start + d.count; i++) {
            const index = g.index!.getX(i);
            values.add(attr.getX(index));
            if (mark?.point.equals(new T.Vector3().fromBufferAttribute(g.getAttribute("position"), index)))
              hit = true;
          }
        assert.equal(hit, !!mark);
        return [Math.min(...values), Math.max(...values)];
      };
      const [left, fork] = distances("left-main"),
        [start, end] = distances("lad"),
        [side, lateral] = distances("circumflex"),
        [low, high] = distances("right-coronary");
      assert.ok(left > 0 && left < 2 && fork > 10);
      assert.equal(start, fork);
      assert.equal(side, fork);
      assert.ok(end > 110 && lateral > 60 && low < -150 && high < 0);
      for (const id of ["coronary", "venous", "aortic", "wall"]) assert.deepEqual(distances(id), [0, 0]);
      const target = sites.find((s) => s.id === "surface~left-main")!;
      const close = closeUp(g, forkView(g, target), false);
      const travel = close.getAttribute("coronaryPath") as T.BufferAttribute;
      assert.equal(Math.max(...travel.array), end);
      assert.equal(Math.min(...travel.array), left);
      assert.equal(close.index!.count, (204 + 646 + 666) * 3);
      close.dispose();
    }
    {
      const links = exteriorList(
        [...body.values()].flatMap((m) => detailsFor(m.geometry)),
        "liver",
        true,
      );
      assert.equal(links.length, 14);
      const traced = traceOrganVessels(body, graph);
      assert.ok(traced >= 38);
      const mapped = new Set<string>();
      for (const key of ["renalA", "renalV"] as const) {
        const g = body.get(key)!.geometry;
        const path = g.attributes.organPath;
        for (const { id, start, end } of g.userData.vessels) {
          assert.ok(!mapped.has(id));
          mapped.add(id);
          assert.equal(path.getY(start), key === "renalA" ? 10 : 11);
          // Check against the side reached by the mesh, independently of its name.
          let tip = 0;
          for (let v = start; v <= end; v++) {
            const x = g.attributes.position.getX(v);
            if (Math.abs(x) > Math.abs(tip)) tip = x;
          }
          const side = id === "FJ1932" || id === "FJ3659" ? 0 : Math.sign(tip);
          assert.equal(path.getZ(start), side, id);
          assert.equal(path.getZ(end), side, id);
          const list = Array.from({ length: end - start + 1 }, (_, i) => path.getX(i + start));
          const hi = Math.max(...list),
            lo = Math.min(...list);
          assert.ok(hi - lo > 1);
          assert.ok(key === "renalA" ? lo > 0 : hi < 0);
        }
      }
      for (const id of [1932, 3476, 3576, 3477, 3478, 3577, 3578, 3659]) assert.ok(mapped.has("FJ" + id));
      for (const id of [2038, 2046, 2042, 2043, 2045, 2054]) assert.ok(!mapped.has("FJ" + id));
      for (const key of ["portal", "mesenteric", "hepatic", "supply", "ducts"] as const) {
        const g = body.get(key)!.geometry;
        const options = links.filter((entry) => entry.key === key);
        assert.equal(
          options.reduce((n, entry) => n + entry.count, 0),
          g.index!.count,
        );
        for (const p of options) {
          const selected = studyFor("liver", p.site!.action![1], "meal", true)!;
          assert.equal(selected.parent, p.id);
          assert.ok(selected.target);
          const piece = closeUp(g, p, false);
          assert.ok(piece.getAttribute("organPath").count > 0);
          piece.dispose();
        }
        for (const [id, role] of hepaticBranches) {
          if (role === key)
            assert.equal(g.userData.vessels.filter((e: { id: string }) => e.id === id).length, 1);
        }
      }
      const portal = body.get("portal")!.geometry;
      const take = (key: "portal" | "hepatic" | "mesenteric", id: string) => {
        const g = body.get(key)!.geometry;
        const link = g.userData.vessels.find((d: { id: string }) => d.id === id);
        const path = g.getAttribute("organPath"),
          a = g.getAttribute("position");
        let from = link.start,
          to = link.start;
        for (let i = link.start; i <= link.end; i++) {
          if (path.getX(i) < path.getX(from)) from = i;
          if (path.getX(i) > path.getX(to)) to = i;
        }
        return a.getY(to) - a.getY(from);
      };
      assert.ok(portal.getAttribute("organPath").count > 0);
      assert.ok(take("portal", "FJ1853") > 24);
      assert.ok(take("hepatic", "FJ3441") > 55);
      assert.ok(take("mesenteric", "FJ3647") > 45);
    }
    {
      const connections = absorptionField(body),
        rest = snapshot(createBody());
      connections.connect(graph);
      connections.update(rest, "Carbs", false, false, 0, 0);
      const branches = connections.group.children[0] as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      const path = branches.geometry.getAttribute("station");
      assert.ok(path.count > 1000);
      const n = path.count;
      let low = Infinity,
        high = -Infinity;
      for (let i = 0; i < n; i++) {
        low = Math.min(low, path.getX(i));
        high = Math.max(high, path.getX(i));
      }
      assert.ok(high - low > 120);
      assert.equal(branches.material.uniforms.amount.value, 0);
      connections.update({ ...rest, proteinPortal: 36 }, "Protein", true, false, 7, 0);
      assert.equal(branches.material.uniforms.amino.value, 1);
      assert.ok(branches.material.uniforms.amount.value > 0.5);
      const strength = branches.material.uniforms.tintStrength.value;
      connections.update({ ...rest, proteinPortal: 36 }, "Protein", false, false, 7, 0, undefined, true);
      assert.ok(branches.visible && branches.material.uniforms.tintStrength.value < 0.15 * strength);
      assert.ok(branches.material.uniforms.amount.value > 0.5, "Focus never changes the concentration");
      connections.update({ ...rest, proteinPortal: 36 }, "Protein", true, false, 7, 0);
      assert.equal(branches.material.uniforms.tintStrength.value, strength);
      const twigs = connections.group.children.slice(1) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>[];
      assert.deepEqual(
        twigs.map((m) => m.geometry.userData.territory),
        ["jejunum", "ileum"],
      );
      const bowel = body.get("gut")!.geometry.attributes;
      const coords = new Map<string, number>();
      for (let i = 0; i < bowel.position.count; i++)
        coords.set(
          new T.Vector3().fromBufferAttribute(bowel.position, i).toArray().join(","),
          bowel.kind.getX(i),
        );
      const smv = stations(graph).get("FJ3647")!;
      for (const [i, mesh] of twigs.entries()) {
        // The guided front must start inside each set of tributaries
        // and finish on the actual liver fan in the same station field.
        const site = mesh.geometry.userData.territory as "jejunum" | "ileum";
        const start = 350 * ((0.85 * portalStation(0, site)) / 0.161 - 1);
        const end = (180 * (0.85 * portalStation(1, site) - 0.161)) / 0.083;
        assert.ok(mesh.geometry.attributes.station.array.some((mm) => Math.abs(mm - start) < 2));
        assert.ok(path.array.some((mm) => Math.abs(mm - end) < 2));
        let at = -1;
        for (let j = 0; j <= 1000; j++) {
          const next = portalStation(j / 1000, site);
          assert.ok(next > at && next <= 0.285);
          at = next;
        }
        assert.deepEqual([-0.1, 0.2, 0.65, 0.9, 1].map(portalRegion), [
          undefined,
          "gut",
          "vessels",
          "liver",
          "arrived",
        ]);
        const { contacts, hubs } = mesh.geometry.userData as { contacts: T.Vector3[]; hubs: T.Vector3[] };
        assert.ok(contacts.length >= 40 && hubs.length >= 6);
        assert.ok(contacts.every((p) => coords.get(p.toArray().join(",")) === 15 + i));
        for (const root of hubs) {
          const reaches = smv.some(({ dir, from, span }) => {
            const t = Math.min(span, Math.max(0, root.clone().sub(from).dot(dir)));
            return from.clone().addScaledVector(dir, t).distanceTo(root) < 1e-4;
          });
          assert.ok(reaches, "each vein attaches to the atlas trunk");
          const at = alongRoute(root, smv);
          assert.ok(mesh.geometry.attributes.station.array.some((mm: number) => Math.abs(mm - at) < 0.0001));
        }
      }
      connections.update({ ...rest, proteinPortal: 36 }, "Protein", true, false, 7, 0, "jejunum");
      assert.ok(
        twigs[0].material.uniforms.tintStrength.value > 5 * twigs[1].material.uniforms.tintStrength.value,
      );
      assert.equal(twigs[0].material.uniforms.amount.value, twigs[1].material.uniforms.amount.value);
      connections.update({ ...rest, lymphFat: 2 }, "Fat", true, false, 7, 0, "ileum");
      assert.ok(twigs.every((m) => !m.visible));
      const milk = connections.group.children.find((m) => m instanceof T.Group)!;
      const collecting = milk.children.filter((m) => m.name === "intestinal") as T.Mesh<
        T.BufferGeometry,
        T.ShaderMaterial
      >[];
      assert.equal(collecting.length, 2);
      for (const [i, m] of collecting.entries()) {
        assert.deepEqual(m.geometry.userData.territory, twigs[i].geometry.userData.territory);
        assert.ok(
          m.geometry.userData.contacts.every((p: T.Vector3) => coords.get(p.toArray().join(",")) === 15 + i),
        );
      }
      assert.ok(collecting[0].material.opacity < collecting[1].material.opacity);
      assert.ok(milk?.visible && !branches.visible);
      const duct = milk.getObjectByName("duct") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      assert.ok(duct.material.uniforms.load.value > 0.5);
      connections.update({ ...rest, lymphFat: 2 }, "Fat", false, false, 7, 0, undefined, true);
      assert.ok(duct.material.opacity < 0.15 && collecting.every((m) => m.material.opacity < 0.15));
      connections.update({ ...rest, lymphFat: 2 }, "Fat", true, false, 7, 0);
      assert.ok(duct.material.opacity >= 0.99 && collecting.every((m) => m.material.opacity > 0.7));
      connections.update(rest, undefined, false, true, 7, 0);
      assert.ok(!connections.group.visible);
      connections.dispose();
    }
    const paths = stations(graph);
    // Skipping distant links must preserve the segment and distance of every mapped wall vertex.
    {
      const p = new T.Vector3();
      let compared = 0;
      for (const key of ["vessels", "veins"] as const) {
        const g = body.get(key)!.geometry,
          points = g.getAttribute("position");
        const checked = new Uint8Array(points.count);
        for (const { id, start, count } of detailsFor(g)) {
          const route = paths.get(id);
          if (!route?.length) continue;
          const index = wallIndex(route);
          for (let j = start; j < start + count; j++) {
            const v = g.index!.getX(j);
            if (checked[v]) continue;
            checked[v] = 1;
            p.fromBufferAttribute(points, v);
            const slow = locate(p, route),
              quick = locate(p, route, index);
            assert.equal(quick.segment, slow.segment, id);
            assert.equal(quick.mm, slow.mm, id);
            compared++;
          }
        }
      }
      assert.ok(compared > 380000);
    }
    {
      const pancreas = pancreasSection(body),
        f = snapshot(createBody());
      for (const key of pancreaticVessels) assert.ok(body.structures.has(key), key);
      const inspect = (level: number, target = "") => {
        pancreas.update(f, 0.035, 0.5, target, level);
        pancreas.group.updateMatrixWorld(true);
      };
      const hit = (x: number, y: number) =>
        pancreas.pick(new T.Raycaster(new T.Vector3(x, y, 90), new T.Vector3(0, 0, -1)));
      inspect(0);
      assert.equal(hit(21, 1135), "surface");
      inspect(0.63);
      assert.equal(hit(21, 1135), "tissue");
      for (const level of [0.33, 0.67, 0.84, 1]) {
        inspect(level);
        const cap = pancreas.group.getObjectByName("tissue") as T.Mesh;
        const p = cap.geometry.getAttribute("position");
        assert.ok(cap.visible && p.count > 100);
        for (let i = 0; i < p.count; i++)
          assert.ok(Math.abs(p.getZ(i) - depthAt(p.getX(i)) - levelAt(level)) < 0.0001);
      }
      assert.equal(hit(21, 1135), "juice");
      assert.equal(hit(-45, 1122.6), "accessory");
      assert.equal(hit(-3, 1118), "cluster-6");
      assert.equal(hit(51, 1147), "cluster-12");
      assert.equal(hit(-55, 1123), "outlet");
      inspect(1, "juice");
      const opacity = (id: string) =>
        (pancreas.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.Material>).material.opacity;
      assert.equal(opacity("juice"), 1);
      assert.ok(opacity("accessory") < 0.2);
      inspect(1, "cluster-6");
      assert.equal(opacity("cluster-6"), 1);
      assert.ok(opacity("cluster-12") < 0.2);
      inspect(1, "hormone");
      for (const { id } of isletSamples) assert.equal(opacity(id), 1);
      // Every enlarged islet is reachable on the open section. Its own two
      // connections and parent walls should survive focusing in place.
      pancreas.connect!(graph);
      const beds = pancreas.group.children.filter((m) => m instanceof T.Mesh && m.userData.islet) as T.Mesh<
        T.BufferGeometry,
        T.Material
      >[];
      const collectors = pancreas.group.children.filter(
        (m) => m instanceof T.Mesh && m.userData.branch && m.name === "vein",
      ) as T.Mesh<T.BufferGeometry, T.Material>[];
      const routes = stations(graph);
      assert.equal(beds.length, 2 * isletSamples.length);
      for (const { id, x, y } of isletSamples) {
        inspect(1);
        assert.equal(hit(x, y), id);
        inspect(1, id);
        for (const bed of beds) assert.equal(bed.material.opacity === 1, bed.userData.islet === id);
        const vein = beds.find((m) => m.name === "vein" && m.userData.islet === id)!;
        assert.equal(vein.userData.wall === "FJ3641", x > 0);
        for (const wall of collectors) {
          const attr = wall.geometry.getAttribute("outflow"),
            own = wall.userData.branch === vein.userData.wall;
          assert.equal(wall.material.opacity === 1, own);
          const line = routes.get(wall.userData.branch)!;
          const pos = wall.geometry.getAttribute("position");
          let lit = 0;
          for (let j = 0; j < attr.count; j++) {
            if (attr.getY(j) <= 0) continue;
            assert.ok(own);
            const downstream = locate(new T.Vector3().fromBufferAttribute(pos, j), line);
            const start = locate(vein.userData.contact, line);
            assert.ok(downstream.mm >= start.mm - 0.001);
            if (attr.getX(j) > 1) lit++;
          }
          assert.equal(lit > 0, own, id + " at " + wall.userData.branch + " has no visible return");
        }
      }
      inspect(1, "juice");
      for (const wall of collectors)
        assert.ok(wall.geometry.getAttribute("outflow").array.every((v) => v === 0));

      {
        const all = exteriorList(
          [...body.values()].flatMap((m) => detailsFor(m.geometry)),
          "pancreas",
          true,
        );
        assert.equal(all.length, 9);
        const f = snapshot(createBody());
        const links = all.filter((p) => p.key !== "pancreas");
        paint(body, "pancreas", f, f, 0, 0, -1, "meal", false, "Surface");
        for (const p of links) {
          const m = body.get(p.key)!;
          assert.ok(m.visible, p.id);
          const entry = p.site!.action![1];
          const inside = studyFor(p.key === "pancreaticBend" ? "gut" : "pancreas", entry, "meal", true);
          assert.equal(inside?.parent, p.id);
          assert.equal(p.count, m.geometry.index!.count);
          assert.equal(picked(m.geometry, p.start / 3)?.id + "~activity", p.id);
          assert.equal(picked(m.geometry, (p.start + p.count) / 3 - 1)?.id + "~activity", p.id);
        }
        // The surface must terminate on the same pair of outlets as the
        // section. The unused atlas tree extends another 7mm into the bend.
        const branch = body.get("pancreaticDuct")!.geometry;
        const a = branch.getAttribute("position");
        const near = new T.Vector3(-40.54, 1100.21, 19.97);
        assert.equal(
          a.count,
          (pancreas.group.getObjectByName("juice") as T.Mesh).geometry.getAttribute("position").count,
        );
        let closest = 100;
        const point = new T.Vector3();
        for (let i = 0; i < a.count; i++)
          closest = Math.min(closest, point.fromBufferAttribute(a, i).distanceTo(near));
        assert.ok(closest < 0.53);
        const q = { ...f, bileStore: 41, bileRelease: 1.24, lipaseSupply: 1.42 };
        paint(body, "pancreas", q, f, 0, 0, -1, "meal", false, "Activity", 81);
        const pouch = body.get("pancreaticPouch")!;
        assert.ok(pouch.scale.x < 0.9);
        const origin = new T.Vector3(-29, 1168, 37);
        assert.ok(origin.clone().multiply(pouch.scale).add(pouch.position).distanceTo(origin) < 1e-8);
        assert.equal(body.get("pancreaticBile")!.material.uniforms.transfer.value.x, 2);
        assert.equal(body.get("pancreaticDuct")!.material.uniforms.transfer.value.x, 1);
        const faded = body.get("pancreas")!.material.uniforms.shell.value;
        assert.ok(faded > 0 && faded < 0.3);
        paint(body, "pancreas", f, f, 0, 0, -1, "meal", false, "Activity", 0);
        assert.equal(body.get("pancreas")!.material.uniforms.shell.value, -1);
        paint(body, "brain", q, f, 0, 0, -1, "meal", false, "Surface");
        for (const p of links) assert.ok(!body.get(p.key)!.visible);
      }
      pancreas.dispose();
      const g = body.get("pancreas")!.geometry;
      const areas = exteriorList(detailsFor(g), "pancreas", true);
      assert.equal(areas.length, 3);
      for (const area of areas) {
        const volume = pancreaticBlock(g, area.id)!;
        volume.computeBoundingBox();
        const size = volume.boundingBox!.getSize(new T.Vector3());
        assert.ok(size.x > 20 && size.y > 8 && size.z > 8, area.id);
        const pos = volume.getAttribute("position"),
          n = volume.getAttribute("normal");
        const ends = new Set<number>();
        for (let j = 0; j < pos.count; j += 3) {
          if (
            Math.abs(n.getX(j)) === 1 &&
            pos.getX(j) === pos.getX(j + 1) &&
            pos.getX(j) === pos.getX(j + 2)
          ) {
            const x = pos.getX(j);
            const cross =
              (pos.getY(j + 1) - pos.getY(j)) * (pos.getZ(j + 2) - pos.getZ(j)) -
              (pos.getZ(j + 1) - pos.getZ(j)) * (pos.getY(j + 2) - pos.getY(j));
            assert.ok(cross * n.getX(j) >= 0, "Cap faces outwards");
            ends.add(x);
          }
        }
        assert.equal(ends.size, area.id.split("~")[1] === "body" ? 2 : 1, area.id);
        volume.dispose();
      }
    }
    {
      const liver = liverSection(body),
        f = snapshot(createBody());
      liver.connect!(graph);
      const parts = liver.group.children.filter((b) => b.userData.tree);
      assert.equal(parts.length, 67);
      assert.equal(parts.filter((b) => b.userData.traced).length, 47);
      const index = JSON.parse(readFileSync("public/models/atlas.json", "utf8"));
      for (const [id, kind, name] of hepaticBranches) {
        const mesh = liver.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
        assert.equal(mesh.userData.tree, kind);
        assert.ok(body.structures.has(id));
        assert.equal(!!mesh.userData.traced, !!paths.get(id)?.length);
        if (id !== "FJ3079") assert.equal(index.parts.find((p: { id: string }) => p.id === id).name, name);
        if (mesh.userData.traced)
          assert.ok(Array.from(mesh.geometry.getAttribute("pathMm").array).every(Number.isFinite));
      }
      const inspect = (cut: number, target = "") => {
        liver.update(f, 0.035, 0.5, target, cut);
        liver.group.updateMatrixWorld(true);
      };
      const hit = (x: number, y: number) =>
        liver.pick(new T.Raycaster(new T.Vector3(x, y, 170), new T.Vector3(0, 0, -1)));
      inspect(0);
      assert.equal(hit(-21, 1233), "capsule");
      inspect(0.33);
      assert.equal(hit(-21, 1233), "tissue");
      inspect(1);
      assert.equal(hit(-21, 1233), "FJ2414");
      assert.equal(hit(-65, 1175), "FJ3074");
      assert.equal(hit(-18, 1186), "FJ3096");
      assert.equal(hit(-13, 1158), "FJ3078");
      // Thin parts have already passed through the entire plane. The
      // translucent far surface remains selectable behind visible branches.
      const bed = liver.group.children.find((m) => m.userData.bed) as T.Mesh<
        T.BufferGeometry,
        T.MeshStandardMaterial
      >;
      assert.ok(bed.material.transparent && !bed.material.depthWrite);
      assert.equal(bed.geometry, (liver.group.getObjectByName("capsule") as T.Mesh).geometry);
      assert.equal(hit(66, 1226), "tissue");
      // Of the 48 small portal ends, one is a detached component.
      assert.equal(bed.userData.tips.length, 47);
      const endings = liver.group.userData.portalEnds as Map<string, T.Vector3>;
      assert.ok(endings.has("portal") && endings.has("FJ1853") && endings.has("FJ3074"));
      for (const [name, point] of endings) {
        const tip = bed.userData.tips.find((t: { at: T.Vector3 }) => t.at === point);
        assert.ok(tip, name + " should terminate at a connected atlas endpoint");
        const route: string[] = [];
        for (let i: number | null = tip.segment; i !== null; i = graph.segments[i].parent)
          route.push(graph.segments[i].part);
        if (name === "FJ1853") {
          const trunk = graph.segments.find((s) => s.part === name && !s.away && s.parent === null)!;
          assert.ok(
            graph.segments.some(
              (s) =>
                s.parent === null &&
                s.away &&
                s.junction === "contact" &&
                route.includes(s.part) &&
                s.points.slice(0, 3).every((v, i) => v === trunk.points[i]),
            ),
          );
        } else if (name !== "portal")
          assert.ok(route.includes(name), name + " should feed its own illustrated inlet");
      }
      assert.equal(endings.has("FJ3075"), false, "a paired artery is not on this route");
      const detached = graph.segments.find((s) => s.junction === "detached" && s.part === "FJ3074")!;
      assert.ok(detached);
      const invalid = new T.Vector3()
        .fromArray(detached.points, detached.points.length - 3)
        .multiplyScalar(0.1);
      for (const tip of bed.userData.tips) assert.ok(tip.at.distanceTo(invalid) > 0.01);
      const state = (id: string) =>
        (liver.group.getObjectByName(id) as T.Mesh).geometry.getAttribute("routeState");
      const amount = (id: string, k: number) => {
        const a = state(id);
        let n = 0;
        for (let i = 0; i < a.count; i++) if ((k === 0 ? a.getX(i) : a.getY(i)) === 1) n++;
        return n;
      };
      inspect(1, "FJ3074");
      // Add only extensions rooted on a connected portal endpoint.
      const extra = JSON.parse(readFileSync("app/body/portalTree.json", "utf8")) as Record<
        string,
        [number[], number[][]][]
      >;
      assert.equal(Object.keys(extra).length, 32);
      for (const [key, trees] of Object.entries(extra)) {
        const end = bed.userData.tips.find((v: { segment: number }) => v.segment === Number(key));
        assert.ok(end);
        for (const [base] of trees)
          assert.ok(new T.Vector3().fromArray(base).multiplyScalar(0.1).distanceTo(end.at) < 0.01);
      }
      const fine = liver.group.children.filter((m) => m.userData.illustration) as T.Mesh<
        T.BufferGeometry,
        T.MeshStandardMaterial
      >[];
      assert.equal(fine.length, 12);
      for (const m of fine) {
        const { position, pathMm } = m.geometry.attributes;
        const main = liver.group.getObjectByName(m.name) as T.Mesh;
        assert.equal(main.userData.tree, "portal");
        assert.equal(m.material, main.material);
        assert.equal(pathMm.count, position.count);
        assert.ok(Array.from(pathMm.array).every((x) => x > 0 && Number.isFinite(x)));
        assert.ok(Array.from(position.array).every(Number.isFinite));
      }
      const wall = fine.find((m) => m.name === "FJ3074")!.geometry.attributes.position;
      const point = new T.Vector3().fromBufferAttribute(wall, 22);
      assert.equal(hit(point.x, point.y), "FJ3074");
      assert.ok(amount("FJ3074", 0) > 0 && amount("FJ3074", 0) < state("FJ3074").count);
      assert.equal(amount("FJ3074", 0), amount("FJ3074", 1));
      assert.ok(amount("FJ3073", 1) > 0);
      assert.ok(amount("FJ1853", 1) > 0);
      assert.equal(amount("FJ3075", 1), 0);
      assert.equal(amount("FJ3126", 1), 0);
      inspect(1, "FJ3075");
      assert.equal(amount("FJ3074", 1), 0);
      assert.equal(amount("FJ1853", 1), 0);
      assert.ok(amount("FJ3081", 1) > 0);
      assert.ok(amount("FJ3078", 1) > 0);
      inspect(1, "FJ3072");
      for (const [id] of hepaticBranches) assert.equal(amount(id, 1), 0);
      const parents = new Set(graph.segments.map((seg) => seg.parent));
      for (const { id, at } of bed.userData.tips) {
        assert.ok(
          graph.segments.some(
            (seg, j) =>
              !parents.has(j) &&
              seg.part === id &&
              seg.circuit === "portal" &&
              seg.away &&
              new T.Vector3()
                .fromArray(seg.points, seg.points.length - 3)
                .multiplyScalar(0.1)
                .distanceTo(at) < 1e-5,
          ),
        );
      }
      inspect(0);
      assert.equal(bed.visible, false);
      inspect(0.6);
      assert.ok(bed.visible);
      inspect(1);
      const alpha = (id: string) =>
        (liver.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material
          .opacity;
      const lg = body.get("liver")!.geometry,
        regions = exteriorList(detailsFor(lg), "liver", true);
      assert.equal(regions.length, 5);
      assert.equal(
        regions.reduce((sum, p) => sum + p.count, 0),
        lg.index!.count,
      );
      const mapped = liver.group.getObjectByName("portal territory") as T.Mesh;
      for (const r of regions) {
        const entry = studyFor("liver", r.site!.action![1], "meal")!;
        assert.equal(entry.parent, r.id);
        assert.equal(entry.kind, "liver-cut");
        assert.equal(entry.scope, "Whole liver and portal blood");
        const branch = liver.group.getObjectByName(entry.target)!;
        assert.equal(branch.userData.tree, "portal");
        assert.ok(branch.userData.traced);
        const key = r.id.split("~")[1];
        assert.equal(regionForBranch(entry.target), key);
        const volume = tissueBlock(body.structures, key)!;
        volume.computeBoundingBox();
        const size = volume.boundingBox!.getSize(new T.Vector3());
        assert.ok(Math.min(...size.toArray()) > 28);
        inspect(0.62, entry.target);
        assert.ok(mapped.visible && mapped.userData.region === key);
        // Only draw the original curved surface. Internal partitions
        // between solid atlas volumes would obscure the vessels.
        assert.equal(mapped.geometry.index!.count, r.count);
        assert.ok(mapped.geometry.index!.count < volume.index!.count);
        assert.equal(alpha(entry.target), 1);
        assert.ok(alpha("FJ2414") < 0.1);
        volume.dispose();
      }
      inspect(1, "FJ2414");
      assert.ok(!mapped.visible);
      assert.equal(alpha("FJ2414"), 1);
      assert.ok(alpha("FJ2415") < 0.2);
      inspect(1, "hepatic");
      assert.equal(alpha("FJ2415"), 1);
      assert.ok(alpha("FJ1853") < 0.2);
      inspect(0);
      assert.equal(hit(-21, 1233), "capsule");
      liver.dispose();
    }
    const flow = (id: string, x: number, y: number, z: number) =>
      alongRoute(new T.Vector3(x, y, z), paths.get(id)!);
    assert.ok(flow("FJ2933", 36, 1332, -16) > flow("FJ2933", 80, 1297, 9));
    assert.ok(flow("FJ3413", 18, 1313, 15) < flow("FJ3413", 2, 1359, 31));
    // Exercise the actual merged geometry and its parent chains.
    const net = flowLayer(graph, body);
    const vessels = body.get("vessels")!;
    const circulation = vessels.material.uniforms.transit.value as T.Vector4;
    function wall(key: "veins" | "vessels", id: string) {
      const g = body.get(key)!.geometry,
        { start, count } = detailsFor(g).find((p) => p.id === id)!;
      const channel = g.getAttribute("channel"),
        traffic = g.getAttribute("traffic");
      assert.equal(traffic.itemSize, 4);
      const values = [];
      for (let i = start; i < start + count; i++) {
        const v = g.index!.getX(i);
        if (traffic.getX(v) > 0) {
          const y = g.getAttribute("position").getY(v);
          if (id === "FJ1931" && y > 1245 && y < 1352) assert.equal(traffic.getW(v), 1);
          if (id === "FJ3441" && y < 1220) assert.equal(traffic.getW(v), 0);
          if (id === "FJ3413") assert.equal(traffic.getW(v), 0);
          assert.ok(
            traffic.getZ(v) > 0 && Number.isFinite(traffic.getZ(v)),
            "A mapped route retains the atlas radius after a flow update",
          );
          values.push([
            channel.getX(v),
            channel.getY(v),
            channel.getZ(v),
            traffic.getY(v),
            channel.getW(v),
            traffic.getX(v),
          ]);
        }
      }
      return values;
    }
    const all = net.draw(f, 0.11, 1, 2);
    assert.ok(all > 2600 && Number.isFinite(all));
    const history = circulation.clone();
    assert.ok(history.y > history.z);
    const lungs = net.draw(f, 0, 0, 2, "lungs");
    assert.ok(lungs > 300 && lungs < all);
    assert.equal(history.y, circulation.y);
    assert.equal(history.z, circulation.z);
    const out = wall("vessels", "FJ2966"),
      back = wall("veins", "FJ2933");
    assert.ok(out.length && out.every(([d, w, p]) => d >= 0 && w === 0 && p === 1));
    assert.ok(back.length && back.every(([d, w, p]) => d <= 0 && w === 1 && p === 0));
    assert.equal(wall("vessels", "FJ3413").length, 0);
    net.draw(f, 0, 0, 2, "kidneys");
    assert.equal(flowVolume(f, "kidneys").toFixed(2), f.kidneyFlow.toFixed(2));
    assert.ok(wall("vessels", "FJ3413").length > 0);
    assert.ok(wall("veins", "FJ3477").length > 0);
    assert.equal(wall("vessels", "FJ2966").length, 0);
    net.draw(f, 0, 0, 2, "brain");
    assert.ok(wall("vessels", "RECON-ICA-R").length > 0);
    assert.equal(wall("veins", "FJ5232").length, 0, "detached root with source-labelled children");
    const liverOnly = net.draw(f, 0, 0, 2, "liver");
    assert.ok(liverOnly > 60 && liverOnly < all);
    for (const id of ["FJ3413", "FJ3078", "FJ3081", "FJ3115", "FJ3107"])
      assert.ok(wall("vessels", id).length > 0, id);
    assert.equal(wall("veins", "FJ1893").length, 0);
    net.draw(f, 0, 0, 2, "gut");
    for (const id of ["FJ1853", "FJ1893", "FJ3128"]) assert.ok(wall("veins", id).length > 0, id);
    assert.equal(wall("vessels", "FJ3107").length, 0);
    const legPath = (which: "supply" | "return" | undefined) => {
      net.draw(f, 0, 0, 1, "all", undefined, -1, which);
      const shown = which === "supply" ? 1 : which === "return" ? 2 : 0;
      assert.equal(circulation.w, shown);
      for (const key of ["vessels", "veins"] as const)
        assert.equal(
          body.get(key)!.material.depthTest,
          !which,
          "Only a deliberately isolated route passes through another limb",
        );
      assert.equal(body.get("muscle")!.material.uniforms.legFocus.value, shown);
      for (const [key, ids] of [
        [
          "vessels",
          ["FJ3413", "FJ1932", "FJ3567", "FJ2143", "FJ2074", "FJ2086", "FJ2170", "FJ2172", "FJ2065"],
        ],
        ["veins", ["FJ2118", "FJ2193", "FJ2171", "FJ2117", "FJ2102", "FJ2144", "FJ3484", "FJ3659", "FJ3441"]],
      ] as const)
        for (const id of ids) {
          const points = wall(key, id);
          const on = key === "vessels" ? which === "supply" : which === "return";
          assert.ok(points.length);
          assert.equal(
            points.some(([, , , way]) => way === 1),
            on,
            id + " on " + which,
          );
          if (on)
            assert.ok(
              points.some(([d, , , way]) => way === 1 && (key === "vessels" ? d > 0 : d < 0)),
              id,
            );
        }
      // Follow the lung side of the pump as well. The vessel type
      // changes at the heart while the oxygenation color stays the same.
      const venous = wall("veins", "FJ2933");
      const arterial = wall("vessels", "FJ2966");
      assert.ok(venous.length && arterial.length);
      assert.ok(
        venous.every(
          ([d, rich, away, way]) => d <= 0 && rich === 1 && !away && way === +(which === "supply"),
        ),
      );
      assert.ok(
        arterial.every(
          ([d, rich, away, way]) => d >= 0 && !rich && away === 1 && way === +(which === "return"),
        ),
      );
      const renal = wall("veins", "FJ3477");
      assert.ok(renal.length && renal.every(([, , , way]) => !way), "renal tributary stays separate");
    };
    // Check all four real walls in the exercise scene, including the
    // opposite oxygen colours on the pulmonary artery and vein.
    const { routeBeat } = await import("../../app/body/beat");
    const walking = heartCycle({ heartRate: 138, strokeVolume: 90, map: 104, sympathetic: 0.54 });
    const right = vessels.material.uniforms.viaRight.value as T.Vector3;
    for (const t of [0.11, 0.25, 0.72, 0.88]) {
      const out = routeBeat(walking, t, "lv"),
        back = routeBeat(walking, t, "ra");
      net.draw(f, 0.1, 1, 1, "all", undefined, -1, undefined, "", out, back);
      assert.deepEqual(right.toArray(), [back.valve, back.beds, back.veins]);
      assert.deepEqual(
        [vessels.material.uniforms.ejection.value, circulation.y, circulation.z],
        [out.valve, out.beds, out.veins],
      );
      assert.equal(circulation.w, 0);
      for (const [key, id, rich, artery] of [
        ["vessels", "FJ3413", 1, 1],
        ["vessels", "FJ1931", 1, 1],
        ["veins", "FJ2933", 1, 0],
        ["vessels", "FJ2966", 0, 1],
        ["veins", "FJ3441", 0, 0],
      ] as const)
        assert.ok(
          wall(key, id).some(([, red, away, marked]) => red === rich && away === artery && marked === 1),
          id,
        );
      assert.ok(wall("veins", "FJ3477").every(([, , , marked]) => marked === 0));
    }
    legPath(undefined);
    assert.equal(right.x, -1);
    legPath("supply");
    legPath("return");
    const { legWall: routeWall } = await import("../../app/body/legTrace");
    const viewOrigin = new T.Vector3(0, 855, 3936.208);
    for (const [direction, key, id, alias, x, y] of [
      ["supply", "veins", "FJ2934", "FJ2935", 95, 1265],
      ["return", "vessels", "FJ2896", "FJ2897", 105, 1275],
    ] as const) {
      net.draw(f, 0, 0, 1, "all", undefined, -1, direction, id);
      const ray = new T.Ray(viewOrigin, new T.Vector3(x, y, 0).sub(viewOrigin).normalize());
      assert.equal(routeWall(direction, net.pickLeg(ray, 0.003))?.id, id);
      for (const part of [id, alias])
        assert.ok(
          wall(key, part).some((s) => s[3] > 2),
          part,
        );
    }
    legPath(undefined);
    // The insulin trace travels toward the liver in the portal trunk,
    // away from that junction in the liver, then returns to the heart.
    const signals = vessels.material.uniforms.hormoneLevels.value as T.Vector4;
    net.draw({ ...f, portalInsulin: 9.1 }, 0, 0, 3, "all", "portalInsulin");
    assert.equal(body.get("veins")!.material.uniforms.hormoneLevels.value.x, 9.1);
    net.draw(f, 0, 0, 3, "all", "portalInsulin");
    assert.deepEqual(signals.toArray(), [f.portalInsulin, f.venousInsulin, f.insulin, 1]);
    function direction(key: "veins" | "vessels", part: string, group: number, sign: number) {
      const data = wall(key, part);
      assert.ok(data.length && data.every(([d, , , side]) => sign * d >= 0 && side === group), part);
      assert.ok(
        data.some(([d]) => sign * d > 1),
        part,
      );
    }
    for (const part of ["FJ3545", "FJ3646", "FJ3655", "FJ1853"]) {
      direction("veins", part, 1, -1);
      assert.ok(wall("veins", part).every((s) => s[4] > 0.076));
    }
    // The pancreatic head supplies a short shared channel and part
    // of the superior mesenteric vein. The intestinal end stays dim.
    const trunk = wall("veins", "FJ3647");
    assert.ok(trunk.some((s) => s[3] === 1));
    assert.ok(trunk.some((s) => s[0] < -120));
    assert.ok(trunk.filter((s) => s[0] < -120).every((s) => s[3] === 0));
    assert.ok(wall("veins", "FJ3597").some((s) => s[3] === 1));
    direction("veins", "FJ3641", 0, -1);
    direction("veins", "FJ1893", 1, 1);
    direction("veins", "FJ2415", 6, -1);
    // Switch sample without changing the frame or stepping out of the
    // route. Check the upstream cutoff on the actual merged vein walls.
    {
      const gland = pancreasSection(body);
      gland.connect!(graph);
      const toward = (id: string) => wall("veins", id).filter((s) => s[3] === 1);
      for (const sample of isletSamples) {
        const end = gland.traceIslet!(sample.id, 0.1)!;
        const vein = graph.segments[end.segment].part;
        net.draw(f, 0, 0, 3, "all", "portalInsulin", 0.1, undefined, "", undefined, undefined, end);
        const lit = toward(vein);
        assert.ok(lit.length > 0, sample.label);
        assert.ok(
          lit.every(([d]) => d >= end.mm - 0.001),
          sample.label,
        );
        assert.equal(toward("FJ3641").length > 0, sample.x > 0);
        assert.equal(toward("FJ3647").length > 0, sample.x < 0);
        for (const key of ["FJ3545", "FJ3646", "FJ3655"])
          if (vein !== key) assert.equal(toward(key).length, 0);
        assert.ok(toward("FJ1853").length > 0);
        assert.equal(vessels.material.uniforms.entryMm.value, end.mm);
      }
      gland.dispose();
      net.draw(f, 0, 0, 3, "all", "portalInsulin", 0.1);
      assert.equal(toward("FJ3641").length, 0);
      assert.equal(vessels.material.uniforms.entryMm.value, 0);
    }
    // Pointing through the pancreas must find the illustrated portal
    // trunk only while its surface is part of the visible route.
    const fromTorso = new T.Vector3(0, 1143, 1560);
    const portalRay = new T.Ray(fromTorso, paths.get("FJ1853")![5].from.clone().sub(fromTorso).normalize());
    net.draw(f, 0, 0, 3, "all", "portalInsulin", 0.143);
    const portalWall = net.pickSignal(portalRay, 0.002);
    assert.equal(portalWall?.id, "FJ1853");
    assert.equal(net.pickSignal()?.name, "Hepatic portal vein");
    net.draw(f, 0, 0, 3, "all", "portalInsulin", 0.143, undefined, portalWall?.id);
    assert.equal(circulation.w, -1);
    direction("veins", "FJ1853", 1, -1);
    const emphasis = (key: "vessels" | "veins", id: string) => {
      const samples = wall(key, id).filter((x) => x[3] > 0);
      assert.ok(samples.length, id);
      return samples.reduce((max, s) => Math.max(max, Math.ceil(s[5]) - 1), 0);
    };
    // The portal vein still meets its active tributaries. The left
    // portal trunk has a recorded contact but no allocated flow.
    // A separate hepatic return is not the same junction.
    assert.equal(emphasis("veins", "FJ1853"), 2);
    assert.equal(emphasis("veins", "FJ3647"), 1);
    assert.equal(emphasis("veins", "FJ3655"), 1);
    assert.equal(emphasis("veins", "FJ3102"), 0);
    assert.equal(emphasis("veins", "FJ3441"), 0);
    net.draw(f, 0, 0, 3, "all", "insulin", 0.687, undefined, "FJ1932");
    assert.equal(emphasis("vessels", "FJ1932"), 2);
    for (const next of ["FJ1931", "FJ3464", "FJ3565"]) assert.equal(emphasis("vessels", next), 1, next);
    assert.equal(emphasis("vessels", "FJ2074"), 0);
    net.draw(f, 0, 0, 3, "all", "venousInsulin", 0.375);
    assert.equal(emphasis("vessels", "FJ1932"), 0);
    assert.equal(net.pickSignal(portalRay, 0.002), undefined);
    assert.equal(net.pickSignal()?.id, "FJ3441");
    assert.equal(circulation.w, 0);
    net.draw(f, 0, 0, 3, "all", "action", 0.829);
    assert.equal(net.pickSignal(), undefined);

    // A tap on the overview uses its coloured channel. An active
    // replay still needs the moving signal to be near that same point.
    const visiblePool = { overview: true };
    net.draw(f, 0, 0, 3, "all", "portalInsulin");
    const inlet = net.pickSignal(portalRay, 0.002, visiblePool);
    assert.equal(inlet?.id, "FJ1853");
    assert.ok(inlet!.station! >= 78 && inlet!.station! < 224);
    assert.equal(net.pickSignal(undefined, 0, { ...visiblePool, id: "FJ1932" }), undefined);
    net.draw(f, 0, 0, 3, "all", "insulin");
    assert.equal(net.pickSignal(undefined, 0, { ...visiblePool, id: "FJ1853" }), undefined);
    const arterialWall = net.pickSignal(undefined, 0, visiblePool);
    assert.equal(arterialWall?.id, "FJ1932");
    assert.ok(arterialWall!.station! >= 594 && arterialWall!.station! <= 815);
    const restore = { ...visiblePool, id: "FJ1932", station: 683 };
    assert.equal(net.pickSignal(undefined, 0, restore)?.station, 683);
    assert.equal(net.pickSignal(undefined, 0, { ...restore, station: 108 }), undefined);
    net.draw(f, 0, 0, 3, "all", "insulin", -1, undefined, arterialWall!.id);
    assert.equal(emphasis("vessels", "FJ1932"), 2);
    assert.equal(emphasis("vessels", "FJ1931"), 1);
    assert.equal(emphasis("veins", "FJ1853"), 0);
    assert.equal(vessels.material.uniforms.signalTime.value, -1);
    net.draw(f, 0, 0, 3, "all", "action");
    assert.equal(net.pickSignal(undefined, 0, visiblePool), undefined);
    net.draw(f, 0, 0, 3, "all", "liverInsulin");
    assert.equal(vessels.material.uniforms.liverOut.value, f.liverInsulin);
    assert.equal(signals.w, 2);
    direction("vessels", "FJ2966", 2, 1);
    direction("veins", "FJ2933", 3, -1);
    direction("veins", "FJ3438", 0, -1);
    // A point farther down a given branch is reached later. The veins
    // carry the opposite sign to the arteries. Use actual surface vertices.
    const intervals = [
      ["veins", "FJ1853"],
      ["veins", "FJ1893"],
      ["veins", "FJ2415"],
      ["vessels", "FJ2966"],
      ["veins", "FJ2933"],
      ["vessels", "FJ3413"],
      ["vessels", "FJ1932"],
    ] as const;
    let before = -1;
    for (const [side, id] of intervals) {
      const samples = wall(side, id).sort(([a], [b]) => a - b);
      assert.ok(samples.length > 1, id);
      const first = samples[0][4],
        last = samples.at(-1)![4];
      assert.ok(first >= before && last > first && last <= 1, id + " is reached in circulation order");
      before = last;
    }
    net.draw(f, 0, 0, 3, "all", "lungInsulin", 0.521);
    assert.equal(vessels.material.uniforms.lungLevel.value, f.lungInsulin);
    assert.equal(body.get("veins")!.material.uniforms.signalTime.value, 0.521);
    net.draw(f, 0, 0, 3, "all", "action");
    assert.equal(signals.w, 4);
    net.draw(f, 0, 0, 2);
    assert.equal(vessels.material.uniforms.signalTime.value, -1, "leaving the replay clears its front");
    assert.ok(
      wall("veins", "FJ2933").every((a) => a[3] === 0),
      "switching back releases the insulin mask",
    );
    const example = {
      ...f,
      mealBlood: {
        ...f.mealBlood,
        aminoAcids: { portal: 18, liver: 11, returning: 9, lungs: 8, arterial: 7, muscle: 5 },
      },
    };
    net.draw(example, 0, 0, 4, "all", "proteinCirculating");
    assert.deepEqual(vessels.material.uniforms.foodBlood.value.toArray(), [11, 9, 8, 7]);
    assert.equal(circulation.w, 1);
    direction("veins", "FJ2415", 1, -1);
    // The same vena cava mesh also extends below the last hepatic
    // confluence. Only the span above that join carries the return.
    const cavaSamples = wall("veins", "FJ3441");
    const join = body.get("veins")!.material.uniforms.cavaEntry.value;
    assert.ok(join < 0 && join === vessels.material.uniforms.cavaEntry.value);
    assert.ok(cavaSamples.every(([mm, , , group]) => group === (mm >= join ? 2 : 0)));
    const returning = cavaSamples.filter(([, , , segment]) => segment === 2);
    const belowLiver = cavaSamples.filter(([, , , segment]) => segment === 0);
    assert.ok(returning.length > 0 && belowLiver.length > 0);
    assert.ok(returning.every(([mm]) => mm <= 0));
    assert.ok(Math.max(...returning.map(([mm]) => mm)) > Math.max(...belowLiver.map(([mm]) => mm)));
    assert.equal(returning.length + belowLiver.length, cavaSamples.length);
    direction("vessels", "FJ2966", 2, 1);
    direction("veins", "FJ2933", 3, -1);
    direction("vessels", "FJ3413", 4, 1);
    direction("veins", "FJ1853", 0, -1);
    net.draw(example, 0, 0, 4, "all", "mealCirculating");
    assert.equal(circulation.w, 0);
    assert.deepEqual(vessels.material.uniforms.foodBlood.value.toArray(), [0, 0, 0, 0]);
    net.draw(example, 0, 0, 1);
    direction("vessels", "FJ3413", 0, 1);
    const rest = { ...f, beds: { ...f.beds, lungs: 0 } };
    assert.equal(net.draw(rest, 0.12, 1, 2, "lungs"), 0);
    assert.equal(wall("vessels", "FJ2966").length, 0);
    assert.equal(net.draw(f, 0.12, 1, 0), 0);
    assert.equal(circulation.x, 0);
    assert.equal(traceRegion("activity~constructor"), "all");
    {
      const rhythm = pacemakerScene(body);
      const study = studyFor("heart", "rhythm~activity", "run")!;
      const f = snapshot(createBody());
      const pulse = heartCycle({ heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.15 });
      const at = (phase: number, target = "", held = false) => {
        rhythm.update(f, 0, 0, target, 1, phase, false, { ...study, pulse, held });
        rhythm.group.updateMatrixWorld(true);
      };
      const pick = (x: number, y: number) =>
        rhythm.pick(new T.Raycaster(new T.Vector3(x, y, 70), new T.Vector3(0, 0, -1)));
      const part = (id: string) =>
        rhythm.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      for (const name of ["sinus", "atria", "av", "bundle", "network", "ventricles"]) {
        const g = part(name).geometry;
        const orig = g.getAttribute("rest"),
          onset = g.getAttribute("onset");
        assert.ok(orig.count > 500 && orig.count === onset.count);
        assert.ok(onset.array.every((v) => Number.isFinite(v) && v >= 0 && v < 0.32));
        assert.ok(orig.array.every(Number.isFinite));
      }
      at(0);
      assert.equal(pick(-48, 15), "sinus");
      assert.equal(pick(-20, -25), "av");
      const av = part("av"),
        y = av.geometry.getAttribute("position").getY(4);
      at(0.28, "network");
      assert.equal(pick(-48, 15), "sinus");
      // The atrioventricular junction descends toward the apex.
      assert.ok(av.geometry.getAttribute("position").getY(4) < y);
      assert.ok(part("network").material.uniforms.alpha.value > av.material.uniforms.alpha.value);
      at(0, "", true);
      assert.ok(!part("atria").material.transparent);
      assert.notEqual(pick(-20, -25), "av");
      at(0);
      assert.equal(pick(-20, -25), "av");
      assert.equal(av.geometry.getAttribute("position").getY(4), y);
      rhythm.dispose();
    }
    const circuit = heartReturn(body.structures, graph);
    const a = heartCycle({ heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.15 });
    await t.test("the meal sample crosses each receiving chamber and the outlet stays seated", async () => {
      const { mealHeart } = await import("../../app/body/mealPump");
      const { foodPassage } = await import("../../app/body/FoodJourney");
      const { throughValve } = await import("../../app/pulse/valveTiming");
      const heart = mealHeart(body.structures);
      const sample = { portal: 58, liver: 49, returning: 42, lungs: 40, arterial: 39, muscle: 32 };
      const room = (name: string) =>
        heart.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      const at = (step: number, protein = false, levels = sample) => {
        const pass = foodPassage(step)!;
        heart.update(a, throughValve(a, pass.valve, pass.fraction)!, pass, levels, protein);
        heart.group.updateMatrixWorld(true);
        return ["ra", "rv", "la", "lv"].filter((k) => room(k).visible);
      };
      try {
        assert.deepEqual(at(394), ["ra"]);
        assert.deepEqual(at(430), ["ra", "rv"]);
        const size = room("rv").scale.clone();
        assert.deepEqual(at(505), ["rv"]);
        assert.ok(room("rv").scale.z < size.z);
        // Before the fit the contracting cast pulled over 10 mm away
        // from the pulmonary trunk. Include the shader's axial twist.
        const rv = room("rv"),
          points = rv.geometry.getAttribute("position");
        const mouth = body.structures.get("FJ2966")!.getAttribute("position");
        const axis = new T.Vector3(0, 0, 1),
          q = new T.Vector3(),
          ring = new T.Vector3();
        let gap = Infinity;
        for (let i = 0; i < points.count; i++) {
          q.fromBufferAttribute(points, i);
          q.applyAxisAngle(axis, rv.material.uniforms.turn.value * q.z).applyMatrix4(rv.matrixWorld);
          if (q.y < 1333) continue;
          for (let j = 0; j < mouth.count; j++)
            gap = Math.min(gap, q.distanceToSquared(ring.fromBufferAttribute(mouth, j)));
        }
        assert.ok(gap < 4, "the pulmonary root should still meet the ejection surface");
        assert.deepEqual(at(630, true), ["la"]);
        assert.deepEqual(at(654, true), ["la", "lv"]);
        assert.deepEqual(at(743, true), ["lv"]);
        assert.equal(room("lv").material.uniforms.passage.value.z, 1);
        assert.deepEqual(at(743, true, { ...sample, arterial: 0 }), []);
        assert.deepEqual(at(430, false, { ...sample, returning: 0 }), []);
        assert.deepEqual(at(430), ["ra", "rv"]);
        assert.ok(room("rv").scale.equals(size));
      } finally {
        heart.dispose();
      }
    });
    await t.test("a fitted portal vein carries meal-dependent insulin toward the liver", async () => {
      const { wallWindow } = await import("../../app/body/wallWindow");
      const { showWall } = await import("../../app/body/wallStudy");
      const { fitWall } = await import("../../app/body/wallSample");
      const scene = wallWindow(body),
        frames = timeline("meal", 75);
      scene.connect!(graph);
      try {
        const id = "FJ1853",
          view = "vessel-wall~portal-insulin";
        const wall = studyFor("vessels", view, "meal")!;
        const ride = studyFor("vessels", view + "~~inside", "meal")!;
        assert.equal(studyFor("vessels", view, "run"), null);
        assert.equal(scene.branches!.get(id)?.section?.(), undefined);
        assert.ok(wall.portalSignal && showWall(wall, scene.branches!));
        assert.ok(ride.lumen && showWall(ride, scene.branches!));
        const sample = wall.wallSample!;
        assert.equal(sample, ride.wallSample);
        assert.equal(sample.id, id);
        assert.ok(sample.vein && sample.axis.y > 0.85 && sample.half > 3 * sample.radius);
        const broken = {
          ...graph,
          segments: graph.segments.map((s) =>
            s.part === id && s.parent === null ? { ...s, junction: "detached" as const } : s,
          ),
        };
        assert.equal(fitWall(body, broken, id, true), undefined);
        const draw = (time: number, open: number) => {
          scene.update(frames[time], 0, 0, "", open, 0.46, false, wall);
          scene.group.updateMatrixWorld(true);
          const [tracked, others] = scene.group.getObjectsByProperty("name", "insulin");
          const centre = tracked.getWorldPosition(new T.Vector3());
          const ray = new T.Raycaster(centre.clone().add(new T.Vector3(0, 0, 3)), new T.Vector3(0, 0, -1));
          assert.equal(scene.pick(ray), open ? "insulin" : "outer");
          return (others as T.InstancedMesh).count;
        };
        const basal = draw(0, 0),
          postMeal = draw(48, 1);
        assert.ok(postMeal > basal && basal > 0);
        assert.equal(draw(0, 1), basal);
        const sight = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
        for (let i = 0; i <= 16; i++) {
          scene.update(frames[48], 0, 0, "", 1, i / 16, false, ride);
          scene.group.updateMatrixWorld(true);
          assert.equal(scene.pick(sight), "insulin", "phase " + i + "/16");
        }
        scene.update({ ...frames[48], portalInsulin: 0 }, 0, 0, "", 1, 1, false, ride);
        const [tracked, others] = scene.group.getObjectsByProperty("name", "insulin");
        assert.equal(tracked.visible, false);
        assert.equal((others as T.InstancedMesh).count, 0);
      } finally {
        scene.dispose();
      }
    });
    await t.test("Tap a vessel beside the beating heart and open that same fitted wall", async () => {
      const { heartPaths } = await import("../../app/body/heartPaths");
      const { showWall } = await import("../../app/body/wallStudy");
      const { variant } = await import("../../app/body/depth");
      const { circuitWalls } = await import("../../app/body/oxygenCircuit");
      const map = circuitWalls(body, graph);
      const routes = heartPaths(graph, JSON.parse(readFileSync("public/models/atlas.json", "utf8")).parts);
      const fitted = new Set<string>();
      for (const [id, path] of routes) {
        const parent = (path.returning ? "activity" : "surface") + "~route~" + id;
        const link = address("vessel-wall", parent);
        assert.equal(studyFor("vessels", link, "run"), null);
        const wall = studyFor("heart", link, "run")!;
        assert.equal(wall.parent, parent);
        assert.equal(wall.back, "Back to body");
        if (!showWall(wall, map)) {
          assert.equal(wall.wallSample, undefined);
          continue;
        }
        fitted.add(id);
        const sample = wall.wallSample!;
        assert.equal(wall.title, path.name);
        assert.equal(sample.id, id);
        assert.equal(sample.vein, path.returning);
        assert.equal(sample.rich, !path.returning);
        assert.ok(sample.center.distanceTo(sample.centers[Math.floor(sample.centers.length / 2)]) < 0.001);
        const ride = studyFor("heart", variant(wall, "inside-media", "lining"), "run")!;
        assert.ok(ride.lumen && showWall(ride, map));
        assert.equal(ride.wallSample!.center, sample.center);
        assert.equal(ride.wallReturn, "media");
        assert.equal(ride.target, "lining");
        assert.equal(ride.parent, parent);
      }
      for (const id of ["FJ2242", "FJ2272", "FJ2074", "FJ3477"]) assert.ok(fitted.has(id), id);
      assert.equal(fitted.size, 44);
      assert.ok(!fitted.has("FJ1932"));
      assert.equal(map.bodySection?.("FJ5222"), undefined);
    });
    await t.test(
      "A vessel ride opens the marked cell on the correct blood sample and keeps it selectable",
      async () => {
        const { wallWindow } = await import("../../app/body/wallWindow");
        const { showWall } = await import("../../app/body/wallStudy");
        const { passageEye } = await import("../../app/body/insideBend");
        const scene = wallWindow(body);
        scene.connect!(graph);
        const sight = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
        try {
          for (const [id, pairs] of [
            ["FJ2242", 4],
            ["FJ2272", 2],
          ] as const) {
            const ride = studyFor(
              "heart",
              "vessel-wall~surface!route!" + id + "~traveller~inside-media",
              "run",
            )!;
            assert.ok(ride.lumen && showWall(ride, scene.branches!));
            const sample = { ...snapshot(createBody()), saturation: 98, venousSaturation: 48 };
            const draw = (cut: number, protein: number, phase = 0.46) => {
              ride.cellWindow = cut ? { cut, protein } : undefined;
              scene.update(sample, 0, 0, "traveller", 0, phase, false, ride);
              scene.group.updateMatrixWorld(true);
            };
            draw(0, 0);
            assert.equal(scene.pick(sight), "traveller");
            assert.equal(scene.group.getObjectByName("globin-1"), undefined);
            draw(96, 0);
            const oxygen = scene.group.getObjectByName("bound") as T.InstancedMesh,
              nearby = scene.group.getObjectByName("globin-2") as T.Mesh<T.BufferGeometry, T.Material>;
            assert.equal(oxygen.count, pairs * 2);
            assert.match(ride.reading!(sample), new RegExp(pairs + " of 4"));
            assert.equal(scene.pick(sight), "globin-1");
            assert.equal(nearby.material.opacity, 1);
            for (const phase of [0.46, 0, 0.15, 0.72, 1]) {
              draw(96, 1, phase);
              assert.equal(scene.pick(sight), "globin-1");
              assert.ok(nearby.material.opacity < 0.3);
              assert.equal(oxygen.count, pairs * 2);
            }
            sample.saturation = sample.venousSaturation = 23;
            draw(96, 1, 1);
            assert.equal(oxygen.count, 2);
            draw(0, 0, 1);
            assert.ok(!oxygen.visible && !nearby.visible);
            assert.equal(scene.pick(sight), "traveller");
          }
        } finally {
          scene.dispose();
        }
      },
    );
    await t.test("the same named branch supplies the window, opening and replay", async () => {
      const { wallWindow } = await import("../../app/body/wallWindow");
      const { showWall } = await import("../../app/body/wallStudy");
      const { heldCircuit, holdCircuit } = await import("../../app/body/circuitStops");
      const { stepsOf } = await import("../../app/body/replaySteps");
      const scene = wallWindow(body),
        f = snapshot(createBody());
      scene.connect!(graph);
      try {
        const map = scene.branches!;
        assert.ok(!map.has("FJ2063"));
        assert.equal(
          map.get("FJ5222")?.section?.(),
          undefined,
          "a dural sinus cannot use the arterial section",
        );
        for (const [id, vein, dir] of [
          ["FJ2143", false, -1],
          ["FJ3567", false, -1],
          ["FJ3480", true, -1],
        ] as const) {
          const route = address("oxygen-loop", "exercise", id);
          const parent = holdCircuit(studyFor("vessels", route, "run")!, 0.45);
          const d = studyFor("vessels", address("vessel-wall", parent), "run")!;
          assert.deepEqual(heldCircuit(d.parent), { view: route, at: 0.45 });
          assert.equal(stepsOf(d).length, 3);
          assert.ok(showWall(d, map));
          const window = d.wallSample!;
          assert.equal(window.id, id);
          assert.equal(window.name, d.title);
          assert.equal(window.vein, vein);
          assert.equal(Math.sign(window.axis.y), dir);
          assert.ok(
            window.rings.every((r) => r.length === 20 && r.every((v) => Number.isFinite(v) && v > 0)),
          );
          const enter = (open: number, at: number, focus = "") => {
            scene.update(f, 0, 0, focus, open, at, false, d);
            scene.group.updateMatrixWorld(true);
            const cell = scene.group.getObjectByName("traveller")!;
            return cell.getWorldPosition(new T.Vector3());
          };
          const start = enter(1, 0),
            mid = enter(1, 0.5),
            end = enter(1, 1);
          assert.ok(start.distanceTo(end) > 2.8);
          assert.ok(enter(0.8, 0.5, "media").distanceTo(mid) < 1e-6);
          const through = new T.Raycaster(mid.clone().add(new T.Vector3(0, 0, 7)), new T.Vector3(0, 0, -1));
          enter(0, 0.5);
          assert.equal(scene.pick(through), "outer");
          enter(1, 0.5);
          assert.equal(scene.pick(through), "traveller");
          enter(1, 0.5, "lining");
          assert.ok(
            (scene.group.getObjectByName("outer") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity <
              0.3,
          );
          assert.equal(
            (scene.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity,
            1,
          );
          const { targetAddress, variant } = await import("../../app/body/depth");
          const { passageEye } = await import("../../app/body/insideBend");
          const ride = studyFor("vessels", variant(d, "inside-media", ""), "run")!;
          assert.ok(ride.lumen && showWall(ride, map));
          assert.equal(ride.wallSample, window);
          assert.equal(ride.opening, undefined);
          assert.deepEqual(
            ride.sites.map((s) => s.id),
            ["lining", "traveller", "blood"],
          );
          const inspect = studyFor("vessels", targetAddress(ride, "lining"), "run")!;
          assert.ok(inspect.lumen && inspect.wallReturn === "media");
          const sight = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
          const cell = scene.group.getObjectByName("traveller")!;
          const position = new T.Vector3();
          const faces: number[] = [];
          for (let step = 0; step <= 16; step++) {
            scene.update(f, 0, 0, "", 1, step / 16, false, ride);
            scene.group.updateMatrixWorld(true);
            cell.getWorldPosition(position);
            assert.ok(sight.ray.distanceToPoint(position) < 1e-6);
            assert.equal(scene.pick(sight), "traveller", id + " step " + step);
            const normal = new T.Vector3(0, 1, 0).applyQuaternion(
              cell.getWorldQuaternion(new T.Quaternion()),
            );
            faces.push(Math.abs(normal.z));
          }
          assert.ok(
            Math.min(...faces) < 0.32 && Math.max(...faces) > 0.75,
            "marked disc shows both face and edge",
          );
          assert.ok(enter(0.8, 0.5, "media").distanceTo(mid) < 1e-6);
          assert.equal(scene.pick(through), "traveller");
        }
        assert.equal(studyFor("vessels", "vessel-wall~oxygen-loop!exercise!muscle!held-370000", "run"), null);
      } finally {
        scene.dispose();
      }
    });
    await t.test(
      "The oxygen path excludes its own walls from the surrounding tree and uses the four pulse traces",
      async () => {
        const { oxygenCircuit } = await import("../../app/body/oxygenCircuit");
        const { oxygenPath, circuitBeat } = await import("../../app/body/circuitPath");
        const { transport } = await import("../../app/simulation/heart");
        const scene = oxygenCircuit(body),
          f = snapshot(createBody()),
          study = studyFor("vessels", "oxygen-loop~exercise", "run")!;
        const path = oxygenPath(graph),
          traced = new Set(Object.values(path.tracks).flatMap((p) => p.parts));
        const ids = new Set(graph.segments.map((s) => s.part));
        try {
          scene.connect!(graph);
          const context = scene.group.getObjectsByProperty("name", "branches") as T.Mesh<
            T.BufferGeometry,
            T.ShaderMaterial
          >[];
          assert.equal(context.length, 2);
          const index = scene.branches!;
          assert.ok(index.size > 900);
          assert.ok(!index.has("FJ2063"), "a sampled wall must not also be a side branch");
          const thigh = index.get("FJ2143")!,
            adrenal = index.get("FJ3480")!;
          assert.deepEqual(
            thigh.from.map((p) => p.id),
            ["FJ3567"],
          );
          assert.deepEqual(thigh.to, [], "a reverse contact is not proof of a reverse artery");
          assert.deepEqual(
            adrenal.to.map((p) => p.id),
            ["FJ3478"],
          );
          assert.equal(index.get("FJ2927")!.rich, true);
          assert.equal(index.get("FJ2927")!.vein, true);
          assert.ok(
            [...index.values()].every((p) =>
              p.touches.every((w) => index.get(w.id)!.touches.some((n) => n.id === p.id)),
            ),
          );
          scene.update(f, 0, 0, "", 1, 0.45, false, { ...study, pulse: a });
          const eye = new T.Vector3(-295.9, 1240.643, 1734.547);
          const ray = new T.Raycaster(eye, new T.Vector3(-43.254, 739.48, 38.32).sub(eye).normalize());
          assert.equal(scene.pick(ray), thigh.id);
          scene.update(f, 0, 0, thigh.id, 1, 0.45, false, { ...study, pulse: a });
          const selected = context.filter((m) => m.material.uniforms.chosen.value > 0);
          assert.equal(selected.length, 1);
          assert.equal(
            detailsFor(selected[0].geometry)[selected[0].material.uniforms.chosen.value - 1].id,
            thigh.id,
          );
          const patch = thigh.section!()!;
          assert.ok(patch && patch === thigh.section!());
          const band = selected[0].material.uniforms.segment.value;
          assert.deepEqual(band.toArray(), [...patch.center.toArray(), patch.half]);
          assert.ok(scene.follow!.distanceTo(path.point(0.45)) < 0.001);
          scene.update(f, 0, 0, thigh.id, 1, 0.45, false, { ...study, pulse: a, branchFrame: thigh.id });
          for (const key of ["muscle", "bones"] as const) {
            const context = scene.group.getObjectByName("nearby-" + key) as T.Mesh;
            assert.ok(context && context.geometry.index!.count > 0);
            assert.equal(context.geometry.attributes.position, body.get(key)!.geometry.attributes.position);
          }
          const local = scene.group.getObjectByName("nearby-bones");
          scene.update(f, 0, 0, "FJ3567", 1, 0.45, false, { ...study, pulse: a, branchFrame: thigh.id });
          assert.equal(scene.group.getObjectByName("nearby-bones"), local);
          scene.update(f, 0, 0, "FJ3567", 1, 0.45, false, { ...study, pulse: a });
          assert.equal(scene.group.getObjectByName("nearby-bones"), undefined);
          for (const id of ["vessels", "veins"] as const) {
            const source = body.get(id)!.geometry;
            const mesh = context.find((m) => m.geometry.attributes.position === source.attributes.position)!;
            const pieces = detailsFor(source).filter((p) => ids.has(p.id) && !traced.has(p.id));
            assert.ok(pieces.length > 80);
            assert.equal(
              mesh.geometry.index!.count,
              pieces.reduce((n, p) => n + p.count, 0),
            );
            let j = 0;
            for (const part of pieces) {
              assert.equal(mesh.geometry.index!.getX(j), source.index!.getX(part.start));
              j += part.count;
            }
          }
          for (const t of [0.24, 0.54, 0.9, 0.24]) {
            const phase = circuitBeat(a, t);
            scene.update(f, 0, 0, "", 1, t, false, { ...study, pulse: a });
            for (const [name, outlet] of [
              ["artery", "aortic"],
              ["vein", "toRight"],
              ["lung", "toLeft"],
              ["pulmonary", "pulmonary"],
            ] as const) {
              const mesh = scene.group.children.find(
                (o) =>
                  o.name === name &&
                  (o as T.Mesh<T.BufferGeometry, T.ShaderMaterial>).material.uniforms.nearHeart,
              ) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
              const clip = mesh.material.uniforms.nearHeart.value as T.Vector2;
              const measured = transport(a, outlet, phase);
              assert.equal(clip.x, measured.progress);
              assert.equal(clip.y > 0, measured.flux !== 0);
            }
            const alpha = context[0].material.uniforms.fade.value;
            scene.update(f, 0, 0, "artery", 1, t, false, { ...study, pulse: a });
            assert.ok(context[0].material.uniforms.fade.value < alpha * 0.25);
            assert.ok(scene.follow!.distanceTo(path.point(t)) < 0.001);
          }
        } finally {
          scene.dispose();
        }
      },
    );
    {
      const surface = body.get("heart")!.geometry;
      const at = (id: T.BufferGeometry) =>
        new T.Vector3().fromBufferAttribute(id.attributes.position, 0).toArray();
      const lv = body.structures.get("FJ2422")!;
      const before = [at(surface), at(lv)];
      for (const visit of [...viewsInHeart, ...fansInHeart]) {
        const id = { lv: "FJ2422", rv: "FJ2423", la: "FJ2425", ra: "FJ2424" }[visit.from];
        const cast = body.structures.get(id)!;
        const geometry = cast.clone().translate(-20, -1332, -22);
        const surface = new T.MeshBasicMaterial({ side: T.DoubleSide });
        const space = new T.Mesh(geometry, surface);
        for (const dir of [
          new T.Vector3(1, 0.16, -0.31),
          new T.Vector3(-0.81, 0.14, 0.67),
          new T.Vector3(0.2, 1, 0.37),
          new T.Vector3(0.39, -0.9, -0.07),
        ]) {
          const ray = new T.Raycaster(visit.center, dir.normalize());
          const hits = ray.intersectObject(space, false);
          assert.equal(hits.length % 2, 1, visit.zone + " starts inside its own chamber");
          assert.ok(hits[0].distance > 2 * visit.radius);
        }
        if (!visit.to) {
          // Positions share the chamber's shader deformation. Check the
          // undeformed centres against the actual atlas blood space.
          const cells = valveBlood({});
          const sample = cells.group.getObjectByName("Blood near the ventricular tip") as T.InstancedMesh;
          const matrix = new T.Matrix4(),
            ray = new T.Raycaster();
          ray.ray.direction.set(1, 0.267, -0.058).normalize();
          for (let j = 0; j < 16; j++) {
            cells.update(a, j / 16, visit.from, "", true);
            for (let i = 0; i < sample.count; i++) {
              sample.getMatrixAt(i, matrix);
              ray.ray.origin.setFromMatrixPosition(matrix);
              assert.equal(ray.intersectObject(space, false).length % 2, 1, visit.zone + " sample in blood");
            }
          }
          cells.dispose();
        }
        geometry.dispose();
        surface.dispose();
      }
      await prepareRidges();
      const model = sectionFromBody(surface, body.structures);
      assert.equal(model.blood.size, 4);
      assert.equal(model.valves.surfaces.length, 11);
      assert.equal(model.muscles.children.length, 7);
      model.update({ met: 1 }, a, 0.72, 0, false, true, "lv", 7, false, "mitral");
      model.dispose();
      assert.deepEqual([at(surface), at(lv)], before);
    }
    {
      const model = lungCircuit(body);
      model.connect!(graph);
      const frame = snapshot(createBody()),
        detail = studyFor("heart", "lung-loop~chambers", "run")!;
      const mesh = (id: string) =>
        model.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      const walls = model.group.children.filter((m) => m.userData.parts);
      const ids = walls.flatMap((m) => m.userData.parts);
      assert.equal(new Set(ids).size, 190);
      assert.equal(ids.length, 190);
      for (const id of ["FJ2934", "FJ2935", "FJ2937", "FJ2938"])
        assert.ok(mesh("leftUpper").userData.parts.includes(id));
      for (const id of ["FJ2896", "FJ2897", "FJ2898", "FJ2899", "FJ2900", "FJ2901"])
        assert.ok(mesh("leftA").userData.parts.includes(id));
      const samples = ["trunk", "rightUpper", "leftUpper", "rightLower", "leftLower"].map((id) => {
        const target = mesh(id === "trunk" ? "rv" : "la");
        target.material.side = T.DoubleSide;
        const { position, station } = mesh(id).geometry.attributes;
        const near = Array.from({ length: position.count }, (_, i) => i).filter(
          (i) => i % 9 === 0 && Math.abs(station.getX(i)) < 4.1,
        );
        return { position, near, target, id };
      });
      const point = new T.Vector3(),
        dir = new T.Vector3(0.3, 0.76, -0.24).normalize();
      const at = (phase: number, target = "") => {
        model.update(frame, 0, 0, target, 1, phase, false, { ...detail, pulse: a });
        model.group.updateMatrixWorld(true);
        for (const { position, near, target, id } of samples)
          assert.ok(
            near.some(
              (i) =>
                new T.Raycaster(point.fromBufferAttribute(position, i), dir).intersectObject(target, false)
                  .length %
                  2 ===
                1,
            ),
            id + " at " + phase,
          );
        return samples.map(({ position, near }) => point.fromBufferAttribute(position, near[0]).toArray());
      };
      const baseline = at(0.31);
      for (const phase of [0, 0.52, 0.78, 0.97]) assert.notDeepEqual(at(phase, "leftUpper"), baseline);
      assert.equal(mesh("leftUpper").material.uniforms.alpha.value, 1);
      assert.ok(mesh("rightUpper").material.uniforms.alpha.value < 0.12);
      const { namedVessels, pulmonaryBranch } = await import("../../app/body/pulmonaryBranches");
      const atlas = JSON.parse(readFileSync("public/models/atlas.json", "utf8")).parts as {
        id: string;
        name: string;
      }[];
      assert.equal(namedVessels.length, 61);
      assert.equal(new Set(namedVessels.map((b) => b.id)).size, 61);
      assert.equal(new Set(detail.sites.map((s) => s.name)).size, detail.sites.length);
      for (const wall of walls) {
        for (const id of wall.userData.parts as string[]) {
          const label = pulmonaryBranch(id)!;
          assert.equal(label.group, wall.name, id);
          assert.equal(label.name, atlas.find((p) => p.id === id)?.name, id);
          assert.ok(detail.sites.some((s) => s.id === label.id));
        }
      }
      at(0.31, "FJ2896");
      const trace = model.group.children.find((c) => c.userData.trace === "leftA") as T.Mesh<
        T.BufferGeometry,
        T.ShaderMaterial[]
      >;
      assert.ok(trace.visible);
      const selected = (id: string) => trace.material[trace.geometry.userData.atlasPieces.indexOf(id)];
      assert.equal(selected("FJ2896"), selected("FJ2897"));
      assert.ok(selected("FJ2924").visible, "connected left pulmonary artery");
      assert.ok(selected("FJ2896").uniforms.accent.value > selected("FJ2924").uniforms.accent.value);
      assert.equal(selected("FJ2881").visible, false);
      assert.deepEqual(at(0.31), baseline);
      assert.equal(trace.visible, false);
      // Two front-view rays through the same wall at opposite ends of a breath.
      // At the other extreme each sees a different vessel.
      const origin = new T.Vector3(0, 1294, 697.853);
      const pick = (x: number, y: number, z: number) =>
        model.pick(new T.Raycaster(origin, new T.Vector3(x, y, z).sub(origin).normalize()));
      const exhale = () => pick(80.004, 1323.886, -11.92),
        inhale = () => pick(82.256, 1316.811, -12.255);
      assert.equal(exhale(), "FJ2896");
      assert.notEqual(inhale(), "FJ2896");
      model.update(frame, 0, 1, "", 1, 0.31, false, { ...detail, pulse: a });
      model.group.updateMatrixWorld(true);
      assert.notEqual(exhale(), "FJ2896");
      assert.equal(inhale(), "FJ2896");
      const loop = "lung-loop~activity!FJ2441!wall~FJ2896~";
      const inspect = (side: string) => {
        const part = studyFor("heart", loop + side, "run")!;
        const cycle = breathAt(frame, 0.22);
        model.update(frame, 0, cycle.full, part.target, 1, 0.23, false, {
          ...part,
          pulse: a,
          airPair: { ...part.airPair!, cycle },
        });
        model.group.updateMatrixWorld(true);
      };
      inspect("pair");
      assert.equal(pick(70.29, 1325.48, -7.89), "FJ2441");
      assert.equal(pick(4.01, 1366.77, -9.48), "FJ2450");
      assert.equal(pick(-10.87, 1402.06, -13.51), "FJ2541");
      inspect("airway");
      assert.ok(selected("FJ2896").uniforms.alpha.value < 0.5);
      const neighbours = model.group.children.filter((m) => m.name === "bronchi");
      assert.deepEqual(
        neighbours.map((b) => b.userData.branch),
        ["FJ2441", "FJ2450", "FJ2541"],
      );
      at(0.31, "FJ2896");
      assert.ok(neighbours.every((b) => !b.visible));
      assert.equal(selected("FJ2896").uniforms.alpha.value, 1);

      model.dispose();
    }
    {
      const upper = headSupply(body);
      const cycleAtArch = a;
      const outside = brainInPlace(body);
      outside.connect(graph);
      const supplyAt = (id: string) =>
        outside.group.children.find((m) => m.userData.atlas === id) as T.Mesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >;
      await prepareTouch();
      const neck = cranialBase(body);
      upper.connect!(graph);
      const f = snapshot(createBody());
      const meshes = upper.group.children.filter((p) => p.userData.atlas) as T.Mesh<
        T.BufferGeometry,
        T.ShaderMaterial
      >[];
      const part = (key: string) => meshes.find((m) => m.userData.atlas === key)!;
      assert.ok(neck.group.getObjectByName("cord"));
      for (const [id, name, receiver] of neckInlets) {
        const wall = neck.group.getObjectByName("surface~" + name) as T.Mesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >;
        assert.ok(wall?.geometry);
        const g = part(id).geometry;
        assert.deepEqual(wall.geometry.getAttribute("position").array, g.getAttribute("position").array);
        const far = refine(body.structures.get(receiver)!, 1);
        far.computeBoundingBox();
        // Compare two complete contours above the rounded cap of the
        // receiving atlas artery. Its trim plane differs on each side.
        const y = far.boundingBox!.min.y + 1.8;
        const a = contour(g, "y", y)[0],
          b = contour(far, "y", y)[0];
        const middle = (loop: T.Vector2[]) => new T.Box2().setFromPoints(loop).getCenter(new T.Vector2());
        assert.ok(middle(a).distanceTo(middle(b)) < 0.34, id);
        const ratio = Math.sqrt(Math.abs(T.ShapeUtils.area(a) / T.ShapeUtils.area(b)));
        assert.ok(ratio > 0.65 && ratio < 1.17, id);
        const level = y - 8,
          point = middle(contour(g, "y", level)[0]);
        const ray = new T.Raycaster(new T.Vector3(point.x, level, point.y + 4), new T.Vector3(0, 0, -1));
        neck.update(200, wall.name + "~activity");
        assert.equal(neck.hit(ray), wall.name);
        outside.update(cycleAtArch, 0.22, f.brainDelivery, wall.name);
        assert.equal(outside.pick(ray), wall.name);
        const visible = supplyAt(id);
        assert.ok(visible.userData.supplied);
        assert.equal(visible.material.uniforms.alpha.value, 1);
        assert.equal(supplyAt("FJ3411").material.uniforms.alpha.value, 1);
        for (const [source] of neckInlets)
          if (source !== id) assert.ok(supplyAt(source).material.uniforms.alpha.value < 0.1);
        const start = visible.material.uniforms.course.value;
        outside.update(cycleAtArch, 0.73, f.brainDelivery, wall.name);
        assert.notEqual(visible.material.uniforms.course.value, start);

        assert.equal(wall.material.uniforms.neckOpacity.value, 1);
        neck.update(-94, "");
        assert.equal(neck.hit(ray), undefined);
        far.dispose();
      }
      neck.dispose();
      const walk = exercisePose(body, new T.Scene());
      for (const at of [0, 0.24, 0.51, 0.79]) {
        walk.show(true, at);
        outside.update(cycleAtArch, at, f.brainDelivery, "");
        outside.group.updateMatrixWorld(true);
        for (const [id] of neckInlets) {
          const rest = part(id).geometry.getAttribute("position");
          const posed = supplyAt(id);
          const p = posed.geometry.getAttribute("position");
          // Refinement inserts extra vertices after the cap centres.
          let base = 0,
            top = 0;
          for (let i = 1; i < rest.count; i++) {
            if (rest.getY(i) < rest.getY(base)) base = i;
            if (rest.getY(i) > rest.getY(top)) top = i;
          }
          for (const [index, landmark] of [
            [base, "heart"],
            [top, "brain"],
          ] as const) {
            const anchor = new T.Vector3()
              .fromBufferAttribute(rest, index)
              .applyMatrix4(body.get(landmark)!.matrix);
            const point = new T.Vector3().fromBufferAttribute(p, index).applyMatrix4(posed.matrixWorld);
            assert.ok(point.distanceTo(anchor) < 0.05, id + " at " + at + " near " + landmark);
          }
        }
      }
      walk.show(false, 0);
      walk.dispose();
      outside.dispose();
      const frame = (phase: number, name: string) => {
        const d = studyFor("heart", "head-supply~aorta!chambers~" + name, "run")!;
        assert.equal(d.target, name);
        upper.update(f, 0, 0, name, 1, phase, false, { ...d, pulse: a });
        return meshes.filter((m) => m.material.uniforms.alpha.value === 1).map((m) => m.userData.atlas);
      };
      const routes = [
        [
          "trunk",
          "FJ3417",
          "FJ3564",
          "RECON-ICA-R",
          "FJ1682",
          "FJ3579",
          "FJ2268",
          "FJ2271",
          "RECON-VA-R",
          "FJ1725",
        ],
        ["carotid", "FJ3483", "RECON-ICA-L", "FJ1682M", "FJ1659M"],
        ["arm", "FJ3479", "FJ2216", "FJ2219", "RECON-VA-L", "FJ1725M"],
      ];
      for (const [name, ...ids] of routes) {
        const active = frame(0.24, name);
        for (const [, ...branches] of routes)
          for (const id of branches) {
            assert.ok(part(id)?.userData.supplied, id);
            assert.equal(active.includes(id), ids.includes(id), name + " " + id);
          }
        const u = part(ids[0]).material.uniforms;
        const first = u.course.value;
        frame(0.59, name);
        assert.ok(u.course.value > first && u.speed.value > 0);
        frame(0.24, name);
        assert.equal(u.course.value, first);
      }
      const rear = frame(0.51, "rear");
      for (const side of ["L", "R"])
        assert.ok(rear.includes("RECON-VA-" + side) && !rear.includes("RECON-ICA-" + side));
      assert.ok(!rear.includes("FJ2219") && !rear.includes("FJ2271"));
      const brain = frame(0.26, "brain");
      assert.ok(brain.includes("FJ1682M") && brain.includes("FJ1682") && brain.includes("FJ1672"));
      assert.ok(!brain.includes("FJ2219") && !brain.includes("FJ2271"));
      upper.dispose();
    }
    {
      const veins = cavalReturn(body);
      veins.connect!(graph);
      const m = (key: string) =>
        veins.group.getObjectByName(key) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
      const tissue = studyFor("liver", "caval-return", "meal")!;
      const f = snapshot(createBody());
      assert.ok(veins.group.children.filter((o) => o.name === "hepatic" && o.userData.mapped).length >= 17);
      const inlet = m("cava").geometry.attributes.position,
        ra = m("ra");
      const xyz = new T.Vector3(),
        dir = new T.Vector3(-1, 0.4, 0.09).normalize();
      const order = Array.from({ length: inlet.count }, (_, i) => i)
        .sort((a, b) => inlet.getY(b) - inlet.getY(a))
        .slice(0, 18);
      ra.material.side = T.DoubleSide;
      const at = (phase: number, key = "") => {
        veins.update(f, 0, 0, key, 1, phase, false, { ...tissue, pulse: a });
        veins.group.updateMatrixWorld(true);
        // A point inside the right atrium intersects its wall an odd
        // number of times. Check the end of the lower vein through a beat.
        assert.ok(
          order.some(
            (i) =>
              new T.Raycaster(xyz.fromBufferAttribute(inlet, i), dir).intersectObject(ra).length % 2 === 1,
          ),
        );
        assert.ok(
          Math.abs(m("cava").material.uniforms.sweep.value - ra.material.uniforms.current.value.x) < 1e-6,
        );
        return order.map((i) => inlet.getY(i));
      };
      const filled = at(0.4);
      for (const phase of [0, 0.2, 0.6, 0.8, 0.975]) assert.notDeepEqual(at(phase, "cava"), filled);
      assert.ok(ra.material.uniforms.alpha.value < 1);
      assert.deepEqual(at(0.4), filled);
      assert.equal(ra.material.uniforms.alpha.value, 1);
      veins.dispose();
    }
    circuit.update(a, 0);
    const object = (name: string) =>
      circuit.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    const lv = object("lv"),
      artery = object("aortic"),
      vein = object("toLeft");
    const scale = lv.scale.x;
    circuit.update(a, 0.4, "toLeft");
    assert.ok(lv.scale.x < scale && lv.material.transparent && !vein.material.transparent);
    assert.equal(artery.material.uniforms.sweep.value, 1);
    for (const [vessel, chamber] of [
      ["aortic", "lv"],
      ["toLeft", "la"],
      ["pulmonary", "rv"],
      ["toRight", "ra"],
    ] as const) {
      circuit.update(a, 0.32, vessel);
      for (const side of ["lv", "rv", "la", "ra"]) {
        const alpha = object(side).material.uniforms.alpha.value;
        assert.ok(side === chamber ? alpha > 0.4 && alpha < 1 : alpha < 0.1);
      }
    }
    for (const key of ["toLeft", "pulmonary"]) {
      const pos = object(key).geometry.getAttribute("position"),
        d = object(key).geometry.getAttribute("station");
      assert.ok(pos.count > 25000);
      assert.equal(d.count, pos.count);
      assert.ok(d.array.every((v) => Number.isFinite(v) && (key === "toLeft" ? v <= 0 : v >= 0)));
    }
    // Trace across the pulmonary valve at its *moving* address. A static
    // centreline misses the outlet when the blood cast contracts and twists.
    {
      const rv = object("rv"),
        blood = object("pulmonary");
      const rest = new T.Matrix4()
        .makeTranslation(20, 1332, 22)
        .multiply(new T.Matrix4().compose(rv.position, rv.quaternion, new T.Vector3(1, 1, 1)))
        .invert();
      const origin = valveOrigin("pulmonary").add(new T.Vector3(20, 1332, 22)),
        normal = valveNormal("pulmonary"),
        u = new T.Vector3(0, 1, 0).cross(normal).normalize(),
        v = normal.clone().cross(u),
        axis = new T.Vector3(0, 0, 1);
      const posed = new T.Mesh(rv.geometry.clone(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
      const points = posed.geometry.getAttribute("position"),
        base = rv.geometry.getAttribute("position");
      const exercise = heartCycle({ heartRate: 138, strokeVolume: 90, map: 104, sympathetic: 0.54 });
      for (const [cycle, phase] of [
        [a, 0],
        [exercise, 0.2],
        [exercise, 0.52],
        [exercise, 0.79],
        [a, 0],
      ] as const) {
        circuit.update(cycle, phase);
        const turn = (q: T.Vector3) =>
          q.applyAxisAngle(axis, rv.material.uniforms.turn.value * q.z).applyMatrix4(rv.matrixWorld);
        const q = new T.Vector3();
        for (let i = 0; i < points.count; i++) {
          turn(q.fromBufferAttribute(base, i));
          points.setXYZ(i, q.x, q.y, q.z);
        }
        posed.geometry.computeBoundingSphere();
        for (const [x, y] of [
          [0, 0],
          [6, 0],
          [-6, 0],
          [0, 6],
          [0, -6],
        ]) {
          const p = origin.clone().addScaledVector(u, x).addScaledVector(v, y);
          const at = turn(p.clone().applyMatrix4(rest));
          const direction = turn(p.add(normal).applyMatrix4(rest)).sub(at).normalize();
          const ray = new T.Raycaster(at.addScaledVector(direction, -18), direction, 0, 30);
          const end = ray.intersectObject(posed, false).at(-1)?.distance;
          const start = ray.intersectObject(blood, false)[0]?.distance;
          assert.ok(
            start && end && start < end && end - start < 8,
            "Pulmonary outlet at " + phase + " / " + x + "," + y,
          );
        }
      }
      posed.geometry.dispose();
      posed.material.dispose();
    }
    circuit.dispose();
    for (const id of deliveryIds) assert.ok(body.structures.has(id), id);
    const route = legBlood(body.structures, graph);
    const sample = snapshot(createBody());
    route.update(sample, 0.25, 0.8, "drain");
    const femoral = route.group.getObjectByName("feed") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    const returnVein = route.group.getObjectByName("drain") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    assert.ok(femoral.material.transparent && !returnVein.material.transparent);
    assert.ok(returnVein.geometry.getAttribute("station").array.every((x) => x <= 0));
    assert.ok(femoral.geometry.getAttribute("station").array.every((x) => x > 0));
    const sweep = femoral.material.uniforms.sweep.value;
    route.update(sample, 0, 0.8, "feed");
    assert.ok(!femoral.material.transparent && returnVein.material.transparent);
    assert.equal(sweep, femoral.material.uniforms.sweep.value);
    route.dispose();
  }
  const leg = legScene(body),
    movement = kneeStudy(true, false, "FJ1433", "patella");
  const mesh = (id: string) => leg.group.getObjectByName(id) as T.Mesh;
  function surface(id: string, step: number) {
    const obj = mesh(id),
      positions = obj.geometry.getAttribute("position");
    const pts: T.Vector3[] = [];
    for (let j = 0; j < positions.count; j += step) {
      const pt = new T.Vector3().fromBufferAttribute(positions, j).applyMatrix4(obj.matrixWorld);
      if (pt.length() < 80) pts.push(pt);
    }
    return pts;
  }
  await t.test(
    "The cut reveals actual knee profiles and a pick reaches the cut face as the shin turns",
    () => {
      const cutFaces: T.Mesh[] = [];
      leg.group.traverse((o) => {
        if (o instanceof T.Mesh && o.userData.kneeFace) cutFaces.push(o);
      });
      const faces = (name: string) => cutFaces.filter((o) => o.visible && o.name === name);
      const open = (angle: number, amount: number) => {
        movement.knee = kneeAt(angle);
        leg.update(rest, 0, 0, "", amount, 0, false, movement);
        leg.group.updateMatrixWorld(true);
        for (const o of cutFaces) {
          if (!o.visible) continue;
          o.geometry.computeBoundingBox();
          const { min, max } = o.geometry.boundingBox!.clone().applyMatrix4(o.matrixWorld);
          assert.ok(Math.abs(min.z - kneePlane(amount)) < 0.13 && Math.abs(max.z - min.z) < 0.0001, o.name);
        }
      };
      open(54, 0);
      assert.ok(!cutFaces.some((o) => o.visible));
      open(54, 0.43);
      for (const name of ["femur", "tibia", "patella", "meniscus", "cartilage"])
        assert.ok(faces(name).length, name);
      const shin = faces("tibia")[0];
      const before = shin.matrixWorld.clone(),
        geometry = shin.geometry;
      const ray = new T.Raycaster(new T.Vector3(-18, 8, 186), new T.Vector3(0, 0, -1));
      assert.equal(leg.pick(ray), "femur");
      assert.equal(ray.intersectObject(faces("femur")[0], false)[0].object.name, "femur");
      for (const hit of ray.intersectObject(mesh("femur"), false))
        assert.ok(hit.point.z <= kneePlane(0.43) + 0.001);
      open(9, 0.43);
      assert.equal(shin.geometry, geometry);
      assert.notDeepEqual(shin.matrixWorld, before);
      open(54, 0.43);
      assert.deepEqual(shin.matrixWorld, before);
      open(54, 0.67);
      for (const name of ["acl", "pcl"]) assert.ok(faces(name).length);
      open(54, 1);
      assert.ok(faces("meniscus").length);
      assert.equal(faces("patella").length, 0);
      open(0, 0);
      assert.ok(!cutFaces.some((o) => o.visible));
      assert.ok(ray.intersectObject(mesh("femur"), false).some((hit) => hit.point.z > kneePlane(0.43)));
    },
  );
  await t.test(
    "Opening at the fat pads exposes all three and the lower one deforms under the turning patella",
    () => {
      const lower = mesh("hoffa").geometry.getAttribute("position");
      const shapes = [];
      for (const [a, x, y] of [
        [13, 24, 27],
        [65, 20.7, -4.9],
        [82, 17.9, -13.4],
      ]) {
        movement.knee = kneeAt(a);
        leg.update(rest, 0, 0, "", 0.64, 0, false, movement);
        leg.group.updateMatrixWorld(true);
        const faces = leg.group.getObjectsByProperty("visible", true).filter((o) => o.userData.kneeFace);
        for (const name of ["hoffa", "quad-pad", "prefemoral"])
          assert.ok(
            faces.some((o) => o.name === name),
            name,
          );
        const ray = new T.Raycaster(new T.Vector3(x, y, 180), new T.Vector3(0, 0, -1));
        assert.equal(leg.pick(ray), "hoffa");
        shapes.push(Array.from(lower.array));
      }
      assert.notDeepEqual(shapes[0], shapes[1]);
      assert.notDeepEqual(shapes[1], shapes[2]);
    },
  );
  await t.test("The two menisci move on their supporting cartilage with their roots fixed", () => {
    // Measure displacement from full extension, independent of the
    // angle left by the preceding cut or soft-tissue inspection.
    movement.knee = kneeAt(0);
    leg.update(rest, 0, 0, "", 0, 0, false, movement);
    leg.group.updateMatrixWorld(true);
    const pads = leg.group
      .getObjectsByProperty("name", "meniscus")
      .filter((o) => o.userData.compartment) as T.Mesh[];
    assert.equal(pads.length, 2);
    const cartilage = leg.group.getObjectsByProperty("name", "cartilage");
    const tibia = cartilage.find((o) => o.parent === mesh("tibia").parent)!;
    const thigh = cartilage.find((o) => o.parent === leg.group)!;
    const ray = new T.Raycaster(),
      axis = new T.Vector3(),
      start = new T.Vector3();
    const tracks = pads.map((o) => ({ o, p: o.geometry.getAttribute("position") }));
    const origins = tracks.map(({ p }) => [p.getY(0), p.getY((p.count - 33) / 2), p.getY(p.count - 1)]);
    for (const bend of [0, 30, 55, 82, 0]) {
      movement.knee = kneeAt(bend);
      leg.update(rest, 0, 0, "", 0, 0, false, movement);
      leg.group.updateMatrixWorld(true);
      tracks.forEach(({ o, p }, i) => {
        const [back, mid, front] = origins[i];
        assert.equal(p.getY(0), back);
        assert.equal(p.getY(p.count - 1), front);
        assert.ok(
          Math.abs(
            mid -
              p.getY((p.count - 33) / 2) -
              padTravel(o.userData.compartment === "lateral", movement.knee!.extension),
          ) < 0.001,
        );
        o.geometry.computeBoundingBox();
        assert.ok(o.geometry.boundingBox!.max.x < 39);
        axis.set(1, 0, 0).transformDirection(o.matrixWorld);
        // Sample the upper and lower surfaces halfway across each wedge.
        for (let row = 2; row < 91; row += 3) {
          const a = new T.Vector3().fromBufferAttribute(p, row * 33 + 8),
            b = new T.Vector3().fromBufferAttribute(p, row * 33 + 24);
          ray.set(start.set(-20, b.y, b.z).applyMatrix4(o.matrixWorld), axis);
          const lower = ray.intersectObject(tibia, false)[0],
            upper = ray.intersectObject(thigh, false)[0];
          assert.ok(lower && Math.abs(lower.distance - 20 - b.x) < 0.35);
          assert.ok(a.x < b.x && (!upper || a.x + 20 > upper.distance - 0.05));
        }
      });
    }
  });
  // Sample the actual bone surfaces in the seated frame. Catch a patella
  // that floats out of the groove or intersects the tibia at deep bends.
  for (const degrees of [0, 15, 30, 45, 60, 75, 82]) {
    movement.knee = kneeAt(degrees, true);
    leg.update(rest, 0, 0, "", 1, 0, false, movement);
    leg.group.updateMatrixWorld(true);
    const kneecap = surface("patella", 11);
    for (const id of ["femur", "tibia"]) {
      const other = surface(id, 1);
      let gap = Infinity;
      for (const point of kneecap) for (const p of other) gap = Math.min(gap, p.distanceTo(point));
      assert.ok(
        gap > 0.9 && gap < (id === "femur" ? 7.7 : 9.8),
        id + " separation " + gap + " mm at " + degrees,
      );
    }
    assert.ok(mesh("cuff").visible);
  }
  movement.knee = kneeAt(20);
  leg.update(rest, 0, 0, "", 1, 0, false, movement);
  assert.ok(!mesh("cuff").visible);
  // In the seated view the long head spans hip and knee, and
  // gastrocnemius still reaches the Achilles tendon. Sample vertices after
  // the same group transformations that the viewer uses.
  const extended = kneeStudy(false, false, "FJ1395", "long-head");
  for (const bend of [0, 45, 82]) {
    extended.knee = kneeAt(bend);
    leg.update(rest, 0, 0, "long-head", 1, 0, false, extended);
    leg.group.updateMatrixWorld(true);
    function surfaceVertices(id: string, stride: number) {
      const m = mesh(id),
        p = m.geometry.getAttribute("position"),
        vertices: T.Vector3[] = [];
      for (let i = 0; i < p.count; i += stride)
        vertices.push(new T.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
      return vertices;
    }
    for (const [from, to] of [
      ["long-head", "hip"],
      ["long-head", "fibula"],
      ["outer-calf", "femur"],
      ["outer-calf", "achilles"],
      ["soleus", "achilles"],
    ]) {
      const end = surfaceVertices(to, 7);
      assert.ok(
        surfaceVertices(from, 21).some((a) => end.some((b) => a.distanceToSquared(b) < 36)),
        from + " to " + to + " at " + bend,
      );
    }
    assert.equal((mesh("long-head").material as T.Material).opacity, 1);
    assert.ok((mesh("maximus").material as T.Material).opacity < 0.25);
  }
  assert.equal(mesh("outer-calf").visible, true);
  leg.dispose();
  {
    const arm = elbowScene(body);
    for (const left of [false, true]) {
      const info = elbowStudy(left ? "FJ1478M" : "FJ1478", "", false, false);
      const mesh = (id: string) => arm.group.getObjectByName(id) as T.Mesh;
      for (const bend of [14, 50, 87, 116]) {
        info.elbow!.bend = bend;
        arm.update(rest, 0, 0, "biceps", 0.7, 0, false, info);
        arm.group.updateMatrixWorld(true);
        // Include every hand bone. A stray source can leave the visible frame.
        const bounds = new T.Box3().setFromObject(arm.group, true);
        assert.ok(bounds.min.y > -430 && bounds.max.y < 350 && bounds.min.z > -184);
        const reach = left ? -bounds.min.x : bounds.max.x;
        assert.ok(bend === 14 ? reach < 185 : reach > 285 && reach < 451);
        for (const { id } of upperLimb) assert.ok(mesh(id), id);
        const pts = (id: string, step: number) => {
          const obj = mesh(id),
            attr = obj.geometry.getAttribute("position"),
            out: T.Vector3[] = [];
          for (let i = 0; i < attr.count; i += step) {
            const p = new T.Vector3().fromBufferAttribute(attr, i).applyMatrix4(obj.matrixWorld);
            if (p.length() < 90) out.push(p);
          }
          return out;
        };
        // The two heads join and the distal attachments stay near the moving bones.
        for (const [from, to, max] of [
          ["biceps", "radius", 3],
          ["short-biceps", "biceps", 2],
          ["triceps", "ulna", 3],
          ["brachialis", "ulna", 2],
          ["inner-triceps", "humerus", 2],
          ["radius", "humerus", 7],
          ["ulna", "humerus", 4],
        ] as const) {
          const dest = pts(to, 2);
          assert.ok(
            pts(from, 7).some((p) => dest.some((q) => p.distanceToSquared(q) < max * max)),
            from + " to " + to + " at " + bend,
          );
        }
        const shade = mesh("biceps").geometry.getAttribute("color");
        assert.equal(shade.itemSize, 4);
        for (let i = 0; i < shade.count; i++) assert.equal(shade.getW(i), 1);
        arm.update(rest, 0, 0, "short-biceps", 0.9, 0, false, info);
        const weight = Array.from({ length: shade.count }, (_, i) => shade.getW(i));
        assert.ok(weight.some((x) => x > 0.98) && weight.some((x) => x < 0.1));
        assert.equal((mesh("biceps").material as T.Material).opacity, 1);
        assert.ok((mesh("triceps").material as T.Material).opacity < 0.12);
      }
    }
    arm.dispose();
    {
      const joint = elbowScene(body);
      for (const left of [true, false]) {
        const armView = address("elbow", "FJ1478" + (left ? "M" : "") + "~body", "biceps");
        const m = turnStudy(armView, "thumb", false);
        const centers = (id: string) => {
          const obj = joint.group.getObjectByName(id) as T.Mesh;
          const g = obj.geometry,
            attr = g.getAttribute("position");
          let centroid = new T.Vector3();
          for (let i = 0; i < attr.count; i++)
            centroid.add(new T.Vector3().fromBufferAttribute(attr, i).applyMatrix4(obj.matrixWorld));
          return centroid.multiplyScalar(1 / attr.count);
        };
        let fixed: T.Vector3 | undefined,
          near: T.Vector3 | undefined,
          far: T.Vector3 | undefined,
          held: T.Vector3 | undefined;
        for (const deg of [0, 74, 148]) {
          m.elbow!.turn = deg;
          joint.update(rest, 0, 0, "thumb", 0.93, 0, false, m);
          joint.group.updateMatrixWorld(true);
          const u = centers("ulna"),
            r = centers("radius"),
            a = centers("thumb");
          const wrist = centers("wrist");
          if (!fixed) {
            fixed = u;
            near = r;
            far = a;
            held = wrist;
            continue;
          }
          assert.ok(fixed.distanceTo(u) < 0.001);
          assert.ok(a.distanceTo(far!) > 49);
          assert.ok(r.distanceTo(near!) > 9);
          assert.ok(Math.abs(a.distanceTo(wrist) - far!.distanceTo(held!)) < 0.001);
          assert.ok(Math.abs(a.distanceTo(r) - far!.distanceTo(near!)) < 0.001);
        }
      }
      joint.dispose();
    }
  }
  paint(body, null, rest, rest, 0, 0, -1, "meal", true);
  assert.equal(portal.material.uniforms.transfer.value.y, 0);
  const loaded = { ...rest, taggedPortal: 50, absorption: 0.3, mealLiver: 1.5, release: 2.1 };
  paint(body, null, loaded, rest, 0, 0, -1, "meal", true);
  for (const key of ["mesenteric", "portal", "liver", "pancreas"] as const) {
    assert.ok(body.get(key)!.visible, key);
    assert.ok(body.get(key)!.material.uniforms.transfer.value.y > 0, key);
  }
  const stimulated = {
    ...loaded,
    portalInsulin: 9.1,
    venousInsulin: 3.1,
    insulin: 2.9,
    action: 2.5,
    mealMuscle: 3.4,
  };
  paint(
    body,
    null,
    stimulated,
    rest,
    0,
    0,
    -1,
    "meal",
    false,
    "Activity",
    75,
    null,
    null,
    0,
    false,
    null,
    true,
  );
  // Every transfer dispatched by the model must have a compatible shader.
  for (const [key, mesh] of body) {
    for (const mode of ["meal", "insulin", "drink"] as const) {
      const v = new T.Vector4();
      abdominalSignal(v, key, mode === "drink" ? "drink" : "meal", stimulated, mode === "insulin");
      const defines = mesh.material.defines;
      const roles: Record<number, string> = {
        1: "ABDOMINAL",
        2: "BOWEL",
        3: "ABDOMINAL",
        4: "ABDOMINAL",
        5: "CARRIER",
        6: "MUSCLE",
        7: "CARRIER",
        8: "ABDOMINAL",
        9: "CARRIER",
        10: "CARRIER",
        11: "CARRIER",
        12: "MUSCLE",
      };
      if (v.x) assert.equal(defines[roles[v.x]], 1, key + " " + mode);
    }
  }
  assert.equal(body.get("pituitary")!.material.defines.PITUITARY, 1);
  assert.equal(body.get("renalA")!.material.defines.CARRIER, 1);
  const effect = (key: "vessels" | "veins" | "portal" | "muscle") =>
    body.get(key)!.material.uniforms.transfer.value;
  assert.ok(body.get("vessels")!.visible && body.get("muscle")!.visible);
  // Insulin rides the oriented venous wall checked above. The separate
  // portal overlay belongs to digestion and must not occlude that wall.
  assert.equal(body.get("portal")!.visible, false);
  assert.equal(body.get("veins")!.visible, true);
  assert.equal(effect("vessels").y, stimulated.insulin / 4.7);
  assert.equal(effect("veins").y, stimulated.venousInsulin / 4.7);
  assert.equal(effect("muscle").y, stimulated.mealMuscle / 14);
  assert.equal(effect("muscle").z, (stimulated.action - 1) / 2.65);
  assert.equal(body.get("skin")!.material.uniforms.showPortrait.value, true);
  assert.equal(body.get("face")!.material.uniforms.showPortrait.value, true);
  assert.equal(body.get("muscle")!.material.uniforms.workload.value, 0);
  assert.ok(body.get("ureters")!.material.uniforms.shell.value < 0.25);
  // Selecting muscle must not turn the purple response into
  // the gold storage signal or swap in the generic meal texture.
  for (const stage of ["action", "mealMuscle"] as const) {
    const show = (preview: "muscle" | null, f = stimulated) => {
      paint(
        body,
        null,
        f,
        rest,
        0,
        0,
        -1,
        "meal",
        false,
        "Activity",
        75,
        null,
        null,
        0,
        false,
        preview,
        true,
        undefined,
        undefined,
        false,
        false,
        false,
        0,
        undefined,
        undefined,
        undefined,
        undefined,
        false,
        0,
        "activity",
        stage,
      );
      return effect("muscle").clone();
    };
    const before = show(null),
      selected = show("muscle");
    assert.deepEqual(selected.toArray(), before.toArray());
    assert.equal(selected.x, 12);
    assert.equal(selected.w, stage === "action" ? 4 : 5);
    assert.equal(body.get("muscle")!.material.depthWrite, true);
    assert.ok(body.get("muscle")!.material.uniforms.context.value > 0);
    assert.ok(body.get("skin")!.material.uniforms.quietPortrait.value);
    const less = show("muscle", { ...stimulated, action: 1.3 });
    assert.ok(less.z < selected.z);
    assert.equal(less.y, selected.y);
    const empty = show("muscle", { ...stimulated, mealMuscle: 0 });
    assert.equal(empty.y, 0);
    assert.equal(empty.z, selected.z);
  }
  const activeLeg = body.get("muscle")!.material;
  const activeArtery = body.get("vessels")!.material;
  paint(body, null, { ...rest, muscleFlow: 7.68 }, rest, 0, 0, -1, "run", false);
  assert.equal(activeLeg.uniforms.workload.value, 7.68);
  const frameBones = body.get("bones")!;
  assert.ok(frameBones.visible && frameBones.material.depthTest && frameBones.material.depthWrite);
  assert.equal(frameBones.material.blending, T.NormalBlending);
  assert.ok(frameBones.renderOrder < body.get("muscle")!.renderOrder);
  assert.equal(frameBones.material.uniforms.shell.value, 1);
  const supportMask = frameBones.geometry.getAttribute("limbBone");
  const supporting = detailsFor(frameBones.geometry).filter((part) => {
    const index = frameBones.geometry.index!;
    const visible = supportMask.getX(index.getX(part.start));
    for (let i = part.start + 1; i < part.start + part.count; i++)
      if (supportMask.getX(index.getX(i)) !== visible) assert.fail("Cut across " + part.name);
    return visible;
  });
  assert.ok(supporting.every((d) => !/ligament|membrane|tendon|tract|rib|tooth/i.test(d.name)));
  for (const structure of ["ulna", "patella", "calcaneus", "distal phalanx of left thumb", "left big toe"])
    assert.ok(
      supporting.some((d) => d.name.toLowerCase().includes(structure)),
      structure,
    );
  assert.equal(activeLeg.depthWrite, true);
  assert.equal(body.get("lungs")!.material.depthWrite, true);
  assert.equal(body.get("heart")!.material.depthWrite, true);
  const exerciseSkin = body.get("skin")!.material;
  assert.ok(exerciseSkin.depthTest && exerciseSkin.depthWrite);
  // Hold motion and muscle flow fixed. The two skin cues must be
  // independently driven by the frame, including at a shared pose.
  const faceAt = (ratio: number, sweat: number) => {
    paint(
      body,
      null,
      { ...rest, muscleFlow: 7.68, skinFlow: rest.skinFlow * ratio, sweat },
      rest,
      0,
      0,
      -1,
      "run",
      false,
    );
    assert.ok(exerciseSkin.uniforms.showPortrait.value);
    return (exerciseSkin.uniforms.skinHeat.value as T.Vector3).clone();
  };
  const dry = faceAt(1, 0.3);
  const wet = faceAt(1, 7.5);
  const warm = faceAt(1.16, 7.5);
  assert.equal(dry.x, 0);
  assert.equal(dry.x, wet.x);
  assert.ok(wet.z > dry.z);
  assert.ok(warm.x > wet.x);
  assert.equal(warm.z, wet.z);
  assert.deepEqual(faceAt(1, 0.3), dry);
  const firstSkin = body.skinDepth!;
  assert.ok(firstSkin.visible && firstSkin.material.depthWrite && !firstSkin.material.colorWrite);
  assert.equal(firstSkin.geometry, body.get("skin")!.geometry);
  assert.equal(firstSkin.material.uniforms, exerciseSkin.uniforms);
  assert.equal(firstSkin.material.defines, exerciseSkin.defines);
  assert.ok(firstSkin.renderOrder > body.get("veins")!.renderOrder);
  assert.ok(firstSkin.renderOrder < body.get("skin")!.renderOrder);
  assert.ok(
    body.get("face")!.material.depthWrite && body.get("face")!.material.depthTest,
    "The lids occlude the eyes",
  );
  assert.ok(body.get("skin")!.renderOrder > body.get("veins")!.renderOrder);
  assert.equal(activeArtery.depthTest, true, "Ordinary exercise vessels respect the nearer limb");
  for (const preview of ["muscle", "heart"] as const) {
    paint(
      body,
      null,
      { ...rest, muscleFlow: 7.68 },
      rest,
      0,
      0,
      -1,
      "run",
      false,
      "Activity",
      75,
      null,
      null,
      0,
      false,
      preview,
    );
    assert.equal(frameBones.material.depthWrite, false, "A faded limb cannot hide the selected part");
  }
  paint(body, null, { ...rest, muscleFlow: 0 }, rest, 0, 0, -1, "run", false);
  assert.equal(
    frameBones.material.uniforms.shell.value,
    -1,
    "Without a flow layer keep the ordinary translucent skeleton",
  );
  paint(body, null, { ...rest, muscleFlow: 0.96 }, stimulated, 0, 0, -1, "run", false);
  assert.equal(
    activeLeg.uniforms.workload.value,
    0.96,
    "Keep the same flow scale when the reference changes",
  );
  paint(body, null, { ...rest, urine: 4 }, rest, 0, 0, -1, "drink", true);
  assert.equal(portal.visible, false);
  assert.equal(activeArtery.depthTest, true);
  assert.equal(activeLeg.uniforms.workload.value, 0);
  assert.equal(body.get("skin")!.material.depthTest, true);
  assert.equal(exerciseSkin.depthWrite, false);
  assert.equal(firstSkin.visible, false);
  assert.ok(body.get("ureters")!.material.uniforms.transfer.value.y > 0);
  const outerFace = body.get("face")!;
  function expectHead(visible: boolean, quiet = false) {
    for (const material of [outerFace.material, exerciseSkin]) {
      assert.equal(material.uniforms.showPortrait.value, visible);
      assert.equal(material.uniforms.quietPortrait.value, quiet);
      if (visible) assert.ok(material.depthWrite);
    }
    if (visible) assert.ok(outerFace.visible && body.get("skin")!.visible);
  }
  for (const id of ["drink", "meal"] as const) {
    paint(body, null, loaded, rest, 0, 0, -1, id, false);
    expectHead(true);
    paint(body, null, loaded, rest, 0, 0, -1, id, true);
    expectHead(false);
  }
  for (const organ of ["lungs", "heart", "liver", "brain", "face", "skin", "pituitary"] as const) {
    paint(body, null, loaded, rest, 0, 0, -1, "run", false, "Activity", 75, null, null, 0, false, organ);
    const belowNeck = ["lungs", "heart", "liver"].includes(organ);
    expectHead(belowNeck, belowNeck);
    assert.ok(body.get(organ)!.visible);
  }
  for (const id of ["run", "drink", "heat"] as const) {
    const water = id !== "run";
    const corners = water ? (["pituitary", "kidneys"] as const) : (["lungs", "muscle"] as const);
    for (const region of [null, ...corners]) {
      paint(
        body,
        null,
        loaded,
        rest,
        0,
        0,
        -1,
        id,
        false,
        "Activity",
        75,
        null,
        null,
        0,
        false,
        region,
        false,
        undefined,
        undefined,
        false,
        water,
        !water,
      );
      expectHead(true, !!region);
      assert.equal(exerciseSkin.uniforms.showPituitary.value, water);
      for (const k of corners) assert.ok(body.get(k)!.visible);
    }
  }
  paint(body, null, loaded, rest, 0, 0, -1, "heat", false);
  expectHead(false);
  assert.equal(exerciseSkin.uniforms.showPituitary.value, false);
  paint(body, "liver", loaded, rest, 0, 0, -1, "meal", false, "Surface");
  assert.equal(body.get("liver")!.material.uniforms.transfer.value.y, 0);
  assert.equal(portal.visible, true, "the portal trunk stays visible below the liver");
  const gastric = body.get("stomach")!.material.uniforms;
  const map = gastric.gastricMap.value;
  assert.ok(map instanceof T.Data3DTexture);
  const { width: w, height: h, depth: d, data } = map.image;
  const { origin, pitch } = stomachGrid;
  const at = (x: number, y: number, z: number) =>
    data[
      Math.floor((x - origin[0]) / pitch) +
        w * (Math.floor((y - origin[1]) / pitch) + h * Math.floor((z - origin[2]) / pitch))
    ];
  assert.equal(at(58, 1184, 38), 255);
  assert.ok(at(-8, 1143, 64) > 244);
  assert.equal(at(-8, 1184, 38), 0);
  assert.equal(at(99, 1122, 38), 0);
  // A missing intersection leaves a solid column at the back of the
  // volume. Check both ends of every ray through this closed atlas.
  for (let i = 0; i < w * h; i++) {
    assert.ok(data[i] < 16);
    assert.ok(data[w * h * (d - 1) + i] < 16);
  }
  const plate = { ...rest, time: 0, stomach: 75, stomachProtein: 24, stomachFat: 18, mixing: 0 };
  paint(body, null, plate, rest, 0, 0, -1, "meal", true);
  assert.equal(gastric.mealView.value.x, 1);
  assert.equal(gastric.mealView.value.z, 1);
  const high = gastric.stomachWave.value.w;
  const seats: T.Vector4[] = gastric.mouthful.value;
  assert.equal(seats.length, mouthfuls);
  {
    const display = (phase: number) => {
      paint(
        body,
        null,
        plate,
        rest,
        0,
        0,
        -1,
        "meal",
        true,
        "Activity",
        100,
        null,
        null,
        squeezeSeconds * phase,
      );
      const drive = gastric.mealCurrent.value;
      assert.ok(Math.abs(drive.w - Math.PI * 2 * phase) < 1e-6);
      return { x: seats[0].x, jet: drive.y, drive: drive.x };
    };
    const before = display(0),
      open = display(0.68),
      closing = display(0.9);
    assert.ok(open.x < before.x - 12 && closing.x > open.x + 5);
    assert.ok(open.drive > 0 && open.jet === 0);
    assert.ok(closing.drive + closing.jet < 0);
    assert.deepEqual(display(0), before);
    const fitted = seats.map((s) => s.clone());
    for (let i = 1; i <= 20; i++)
      for (let j = 0; j <= 20; j++) {
        mealSeats(fitted, { ...gastricState(plate), fill: i / 20, broken: 1 - i / 20 }, j / 20);
        for (const b of fitted) if (b.w >= 0.52) assert.ok(at(b.x, b.y, b.z) > 244);
      }
  }
  const stomachWall = body.get("stomach")!.material;
  const liverWall = body.get("liver")!.material;
  assert.ok(stomachWall.stencilWrite && stomachWall.stencilZPass === T.ReplaceStencilOp);
  assert.ok(liverWall.stencilWrite && liverWall.stencilFunc === T.NotEqualStencilFunc);
  paint(body, null, plate, rest, 0, 0, -1, "meal", false);
  assert.ok(!stomachWall.stencilWrite && !liverWall.stencilWrite, "The window is local to digestion");
  paint(body, null, plate, rest, 0, 0, -1, "meal", true);
  const sharedGut = body.get("gut")!.material.uniforms;
  assert.equal(gastric.mealCut.value, 1);
  assert.equal(sharedGut.bowelCut.value, 1);
  assert.equal(sharedGut.showKidneys.value, false);
  paint(body, null, plate, rest, 0, 0, -1, "meal", true, "Activity", 46);
  assert.equal(gastric.mealCut.value, 0.46);
  assert.equal(sharedGut.bowelCut.value, 0.46);
  for (const kind of ["meal", "drink"] as const) {
    const frame = kind === "drink" ? { ...rest, water: 400, intestinalWater: 80 } : plate;
    paint(
      body,
      null,
      frame,
      rest,
      0,
      0,
      -1,
      kind,
      true,
      "Activity",
      82,
      null,
      null,
      0,
      false,
      "stomach",
      false,
      undefined,
      undefined,
      false,
      false,
      false,
      0,
      "body",
    );
    assert.equal(sharedGut.atOutlet.value, true);
    assert.equal(sharedGut.bowelCut.value, 0.82);
    assert.ok(sharedGut.context.value < 0 && sharedGut.nearby.value > 0);
    assert.equal(sharedGut.showKidneys.value, false);
    assert.equal(sharedGut.transfer.value.x, 2);
    assert.equal(sharedGut.transfer.value.w, Number(kind === "drink"));
  }
  paint(
    body,
    null,
    { ...plate, time: 7200, stomach: 6, mixing: 1 },
    rest,
    0,
    0,
    -1,
    "meal",
    true,
    "Activity",
    38,
    null,
    null,
    0,
    false,
    "stomach",
  );
  assert.equal(gastric.mealCut.value, 0.38);
  assert.equal(sharedGut.atOutlet.value, false);
  assert.equal(sharedGut.bowelCut.value, -1);
  assert.ok(gastric.stomachWave.value.w < high);
  assert.equal(gastric.mealView.value.y, 1);
  paint(body, null, { ...rest, water: 600 }, rest, 0, 0, -1, "drink", true);
  assert.equal(gastric.mealCut.value, 1);
  assert.equal(sharedGut.bowelCut.value, 1);
  assert.equal(sharedGut.showKidneys.value, true);
  assert.equal(body.get("gut")!.material.depthWrite, false);
  assert.equal(gastric.transfer.value.w, 1);
  assert.equal(gastric.mealView.value.z, 0);
  assert.ok(seats.every((b) => b.w === 0));
  paint(
    body,
    null,
    { ...rest, water: 0, stomach: 0, stomachProtein: 0, stomachFat: 0 },
    rest,
    0,
    0,
    -1,
    "drink",
    true,
  );
  assert.equal(gastric.mealView.value.x, 0);
  assert.ok(seats.every((b) => b.w === 0));
  {
    const u = body.get("gut")!.material.uniforms;
    paint(body, null, plate, rest, 0, 0, -1, "meal", true, "Activity", 52, null, null, 0, false, "gut");
    assert.equal(u.bowelCut.value, 0.52);
    assert.equal(u.pocket.value.w, 0);
    const map = u.bowelMap.value;
    assert.ok(map instanceof T.Data3DTexture);
    const { data, width: w, height: h, depth: d } = map.image;
    const slice = w * h;
    let inner = 0;
    const adjacent = [4, 4 * w, 4 * slice];
    for (let j = 0; j < data.length; j += 4) {
      // The cut stops at red < .772. In a continuous pocket, one
      // grid step must never skip a quarter of the contraction cycle.
      // Compare unit directions directly across the 2π wrap.
      if (data[j] >= 197)
        for (const delta of adjacent) {
          const k = j + delta;
          if (data[k] < 197) continue;
          const dot = (data[j + 1] - 128) * (data[k + 1] - 128) + (data[j + 2] - 128) * (data[k + 2] - 128);
          if (dot <= 0) assert.fail("Unpartitioned loops at " + j + " and " + k);
        }
      if (data[j] < 215) continue;
      inner++;
      if (j < slice * 4 || j >= slice * 4 * (d - 1) || data[j + 3] === 0)
        assert.fail("unbounded or unregistered lumen");
      if (Math.abs(Math.hypot(data[j + 1] - 128, data[j + 2] - 128) - 127) > 1) assert.fail("broken wave");
    }
    assert.ok(inner > 100000);
    // Trace between the fitted turns, including both joins. The last
    // sample is on the cap where the ileum meets the large intestine.
    const [x0, y0, z0] = gutGrid.origin;
    for (const [section, row] of gutStations().entries()) {
      if (section === 0) continue; // This guide also includes the stomach.
      for (let i = 1; i < row.length; i++) {
        for (let step = 0; step < 5; step++) {
          if (section === 2 && i === row.length - 1 && step > 0) break;
          const p = row[i - 1].p.clone().lerp(row[i].p, step / 5);
          const x = Math.floor((p.x - x0) / gutGrid.pitch);
          const y = Math.floor((p.y - y0) / gutGrid.pitch);
          const z = Math.floor((p.z - z0) / gutGrid.pitch);
          assert.ok(
            data[4 * (x + w * y + slice * z)] >= 215,
            `Closed passage in section ${section} at ${i}.${step}`,
          );
        }
      }
    }
    paint(
      body,
      "gut",
      { ...rest, gut: 22, gutProtein: 8, gutFat: 4 },
      rest,
      0,
      0,
      -1,
      "meal",
      false,
      "Activity",
      100,
    );
    assert.equal(u.bowelMap.value, map);
    assert.equal(u.pocket.value.w, 1);
    assert.equal(u.pocket.value.y, 1);
    assert.equal(u.pocket.value.z, 1);
    const mixedLoad = u.pocket.value.x;
    paint(
      body,
      null,
      { ...rest, water: 7, intestinalWater: 27 },
      rest,
      0,
      0,
      -1,
      "drink",
      true,
      "Activity",
      100,
      null,
      null,
      0,
      false,
      "gut",
    );
    assert.equal(u.transfer.value.w, 1);
    assert.ok(u.pocket.value.x > 0 && u.pocket.value.x < mixedLoad);
    assert.equal(u.pocket.value.y, 0);
    paint(body, "gut", rest, rest, 0, 0, -1, "meal", false, "Surface");
    assert.equal(u.bowelCut.value, -1);
  }
  const shared = body.get("skin")!.material.uniforms.tissueCells.value;
  assert.ok(shared instanceof T.Data3DTexture);
  for (const mesh of body.values()) {
    assert.equal(mesh.material.uniforms.tissueCells.value, shared);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  let released = false;
  shared.addEventListener("dispose", () => {
    released = true;
  });
  let volumeReleased = false;
  map.addEventListener("dispose", () => {
    volumeReleased = true;
  });
  body.releaseField();
  assert.ok(volumeReleased);
  assert.equal(released, true);
}

test("A prescribed bend keeps the ligament span, while cuff torque depends on the lever arm", () => {
  for (let bend = 0; bend <= flexionLimit; bend++) {
    const k = kneeAt(bend, true);
    assert.ok(
      Math.abs(
        Math.hypot(k.tx - k.px - 16 * Math.cos(k.rotation), k.ty - k.py - 16 * Math.sin(k.rotation)) - 38,
      ) < 1e-6,
    );
    assert.ok(k.moment > 0 && k.moment < 6.3);
    if (bend) assert.ok(k.moment < kneeAt(bend - 1, true).moment);
    assert.deepEqual({ ...k, cuff: 0, moment: 0 }, kneeAt(bend));
  }
  assert.ok(Math.abs(kneeAt(60, true).moment * 2 - kneeAt(0, true).moment) < 1e-8);
});
test("A distant open boundary or branching edge stays in place after subdivision", () => {
  const geo = new T.BufferGeometry().setFromPoints(
    [
      [0, 0, 0],
      [0, 4, 0],
      [4, 2, 0],
      [2, 0, 3],
      [-1, 1, 0],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  for (const idx of [
    [0, 1, 2],
    [0, 1, 2, 1, 0, 3, 0, 1, 4],
  ]) {
    geo.setIndex(idx);
    const a = refine(geo, 2),
      b = refine(geo.clone().translate(-109, 1630, 38), 2).translate(109, -1630, -38);
    const p = a.getAttribute("position"),
      q = b.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      assert.ok(
        new T.Vector3().fromBufferAttribute(p, i).distanceTo(new T.Vector3().fromBufferAttribute(q, i)) <
          0.001,
      );
    }
  }
});

import { bowelCoordinates, gutStations } from "../../app/body/gutWaves";
import { gutGrid } from "../../app/body/bowelVolume";
import { crossSection, pylorusAt } from "../../app/body/inlet";
import { pulseSpan, stomachScene } from "../../app/body/gastric";

test("The first pulse follows the fitted bend. All small bowel sections carry mixing but the colon stays separate.", () => {
  const g = decodeSurface(asset("gut"));
  const arc = bowelCoordinates(g),
    kind = g.getAttribute("kind");
  for (let i = 0; i < arc.count; i++) {
    const strength = Math.hypot(arc.getX(i), arc.getY(i));
    assert.ok(strength <= 1.00001);
    if (kind.getX(i) === 17) assert.equal(strength, 0);
    else assert.ok(strength > 0);
  }
  const guide = new T.BufferGeometry();
  const points = Array.from(
    { length: 5 },
    (_, i) => crossSection((pylorusAt + (pulseSpan * i) / 4) / crossSection(1).s).p,
  );
  guide.setFromPoints(points);
  guide.setAttribute("kind", new T.BufferAttribute(new Uint8Array(points.length).fill(14), 1));
  const signal = bowelCoordinates(guide);
  for (let i = 0; i < points.length; i++) {
    const expect = (i * Math.PI) / 2;
    assert.ok(signal.getX(i) * Math.cos(expect) + signal.getY(i) * Math.sin(expect) > 0.9);
  }
  guide.dispose();
  g.dispose();
});

import { inspectTurn, inTurn } from "../../app/body/BowelRing";
import { ringRange } from "../../app/body/gutWaves";
import { squeezeSeconds } from "../../app/body/gastricTiming";
test("A tap on a fitted loop follows this section of the wall, including when it releases", () => {
  const g = decodeSurface(asset("gut"));
  const arc = bowelCoordinates(g);
  g.setAttribute("bowelArc", arc);
  const counts = new Map<number, number>();
  for (let i = 0; i < arc.count; i++) {
    const k = arc.getW(i);
    if (k) counts.set(k, 1 + (counts.get(k) ?? 0));
  }
  let seen = 0;
  for (const [section, id] of [
    ["jejunum", 200],
    ["ileum", 1250],
  ] as const) {
    const { start, end } = ringRange(section)!;
    assert.equal(inTurn(section, start), start + 2);
    assert.equal(inTurn(section, end), end - 2);
    for (let i = start; i <= end; i++) {
      assert.equal(counts.get(i), i === start || i === end ? 35 : 34);
      seen++;
    }
    const site = inspectTurn(g, id)!;
    assert.equal(site.points.length, 34);
    const next = inspectTurn(g, id + 1)!;
    assert.ok(Math.abs(site.plane.length() - 1) < 1e-6);
    assert.ok(next.center.clone().sub(site.center).normalize().dot(site.plane) > 0.7);
    assert.equal(site.outline(3, 0).d, site.rest);
    assert.equal(site.outline(0, 1).d, site.outline(squeezeSeconds, 1).d);
    const samples = Array.from({ length: 32 }, (_, i) => site.outline((i * squeezeSeconds) / 32, 1));
    assert.ok(samples.some((q) => q.state === "Tightening"));
    assert.ok(samples.some((q) => q.state === "Releasing"));
    assert.ok(Math.max(...samples.map((q) => q.mean)) > 0.51);
  }
  assert.equal(seen, counts.size);
  assert.equal(inTurn("ileum", 200), undefined);
  assert.equal(inTurn("jejunum", 1250), undefined);
  assert.equal(inTurn("jejunum", 173.4), undefined);
  assert.equal(inTurn("colon", 55), undefined);
  assert.equal(inspectTurn(g, 655), undefined);
  g.dispose();
});

import { inlets as atrialInlets } from "../../app/pulse/atrialInlets";
import { fitInnerRim } from "../../app/pulse/valveSeat";
import { seatFor as returnSeat, inSight as visibleInChamber } from "../../app/body/heartVisit";
import { chamberPartId } from "../../app/pulse/section";

test("The six veins on the whole heart are open tubes with selectable walls", () => {
  const g = decodeSurface(asset("heart"));
  g.userData.details = heartRanges(g);
  const sites = exteriorList(detailsFor(g), "heart");
  const returns = sites.filter((s) => surfaceInlet(s.id));
  assert.equal(returns.length, 6);
  const all = heartChoices(sites).find((s) => s.id === "surface~toLeft")!;
  assert.equal(all.pieces?.length, 4);
  for (const site of returns) {
    const inlet = surfaceInlet(site.id)!;
    const target = studyFor("heart", address("chambers", site.id, inlet), "run")!;
    assert.equal(target.target, inlet);
    assert.equal(target.parent, site.id);
    assert.equal(target.title, site.name);
    assert.equal(pumpLink(pumpLink(site.id, true), false), site.id);
  }
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const ports: [string, number[], number[], number][] = [
    ["svc", [-15, 1383, 17], [0, 1, 0.16], 10],
    ["ivc", [-15, 1254, 15], [0, -1, 0], 10],
  ];
  const { inlets } = JSON.parse(readFileSync("app/body/atriumShell.json", "utf8"));
  for (const [name, length] of Object.entries({
    leftUpper: 23,
    leftLower: 15,
    rightUpper: 22,
    rightLower: 26,
  })) {
    const { origin, vector } = inlets[name];
    const mouth = new T.Vector3()
      .fromArray(origin)
      .add(new T.Vector3(20, 1332, 22))
      .addScaledVector(new T.Vector3().fromArray(vector).normalize(), length);
    ports.push([name, mouth.toArray(), vector, 5]);
  }
  for (const [part, at, axis, r] of ports) {
    const a = new T.Vector3().fromArray(axis).normalize(),
      p = new T.Vector3().fromArray(at);
    const across = a
      .clone()
      .cross(new T.Vector3(0, 0, 1))
      .normalize();
    const inward = a.clone().negate();
    for (let i = 0; i < 8; i++) {
      const n = across.clone().applyAxisAngle(a, (Math.PI * i) / 4);
      const start = p
        .clone()
        .addScaledVector(a, 1.5)
        .addScaledVector(n, r * 0.38);
      assert.equal(
        new T.Raycaster(start, inward, 0, 8).intersectObject(mesh).length,
        0,
        part + " must be open",
      );
      const hits = new T.Raycaster(p.clone().addScaledVector(inward, 2.8), n, 0, r * 1.65).intersectObject(
        mesh,
      );
      assert.ok(
        hits.some((hit) => hit.distance > r * 0.56 && picked(g, hit.faceIndex!)?.id === "surface~" + part),
        part + " needs a selectable wall",
      );
    }
  }
  mesh.material.dispose();
  g.dispose();
});

test("The six returning streams cross the actual openings and reverse with the corresponding atrium", () => {
  const g = decodeSurface(asset("heart")).translate(-20, -1332, -22);
  fitInnerRim(g);
  const { position, kind, rimShift } = g.attributes;
  const q = new T.Vector3(),
    m = new T.Matrix4();
  for (let i = 0; i < position.count; i++) {
    q.fromBufferAttribute(position, i).add(new T.Vector3().fromBufferAttribute(rimShift, i));
    position.setXYZ(i, q.x, q.y, q.z);
  }
  g.setIndex(Array.from(g.index!.array).filter((i) => kind.getX(i) === 0));
  const wall = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide }));
  const blood = valveBlood({});
  try {
    assert.equal(atrialInlets.length, 6);
    for (const { id, room, axis, center, radius } of atrialInlets) {
      const seat = returnSeat(id);
      assert.equal(seat.from, room);
      assert.ok(visibleInChamber(seat, id) && !visibleInChamber(returnSeat(room === "la" ? "ra" : "la"), id));
      const outward = new T.Vector3().fromArray(axis).normalize();
      const at = new T.Vector3().fromArray(center);
      // A ray from the seat can enter the underlying vein without
      // striking the wall first, even before the lights are drawn.
      const ray = new T.Raycaster(
        seat.eye.clone(),
        at.clone().sub(seat.eye).normalize(),
        0,
        seat.eye.distanceTo(at) + 4,
      );
      assert.equal(ray.intersectObject(wall, false).length, 0, id);
      const sample = blood.group.getObjectByName(id) as T.InstancedMesh<T.BufferGeometry, T.ShaderMaterial>;
      assert.equal(sample.material.uniforms.keyId.value, chamberPartId(id));
      const c = heartCycle({
        heartRate: room === "la" ? 84 : 56,
        strokeVolume: 77,
        map: 93,
        sympathetic: 0.45,
      });
      const vessel = room === "la" ? "toLeft" : "toRight";
      const passed = c.passed[vessel];
      const delta = Array.from(passed.slice(1), (x, i) => x - passed[i]);
      const point = (i: number) => {
        sample.getMatrixAt(i, m);
        return new T.Vector3().setFromMatrixPosition(m).sub(at);
      };
      for (const sign of [1, -1, 0]) {
        const a =
          sign === 0 ? { ...c, passed: { ...c.passed, [vessel]: new Float32Array(passed.length) } } : c;
        const start = sign === 0 ? 10 : delta.indexOf(sign > 0 ? Math.max(...delta) : Math.min(...delta));
        const phase = (start + 0.15) / c.samples;
        blood.update(a, phase, room, "");
        assert.ok(sample.visible);
        const saved = sample.instanceMatrix.array.slice();
        const near = Array.from({ length: sample.count }, (_, i) => ({ i, d: point(i).dot(outward) })).filter(
          ({ d }) => Math.abs(d) < 1.6,
        );
        assert.ok(near.length > 2);
        blood.update(a, (start + 0.85) / c.samples, room, id);
        for (const { i, d } of near) {
          const p = point(i),
            next = p.dot(outward);
          assert.equal(Math.sign(d - next), sign, id);
          assert.ok(p.addScaledVector(outward, -next).length() < radius, id);
        }
        blood.update(a, phase, room, id);
        assert.deepEqual(sample.instanceMatrix.array, saved);
      }
    }
  } finally {
    blood.dispose();
    g.dispose();
    wall.material.dispose();
  }
});
