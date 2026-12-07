"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

const film = "/film/stone-edit.mp4";

export default function CampaignHero({ children }: { children: ReactNode }) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function applyPreference() {
      if (!video) return;
      if (motion.matches) video.pause();
      else {
        if (!video.getAttribute("src")) video.src = film;
        void video.play().catch(() => {});
      }
    }
    applyPreference();
    motion.addEventListener("change", applyPreference);
    return () => motion.removeEventListener("change", applyPreference);
  }, []);

  return (
    <section className="campaign" aria-labelledby="store-title">
      <video ref={player} muted loop playsInline preload="none" poster="/film/stone-edit.webp" aria-hidden="true"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setUnavailable(true)} />
      <div className="campaign-shade" />
      <div className="wrap campaign-caption">
        <h1 id="store-title">Wholesale jewellery</h1>
        {children}
      </div>
      {!unavailable && <button type="button" className="film-control" aria-label={playing ? "Pause background video" : "Play background video"} onClick={() => {
        const video = player.current;
        if (!video) return;
        if (video.paused) {
          if (!video.getAttribute("src")) video.src = film;
          void video.play().catch(() => {});
        } else video.pause();
      }}><Icon name={playing ? "pause" : "play"} className="size-4" /></button>}
    </section>
  );
}
