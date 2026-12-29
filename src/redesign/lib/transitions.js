import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE = "cubic-bezier(.22, 1, .36, 1)"; // same curve as --ease in redesign.css

// Runs a state change and lets elements with a view-transition-name glide to their new places.
// Browsers without view transitions just show the result.
export function glide(change) {
  if (!document.startViewTransition || calm()) return change();
  const t = document.startViewTransition(() => flushSync(change));
  t.ready.catch(() => {}); // a newer change took over
  return undefined;
}

// Eases an element's height when `key` changes what is inside it.
export function useSmoothHeight(key) {
  const el = useRef(null);
  const last = useRef(null); // height once settled
  const run = useRef(null);
  useLayoutEffect(() => {
    const node = el.current;
    // interrupted halfway: carry on from where it stands
    const from = run.current?.playState === "running" ? node.offsetHeight : last.current;
    run.current?.cancel();
    const to = node.offsetHeight;
    last.current = to;
    if (from !== null && from !== to && node.animate && !calm()) {
      run.current = node.animate([{ height: `${from}px`, overflow: "clip" }, { height: `${to}px`, overflow: "clip" }], { duration: 350, easing: EASE });
    }
  }, [key]);
  return el;
}
