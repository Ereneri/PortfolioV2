import { useEffect, useRef } from "react";

// Scroll effects. They only move things with transforms, start after the first paint, and
// stay off when the system asks for reduced motion.
function useDrift(range, whileVisible = true) {
  const frame = useRef(null);
  const layer = useRef(null);
  const [from, to] = range;
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop, run = 0;
    const start = async () => {
      const id = ++run;
      stop?.();
      stop = undefined;
      if (calm.matches) return;
      const drift = (await import("../lib/drift").catch(() => null))?.default;
      if (!drift || id !== run) return; // left the page, or the setting changed, while loading, or it failed to load
      stop = drift(layer.current, [from, to], whileVisible
        ? { target: frame.current, offset: ["start end", "end start"] }
        : { target: frame.current, offset: ["start start", "end start"] });
    };
    start();
    calm.addEventListener("change", start);
    return () => { run = -1; calm.removeEventListener("change", start); stop?.(); };
  }, [from, to, whileVisible]);
  return [frame, layer];
}

// A photo that scrolls slower than the page as you leave it.
export function HeroPhoto({ className, children }) {
  const [frame, layer] = useDrift(["0%", "16%"], false);
  return <div ref={frame} className={className}><div ref={layer} className="hero-drift">{children}</div></div>;
}

// A cropped image that drifts inside its frame while the frame crosses the screen. `over` sits
// on top of it and stays still.
export function Drift({ className, children, over }) {
  const [frame, layer] = useDrift(["-4.5%", "4.5%"]); // of a layer 10% taller than the frame
  return <div ref={frame} className={className}><div ref={layer} className="drift">{children}</div>{over}</div>;
}

// A whole element that rises by `by` pixels more than the page as it crosses the screen.
export function Float({ className, by, children }) {
  const [frame, layer] = useDrift([`${by}px`, `${-by}px`]);
  return <div ref={frame}><div ref={layer} className={className}>{children}</div></div>;
}
