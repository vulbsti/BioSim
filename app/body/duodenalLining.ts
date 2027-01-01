import * as T from "three";
import { epithelialBase, bendRoot, leafStride } from "./villusSite";
import { villusSurface } from "./selectedVillus";
import { bump, cos, sin, noise, pi, smooth, v3, sheet, tissue, type diorama } from "./tissue";
import { papillaAt, pylorusAt, type Ring } from "./inlet";

// A mucosal mound with an elliptical orifice, an overhanging lip
// and a small downstream fold. The exact shape varies among people.
export function duodenalPapilla() {
  const g = sheet(80, 160);
  const c = new T.Color(),
    rose = new T.Color(0xe47e5c),
    rim = new T.Color(0xffb689),
    recess = new T.Color(0x370807);
  for (let i = 0; i <= g.rows; i++) {
    const u = i / g.rows,
      t = smooth(0.19, 1, u);
    for (let j = 0; j <= g.columns; j++) {
      const a = (2 * pi * j) / g.columns,
        b = sin(a),
        w = cos(a);
      const wrinkle = 0.07 * sin(5 * a + 2 * t) + 0.043 * sin(9 * a - 4 * t) + 0.035 * sin(13 * a);
      const slit = smooth(0, 0.155, u);
      const x = (0.78 * slit + 2.67 * t) * w * (1 + wrinkle);
      const y = (0.47 * slit + 4.96 * t) * b * (1 + 0.72 * wrinkle);
      const hood = bump((t - 0.13) / 0.16) * smooth(-0.58, 0.94, b);
      const flap = bump(x / 0.48) * smooth(0.25, 1.37, -y);
      const z =
        -0.17 +
        1.33 * smooth(0.09, 0.26, u) -
        6.7 * t * t +
        0.53 * hood +
        0.58 * flap +
        0.069 * sin(15 * a - 6 * t + 0.92 * sin(4 * a + 19 * t)) * bump((u - 0.36) / 0.24) +
        0.019 * cos(33 * a + u * 22 + 2 * sin(7 * a - 16 * t)) * smooth(0.2, 0.59, u) +
        0.77 * wrinkle -
        0.135 * bump((u - 0.51 + 0.021 * sin(6 * a)) / 0.046);
      const k = i * (g.columns + 1) + j;
      g.points.setXYZ(k, x, y, z);
      c.copy(recess)
        .lerp(rose, smooth(0.085, 0.267, u))
        .multiplyScalar(1 - 0.44 * smooth(0.5, 0.93, u))
        .lerp(rim, 0.42 * hood + 0.32 * bump((u - 0.3) / 0.081) + 0.38 * flap);
      g.color.setXYZ(k, c.r, c.g, c.b);
    }
  }
  g.finish();
  return new T.Mesh(g.g, tissue(0xffffff, "mucosa", 0.235, 3.46, 0.059));
}

// Measured along the chosen leaf's own axis. A transverse reveal exposes
// the tip first, leaving the cells nearer the fold in front of their vessels.
export function villusPeel(reveal: number) {
  return 1.044 - 0.952 * Math.max(0, Math.min(1, reveal));
}

