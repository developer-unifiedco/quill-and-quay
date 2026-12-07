"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

export default function CatalogueRail({ id, title, layout, children }: {
  id: string; title: string; layout: string; children: ReactNode;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    function measure() {
      if (track) setEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1 });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    track.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => { observer.disconnect(); track.removeEventListener("scroll", measure); };
  }, []);
  function move(direction: number) {
    const track = rail.current;
    if (track) track.scrollBy({ left: direction * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return (
    <section className="wrap market-section" id={id} aria-labelledby={id + "-title"}>
      <div className="rail-heading">
        <h2 id={id + "-title"} className="market-heading">{title}</h2>
        <div className="rail-arrows">
          {(["left", "right"] as const).map((side) => <button key={side} type="button" aria-label={(side === "left" ? "Previous" : "Next") + " items in " + title} aria-controls={id + "-items"} disabled={side === "left" ? edges.start : edges.end} onClick={() => move(side === "left" ? -1 : 1)}><Icon name={side} className="size-4" /></button>)}
        </div>
      </div>
      <div className={"catalogue-rail " + layout} ref={rail} id={id + "-items"}>{children}</div>
    </section>
  );
}
