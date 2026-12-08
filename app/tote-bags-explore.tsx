import Image from "next/image";
import type { MouseEvent } from "react";
import { collectionUrl, departmentUrl, departments } from "./departments";
import { Icon } from "./icons";

const totes = departments.find(({ id }) => id === "tote-bags")!;
const collections = [
  { name: "Geometric prints", photo: "geometric" },
  { name: "Mini totes", photo: "mini" },
  { name: "Museum editions", photo: "museum" },
  { name: "Commuter totes", photo: "commuter" },
  { name: "Slogan totes", photo: "slogan" },
  { name: "Landscape prints", photo: "landscape" },
  { name: "Canvas shoppers", photo: "canvas" },
  { name: "Oversized shoppers", photo: "oversized" },
  { name: "Zip-top totes", photo: "zip-top" },
];

export default function ToteBagsExplore({ onBrowse }: {
  onBrowse: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <section id="tote-bags" className="tote-explore" aria-labelledby="tote-title">
      <header className="explore-heading">
        <h2 id="tote-title" className="market-heading">Totes for every errand</h2>
        <a className="explore-button" href={departmentUrl(totes, "all")} onClick={onBrowse} aria-label="View all tote bags">View all <Icon name="arrow" className="size-4" /></a>
      </header>
      <ul className="tote-grid">
        {collections.map(({ name, photo }, index) => {
          const maker = totes.makers.find((item) => item.collections.includes(name))!;
          const initials = maker.name === "LOQI" ? "LOQI" : maker.name.split(" ").map((word) => word[0]).join("");
          return (
            <li key={name}>
              <a className="tote-card" href={collectionUrl(totes, name)} onClick={onBrowse}>
                <span className="tote-picture">
                  <Image fill src={`/tote-bags/${photo}.webp`} alt="" className="object-cover" sizes={index === 0 ? "(max-width: 639px) 94vw, (max-width: 999px) 48vw, 33vw" : "(max-width: 639px) 46vw, (max-width: 999px) 23vw, 16vw"} />
                  <span className="tote-mark" aria-hidden="true">{initials}</span>
                </span>
                <span className="tote-caption">
                  <span className="block font-medium">{name}</span>
                  <span className="text-neutral-600">{maker.name} · Min. 50 pieces</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
