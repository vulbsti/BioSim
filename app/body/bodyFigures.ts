import * as T from "three";

// A single orbit serves both views. Render and pick within the same
// half-canvas, using the actual margins available above the readings.
export function bodyFigures() {
  const lens = new T.PerspectiveCamera();
  const viewport = new T.Vector4(),
    clip = new T.Vector4();
  const pointer = new T.Vector2();
  let w = 0,
    h = 0,
    top = 0;
  function hit(ray: T.Raycaster, x: number, y: number) {
    if (!w || !h || y < top || y > top + h || x < 0 || x >= w * 2) return;
    ray.setFromCamera(pointer.set((2 * (x % w)) / w - 1, 1 - (2 * (y - top)) / h), lens);
    return { lens, side: x < w ? 0 : 1, height: h };
  }
  function draw(
    renderer: T.WebGLRenderer,
    camera: T.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    body: (
      side: number,
      lens: T.PerspectiveCamera,
      rect: { left: number; top: number; width: number; height: number },
    ) => void,
  ) {
    const root = canvas.parentElement?.querySelector<HTMLElement>(".bodyFigures");
    if (!root) return;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    Object.assign(root.style, {
      left: canvas.offsetLeft + "px",
      top: canvas.offsetTop + "px",
      width: width + "px",
      height: height + "px",
    });
    const landscape = width >= 610 && height < 345;
    const small = width < 710 && !landscape;
    const cooling = root.classList.contains("coolingPair");
    const meal = root.classList.contains("mealPair");
    const close = root.dataset.sweatScale === "skin";
    w = width / 2;
    top = landscape ? 0 : cooling ? 54 : small ? 39 : width > 1110 ? 48 : 8;
    h = Math.max(10, height - top - (small ? (cooling ? 107 : 100) : landscape ? 25 : cooling ? 108 : 76));
    if (meal) {
      const beside = landscape || (width >= 900 && width > height * 2);
      root.dataset.beside = String(beside);
      top = landscape ? 33 : 48;
      h = Math.max(10, height - top - (beside ? 25 : small ? 136 : 147));
    }
    if (close) {
      top = landscape ? 0 : 57;
      h = Math.max(10, height - top - (landscape ? 30 : 111));
    }
    // Keep each side centred above its own reading. Leave the middle
    // free for the controls on a short landscape display.
    const centre = close && landscape ? 0.184 : 0.25;
    const viewed = close ? Math.min(w - (landscape ? w * 0.524 : 6), h) : w;
    if (close) {
      const base = canvas.parentElement!.style;
      base.setProperty("--pore-width", viewed + "px");
      base.setProperty("--pore-axis", 100 * centre + "%");
      base.setProperty("--pore-height", h + "px");
      base.setProperty("--pore-mid", top + h * 0.5 + "px");
    }
    lens.copy(camera);
    lens.aspect = viewed / h;
    const f = Math.max(1890, 1040 / camera.aspect);
    lens.zoom = meal
      ? (camera.zoom * 408) / Math.max(408, 272 / lens.aspect)
      : close
        ? camera.zoom
        : (camera.zoom * f) / Math.max(1890, 762 / lens.aspect);
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    const prevClip = renderer.getScissorTest();
    renderer.getViewport(viewport);
    renderer.getScissor(clip);
    const previousAlpha = renderer.getClearAlpha();
    try {
      renderer.setScissorTest(false);
      renderer.setClearAlpha(0);
      renderer.clear();
      renderer.setScissorTest(true);
      for (let i = 0; i < 2; i++) {
        const left = (i ? 1 - centre : centre) * width - viewed / 2;
        renderer.setViewport(left, height - top - h, viewed, h);
        renderer.setScissor(left, height - top - h, viewed, h);
        body(i, lens, { left, top, width: viewed, height: h });
      }
    } finally {
      renderer.setViewport(viewport);
      renderer.setScissor(clip);
      renderer.setScissorTest(prevClip);
      renderer.setClearAlpha(previousAlpha);
    }
  }
  return { draw, hit };
}
