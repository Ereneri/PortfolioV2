import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

// Single-choice filters on one line. "All" stays put; the rest swipe, or page with the arrows,
// which only appear when there is more than fits. items: [[name, count], ...]
export default function FilterCarousel({ label, items, value, onChange }) {
  const strip = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  useEffect(() => {
    const el = strip.current;
    const update = () => {
      const left = el.scrollLeft > 1, right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    document.fonts?.ready.then(update);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [items]);

  const page = (dir) => strip.current.scrollBy({ left: dir * strip.current.clientWidth * 0.8 });
  const pick = (name) => (e) => {
    onChange(name);
    e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
  };

  return (
    <div className="filters" role="group" aria-label={label}>
      <button type="button" className="fchip" aria-pressed={!value} onClick={() => onChange(null)}>All</button>
      <div ref={strip} className="filter-strip" data-left={more.left} data-right={more.right}>
        {items.map(([name, count]) => (
          <button key={name} type="button" className="fchip" aria-pressed={value === name} onClick={pick(name)}>
            {name} <span className="t-meta">{count}</span>
          </button>
        ))}
      </div>
      {(more.left || more.right) && (
        <div className="filter-nav">
          <button type="button" className="icon-btn" aria-label="Previous filters" aria-disabled={!more.left} onClick={() => page(-1)}><CaretLeft aria-hidden="true" /></button>
          <button type="button" className="icon-btn" aria-label="More filters" aria-disabled={!more.right} onClick={() => page(1)}><CaretRight aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
