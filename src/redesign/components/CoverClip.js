import { useEffect, useState } from "react";

// A short silent clip that plays over a card's cover while the card is pointed at with a mouse
// or focused from the keyboard. Nothing downloads until then, and it stays off for reduced
// motion, data saver and small screens, where the cover is hidden.
const allowed = () =>
  window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches && !navigator.connection?.saveData;

export function useHoverClip() {
  const [on, setOn] = useState(false);
  const [wanted, setWanted] = useState(false);
  // Wait a moment, so sweeping the pointer across the page downloads nothing.
  useEffect(() => {
    const t = setTimeout(() => setOn(wanted), wanted ? 120 : 0);
    return () => clearTimeout(t);
  }, [wanted]);
  return [on, {
    onPointerEnter: (e) => e.pointerType === "mouse" && setWanted(allowed()),
    onPointerLeave: () => setWanted(false),
    onFocus: (e) => e.target.matches(":focus-visible") && setWanted(allowed()),
    onBlur: () => setWanted(false),
  }];
}

export default function CoverClip({ id, on }) {
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (on) return setMounted(true);
    setPlaying(false);
    const t = setTimeout(() => setMounted(false), 350); // after the fade out
    return () => clearTimeout(t);
  }, [on]);
  if (!mounted) return null;
  return (
    <video
      className={`card-clip${on && playing ? " on" : ""}`}
      src={`${process.env.PUBLIC_URL}/clips/${id}.mp4`}
      autoPlay muted loop playsInline disablePictureInPicture
      aria-hidden="true" tabIndex={-1}
      onPlaying={() => setPlaying(true)}
    />
  );
}
