import { scroll } from "motion";
import { animate } from "motion/mini";

// Ties an element's vertical position to scrolling, using Motion. Loaded on demand by
// components/Parallax.js so it never delays the first paint. Returns a stop function.
export default function drift(el, [from, to], options) {
  const move = animate(el, { transform: [`translateY(${from})`, `translateY(${to})`] }, { ease: "linear", duration: 1 });
  const stop = scroll(move, options);
  return () => { stop(); move.cancel(); };
}