// A wet epithelial surface with subtle capillary loops under the
// translucent tips. These markings stay on the villus as the fold
// moves. Only the opened villus exposes actual vessel geometry.
function epithelium(selected?: T.Uniform<number>) {
  const m = tissue(selected ? 0xffb491 : 0xffffff, "mucosa", selected ? 0.29 : 0.296, 2.84, 0.0034);
  if (selected) m.emissive.setHex(0x571615);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => (selected ? "wet-duodenal-section" : "duodenal-epithelium");
  m.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    if (selected) {
      shader.uniforms.peelLimit = selected;
      shader.vertexShader =
        "attribute float clearance; varying float airGap;\n" +
        shader.vertexShader.replace("posLocal=position;", "posLocal=position;airGap=clearance;");
      shader.fragmentShader = "varying float airGap; uniform float peelLimit;\n" + shader.fragmentShader;
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    float along=posLocal.z;
    float phi=6.2831853*surfaceUV.y;
    // A narrow ascending and returning limb meet near the apex.
    // Warp in material coordinates so the loops stay with the moving leaf.
    float wobble=.46*sin(phi*3.+along*6.)+.58*sin(phi*2.-along*4.);
    float arc=phi*7.+wobble+1.3*(medium-.5)+.43*(pores-.5);
    float crown=.83+.066*sin(3.*phi+1.35)+.088*(marbling-.5);
    float loop=cos(arc)*.126+.18*smoothstep(crown-.14,crown+.07,along);
    float d=abs(loop+.032*sin(18.*along+phi*2.));
    float resolve=1.-smoothstep(.04,.134,fwidth(loop));
    float visible=smoothstep(.04,.34,along)*(1.-smoothstep(.93,1.,along));
    float vessel=(1.-smoothstep(.002,.019,d))*resolve;
    float soft=1.-smoothstep(.006,.058,d);
    // Retain the softer loop pattern on nearby villi. Its finest
// lines disappear as a tip becomes smaller than a few pixels.
float detail=1.-smoothstep(.055,.21,fwidth(along));
float cap=visible*(.41*vessel+.40*soft)*(.58+.66*medium)*detail;
    diffuseColor.rgb*=vec3(1.-.09*cap,1.-.82*cap,1.-.39*cap);
    // Thin diffuse surface relief between the loops and the wet film.
    float ridges=tissueField(posLocal*vec3(21.,17.,36.)+medium*.68);
    float seam=(1.-smoothstep(.022,.107,abs(ridges-.46)))*(1.-smoothstep(.012,.035,fwidth(along)));
    diffuseColor.rgb*=1.-.147*seam+.064*(ridges-.5);
    bumpHeight+=.18*cap-.135*seam;
    #include <roughnessmap_fragment>
    roughnessFactor+=.026*pores-.051*smoothstep(.38,.96,along);
    ${
      selected
        ? `
    // The boundary stays in the same tissue coordinates as the cells.
        // Show a moist, pale edge and a fine vessel blush below the surface.
        float stepWidth=max(.005,1.15*fwidth(along));
        float margin=along-peelLimit;
        float opening=smoothstep(-stepWidth,stepWidth,margin);
        float rim=(1.-smoothstep(.004,.027,abs(margin+.016))) * (1.-opening);
        float facing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
        float scatter=pow(1.-facing,1.85);
        float blush=(1.-smoothstep(.006,.037,d))*visible;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.017,.025),.52*blush);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.522,.282),.82*rim);
        // Thin tissue scatters light around the free end. Leave the
        // submerged face darker and the moving liquid edge distinct.
        float exposed=smoothstep(-.05,.08,airGap);
        float thin=smoothstep(.03,.85,along)*(.32+.68*exposed);
        totalEmissiveRadiance+=vec3(.32,.113,.079)*scatter+vec3(.26,.101,.032)*rim+
          thin*vec3(.20,.077,.052)*(1.-cap);
        // The far lining is drawn *behind* the capillaries as stroma.
        // This near layer never masks the vessels through the open face.
        // Retain more support around the buried ends of the vessels.
        float stroma=(1.-smoothstep(.08,.42,along))*.42;
        diffuseColor.a=mix(1.,.047+.17*scatter+stroma,opening);
        if(gl_FrontFacing && opacity<1.) diffuseColor.a=0.;
        float edge=airGap+.016*(medium-.5);
    float gloss=1.-smoothstep(.005,.089,edge);
    float film=(1.-smoothstep(.001,.012,abs(edge-.009)))*smoothstep(${epithelialBase},.064,along);
    // The grid winds toward the core. Dim the line on the far side
    // as the surface becomes transparent, leaving the near rim clear.
    if(gl_FrontFacing) film*=.2*opacity;
    diffuseColor.rgb*=1.-vec3(.27,.39,.52)*gloss;
    bumpHeight-=.32*gloss;
    roughnessFactor-=gloss*.097;
    totalEmissiveRadiance+=vec3(.92,.68,.42)*film;
    // Retain the glint at the real liquid boundary during the reveal.
    diffuseColor.a=max(diffuseColor.a,.92*film);
    `
        : `
    // Warm the thinner, rounded crown. Keep the valleys dark.
    float facing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
    float thin=smoothstep(.14,.96,along);
    float scatter=pow(1.-min(1.,facing),1.55);
    totalEmissiveRadiance+=opacity*thin*(.29+.71*scatter)*vec3(.32,.125,.056)*(1.-cap);
    // Recede smoothly when a nearer, unselected tip crosses the lens.
    if(opacity < .99) diffuseColor.a*=mix(.035,1.,smoothstep(.64,1.22,vViewPosition.z));
    `
    }
  `,
    );
  };
  return m;
}

// Passage axes are +Z towards the tip. Keep the selected wall,
// vessel bed and cell layer in the same frame as the open section.
export const wallFrame = new T.Matrix4().makeBasis(v3(1.72, 0, 0), v3(0, 0, 1), v3(0, -1.24, 0));
function projection(rows: number, cols = rows) {
  // Use a shared surface from the moving passage to the exposed vessels.
  // Spend the sparse passage rings around the shoulder and blunt cap.
  const g = sheet(rows, cols);
  const normal = g.g.getAttribute("normal"),
    along = v3(),
    around = v3();
  // Turn the flared foot under the tissue. The wall is faceted
  // under each instance and a flat, open rim can show on steep folds.
  const point = (u: number, a: number) => {
    const p = villusSurface(u, a).applyMatrix4(wallFrame);
    if (p.z < 0.014) {
      const root = smooth(0.014, -0.24, p.z);
      p.x *= 1 - root;
      p.y *= 1 - root;
      p.z -= 0.18 * root;
    }
    return p;
  };
  for (let i = 0, k = 0; i <= rows; i++) {
    const s = i / rows;
    const u = rows < 12 ? s + 0.078 * sin(pi * s) : s;
    for (let j = 0; j <= cols; j++, k++) {
      const a = pi / 2 + (2 * pi * (j % cols)) / cols;
      const p = point(u, a);
      g.points.setXYZ(k, p.x, p.y, p.z);
      const tip = smooth(-0.16, 0.94, p.z);
      const value = 0.34 + 0.81 * tip;
      g.color.setXYZ(k, value, value * (0.75 + 0.26 * tip), value * (0.72 + 0.23 * tip));
      // A one-sided derivative at the seam draws a hard line on wet
      // tissue. Wrap across it and give the entire pole one normal.
      if (i === rows) normal.setXYZ(k, 0, 0, -1);
      else if (!i) normal.setXYZ(k, 0, 0, 1);
      else {
        along.subVectors(point(u + 0.009, a), point(u - 0.009, a));
        around.subVectors(point(u, a + 0.031), point(u, a - 0.031));
        along.cross(around).normalize();
        normal.setXYZ(k, along.x, along.y, along.z);
      }
    }
  }
  return g.g;
}

type Scene = ReturnType<typeof diorama>;
// Separate short leaves grow from the actual moving mesh. Limit the
// instances to the lit neighbourhood and use stable anatomical seeds.
export function mucosalLeaves(scene: Scene, rows: Ring[], lining: ReturnType<typeof sheet>) {
  const cols = lining.columns;
  const far = epithelium();
  far.side = T.BackSide;
  const leaves = scene.add("folds", new T.InstancedMesh(projection(8, 11), far, cols * 176));
  leaves.visible = false;
  const p = v3(),
    q = v3(),
    inward = v3(),
    local = v3(),
    tangent = v3(),
    m = new T.Matrix4(),
    color = new T.Color();
  const red = new T.Color(0xd66d56),
    light = new T.Color(0xffcea1);
  const ids = new Uint32Array(leaves.instanceMatrix.count);
  // Resolve 17×17 neighbouring leaves plus 3 more per patch in
  // the central 11×11, within the same instance budget.
  const close = scene.add("folds", new T.InstancedMesh(projection(18), epithelium(), 26 * 26));
  const localIds = new Uint32Array(close.count);
  close.visible = false;
  const peel = new T.Uniform(villusPeel(0));
  const pinned = scene.add("selected-villus", new T.Mesh(projection(56, 64), epithelium(peel)));
  pinned.matrixAutoUpdate = false;
  pinned.visible = false;
  let chosen: number | undefined;
  function site(hit: T.Intersection) {
    if (hit.object === close && hit.instanceId !== undefined) return "leaf-" + localIds[hit.instanceId];
    if (hit.object === pinned) return "leaf-" + chosen;
    if (hit.object === leaves && hit.instanceId !== undefined) return "leaf-" + ids[hit.instanceId];
  }
  const anchor = new T.Matrix4();
  const normal = v3(),
    wallNormals = lining.g.getAttribute("normal");
  function move(s: number, active: boolean, selected?: number, observer?: number) {
    let atWall = false,
      fine = 0;
    const where = observer === undefined ? -100000 : bendRoot(observer);
    const row = Math.floor(where / (cols + 1)),
      col = where % (cols + 1);
    close.visible = false;
    close.material.opacity = selected !== undefined ? 0.78 : 1;
    close.material.depthWrite = selected === undefined;
    close.material.side = T.BackSide;
    close.material.transparent = selected !== undefined;
    leaves.material.color.setHex(selected !== undefined ? 0xb39088 : 0xffffff);
    if (selected !== undefined) {
      // A shallow translucent layer keeps nearby villi readable. Do not
      // stack a hundred copies of the back wall behind the selected tip.
      leaves.material.depthWrite = true;
      leaves.material.opacity = 0.54;
    }
    chosen = selected;
    pinned.visible = false;
    leaves.visible = active;
    if (!active) return;
    let n = 0;
    for (let i = 1; i < rows.length - 1; i++) {
      const r = rows[i];
      if (r.s < s - 28 || r.s > s + 44 || r.s < pylorusAt + 3) continue;
      const near = smooth(4, 18, r.s - pylorusAt) * (1 - smooth(27, 44, Math.abs(r.s - s)));
      // Use the opposite corner of a wall patch when we pass close
      // enough to resolve two tips. Keep the same index on the side trip.
      const extra = 1 - smooth(8, 13, Math.abs(r.s - s + 4));
      const start = i * (cols + 1);
      for (let j = 0; j < cols; j++) {
        const root = start + j;
        if (Math.abs(r.s - papillaAt) < 5.4 && j >= cols * 0.197 && j < cols * 0.34) continue;
        if (noise(root * 5) < 0.06) continue;
        const offset = Math.abs(j - col);
        const distance = Math.max(Math.abs(i - row), Math.min(offset, cols - offset));
        const more = distance <= 5;
        // Keep a selected neighbour present after returning to the
        // wider passage even if its patch has left the close field.
        const held =
          selected !== undefined && bendRoot(selected) === root ? Math.floor(selected / leafStride) : 0;
        const x0 = 0.14 + 0.72 * noise(root + 46),
          y0 = 0.14 + 0.72 * noise(root + 827);
        const companion = held || (distance > 8 && extra > 0 && noise(root + 379) > 0.19 ? 3 : 0);
        const count = more ? 4 : companion ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const slot = more ? k : k * companion;
          const id = root + slot * leafStride;
          const offsetX = slot & 1,
            offsetY = slot & 2;
          // Barycentric coordinates in one of the two moving triangles.
          // A tangential offset in space can lift the root off a steep fold.
          const w0 = offsetX ? (x0 < 0.5 ? 0.83 : 0.17) + 0.12 * (noise(id + 778) - 0.5) : x0;
          const w1 = offsetY ? (y0 < 0.5 ? 0.83 : 0.17) + 0.12 * (noise(id + 87) - 0.5) : y0;
          const flip = w0 + w1 > 1,
            origin = flip ? root + cols + 2 : root;
          const u = flip ? 1 - w0 : w0,
            v = flip ? 1 - w1 : w1,
            step = flip ? -1 : 1;
          p.fromBufferAttribute(lining.points, origin)
            .multiplyScalar(1 - u - v)
            .addScaledVector(q.fromBufferAttribute(lining.points, origin + step), u)
            .addScaledVector(q.fromBufferAttribute(lining.points, origin + step * (cols + 1)), v);
          inward
            .copy(r.p)
            .lerp(rows[i + 1].p, w1)
            .sub(p)
            .normalize();
          // Tilt with the slope under the roots. A radial direction alone
          // can send a villus through the side of a steep fold.
          // Where the duct rises into a mound the radial direction
          // skims that face. Fan out with the lip instead.
          const lip = 1 - smooth(6, 21, Math.abs(r.s - papillaAt));
          if (slot || lip > 0) {
            normal
              .fromBufferAttribute(wallNormals, origin)
              .multiplyScalar(1 - u - v)
              .addScaledVector(q.fromBufferAttribute(wallNormals, origin + step), u)
              .addScaledVector(q.fromBufferAttribute(wallNormals, origin + step * (cols + 1)), v)
              .normalize();
            if (normal.dot(inward) < 0) normal.negate();
            inward.lerp(normal, slot ? 0.76 : 0.85 * lip).normalize();
          }
          // Vary the transverse profile about the existing long axis.
          // The attachment, axis and centre of the cap locate the wet
          // edge, the vessel section and the return camera.
          const bank = sin(0.54 * i + 1.65 * sin(j * 0.349) + 0.34 * cos(i * 0.87 + j * 0.44));
          const scale = slot === 3 && distance > 8 ? extra : 1;
          const height =
            0.017 + near * scale * (slot ? 0.31 + 0.27 * noise(id + 16) : 0.29 + 0.48 * noise(id + 16));
          const x = slot
            ? Math.min(0.105 + 0.055 * noise(712 + id), 0.349 * height)
            : Math.min(0.193 + 0.081 * noise(712 + id), 0.431 * height);
          const y = x * (0.79 + 0.67 * noise(id + 215) + 0.1 * bank);
          local.crossVectors(r.along, inward).normalize();
          inward
            .addScaledVector(local, 0.4 * (w1 - 0.5))
            .addScaledVector(r.along, 0.33 * (w0 - 0.48))
            .normalize();
          local
            .crossVectors(r.along, inward)
            .normalize()
            .applyAxisAngle(inward, 1.8 * (noise(id + 631) - 0.5));
          tangent.crossVectors(inward, local);
          m.makeBasis(
            local.multiplyScalar(x),
            tangent.multiplyScalar(y),
            inward.multiplyScalar(height),
          ).setPosition(p);
          // The isolated mesh uses the very same transform and geometry.
          if (id === observer) {
            anchor.copy(m);
            atWall = true;
          }
          if (id === selected) {
            pinned.matrix.copy(m);
            pinned.matrixWorldNeedsUpdate = true;
            pinned.visible = true;
            continue;
          }
          if (distance <= 8) {
            localIds[fine] = id;
            close.setMatrixAt(fine, m);
            close.setColorAt(fine++, color.copy(red).lerp(light, 0.56 + 0.145 * bank + 0.32 * (w0 - 0.5)));
            continue;
          }
          ids[n] = id;
          leaves.setMatrixAt(n, m);
          leaves.setColorAt(n++, color.copy(red).lerp(light, 0.56 + 0.145 * bank + 0.32 * (w0 - 0.5)));
        }
      }
    }
    close.count = fine;
    close.visible = fine > 0;
    close.boundingSphere = null;
    if (fine) {
      close.instanceMatrix.needsUpdate = true;
      if (close.instanceColor) close.instanceColor.needsUpdate = true;
    }
    leaves.count = n;
    leaves.boundingSphere = null;
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    return atWall ? anchor : undefined;
  }
  // Test only on an explicit selection. The liquid curves around the bend.
  // A leaf grows from one wall triangle, so test its axis against the top
  // of the stream in that row and its two neighbours. Use the same two
  // triangles per quad as sheet() so that ripples count as contact.
  function atLiquid(
    surface: ReturnType<typeof sheet>,
    camera: T.PerspectiveCamera,
    projectedTip?: T.Vector2,
  ) {
    if (!leaves.visible) return;
    const width = cols + 1;
    const stride = surface.columns + 1,
      points = surface.points;
    const world = new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse, leaves.matrixWorld);
    const basis = new T.Matrix4(),
      root = new T.Vector3(),
      tip = new T.Vector3(),
      ndc = new T.Vector3();
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      d = new T.Vector3(),
      hit = new T.Vector3();
    const ray = new T.Ray();
    const options: { id: number; x: number; y: number; score: number }[] = [];
    const radial = v3();
    // Outside the lower half of a cross-section only the highest
    // waves can reach the lining. Skip distant, unexposed tissue.
    const bounds = new Float32Array(rows.length);
    bounds.fill(-Infinity);
    for (let r = 1; r < rows.length - 1; r++) {
      const { front, p } = rows[r];
      for (let j = 0; j <= surface.columns; j++) {
        if (j > surface.columns / 4 && j < surface.columns * 0.75) continue;
        bounds[r] = Math.max(
          bounds[r],
          radial
            .fromBufferAttribute(points, r * stride + j)
            .sub(p)
            .dot(front),
        );
      }
    }
    const w = surface.columns / 4;
    for (let i = 0; i < leaves.count; i++) {
      const id = ids[i];
      // The guide points to a persistent landmark across viewing
      // scales. A smaller neighbour is still pickable on its own.
      if (id >= leafStride) continue;
      leaves.getMatrixAt(i, basis);
      tip.set(0.14, 0, 0.84).applyMatrix4(basis);
      ndc.copy(tip).applyMatrix4(world);
      if (ndc.z >= -1 || ndc.z < -36) continue;
      const dist = -ndc.z;
      ndc.applyMatrix4(camera.projectionMatrix);
      if (Math.abs(ndc.x) > 0.92 || Math.abs(ndc.y) > 0.88) continue;
      root.setFromMatrixPosition(basis);
      const row = Math.floor(bendRoot(id) / width);
      const { p, front } = rows[row];
      if (radial.copy(root).sub(p).dot(front) > 1.5 + Math.max(bounds[row - 1], bounds[row], bounds[row + 1]))
        continue;
      ray.origin.copy(root);
      ray.direction.subVectors(tip, root);
      const length = ray.direction.length();
      ray.direction.normalize();
      let depth = 0;
      found: for (let r = row - 1; r <= row + 1; r++) {
        for (let j = -w; j < w; j++) {
          let k = r * stride + (j < 0 ? j + surface.columns : j);
          a.fromBufferAttribute(points, k);
          b.fromBufferAttribute(points, k + stride);
          c.fromBufferAttribute(points, k + stride + 1);
          d.fromBufferAttribute(points, k + 1);
          if (!ray.intersectTriangle(a, b, c, false, hit) && !ray.intersectTriangle(c, d, a, false, hit))
            continue;
          depth = hit.distanceTo(root) / length;
          if (depth > 0 && depth < 1) break found;
        }
      }
      if (depth <= 0 || depth >= 1) continue;
      const score =
        dist * 0.021 + Math.abs(ndc.x) * 0.37 + Math.abs(ndc.y + 0.25) * 0.24 + Math.abs(depth - 0.39) * 0.3;
      options.push({ id, score, x: ndc.x, y: ndc.y });
    }
    // A projection beyond a foreground fold can touch the liquid too.
    // Use the same hit test as a real click through the current camera.
    const check = new T.Raycaster();
    for (const p of options.sort((a, b) => a.score - b.score).slice(0, 6)) {
      check.setFromCamera(new T.Vector2(p.x, p.y), camera);
      const hit = scene.firstHit(check);
      if (hit && site(hit) === "leaf-" + p.id) {
        // Return the verified visible point on the leaf. The liquid
        // intersection itself can be hidden below the waterline.
        projectedTip?.set(p.x, p.y);
        return "leaf-" + p.id;
      }
    }
  }
  return { site, move, pinned, peel, leaves, ids, close, localIds, atLiquid };
}
