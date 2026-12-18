/** Runs once the page has loaded and the browser is idle. Returns a cancel function. */
export function whenIdle(run: () => void) {
  const hasIdle = "requestIdleCallback" in window;
  let handle = 0;
  const schedule = () => {
    handle = hasIdle ? requestIdleCallback(run, { timeout: 2500 }) : Number(setTimeout(run, 400));
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    window.removeEventListener("load", schedule);
    if (hasIdle) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}
