/**
 * True when the device can draw the 3D scene with a real GPU. Browsers that
 * would fall back to slow software rendering report false and keep the drawing.
 * Add ?scene=3d to the address to skip the speed check when testing.
 */
export function canRender3D() {
  const force = new URLSearchParams(window.location.search).get("scene") === "3d";
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: !force });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
