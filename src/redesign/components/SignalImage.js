import { useEffect, useRef } from "react";
import Signal from "../lib/signalImage";
import { asset } from "../lib/env";

// React wrapper for the canvas image (see lib/signalImage.js for the options).
// Renders a sized box; the canvas is created inside it on mount and torn down on unmount.
export default function SignalImage({
  src,
  as: Tag = "div",
  className = "",
  label,
  decorative = false,
  cell, cellSm, focus, gContrast, gBright,
  fit, inset, invert, rest, hover, ratio, minRatio,
  ...props
}) {
  const ref = useRef(null);
  const url = asset(src);
  const opts = JSON.stringify({
    src: url, cell, cellSm, focus, gContrast, gBright,
    fit, inset, invert, rest, hover, ratio, minRatio,
  });

  useEffect(() => {
    if (!ref.current || !url) return undefined;
    const s = new Signal(ref.current, JSON.parse(opts));
    return () => s.destroy();
  }, [opts, url]);

  const a11y = Tag === "button" ? {} : decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label };
  return <Tag ref={ref} className={`dither ${className}`} data-signal="" {...a11y} {...props} />;
}
