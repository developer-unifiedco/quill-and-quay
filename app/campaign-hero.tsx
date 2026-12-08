import type { ReactNode } from "react";

export default function CampaignHero({ children }: { children: ReactNode }) {
  return (
    <section className="campaign" aria-labelledby="store-title">
      <video
        className="campaign-player"
        src="/film/7679420-hd_1366_720_25fps.mp4"
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
      />
      <div className="campaign-shade" />
      <div className="wrap campaign-caption">
        <h1 id="store-title">The best selection of brands for your store, all in one place</h1>
        {children}
      </div>
    </section>
  );
}
