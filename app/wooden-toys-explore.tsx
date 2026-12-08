import Image from "next/image";
import type { MouseEvent } from "react";
import { collectionUrl, departments, departmentUrl } from "./departments";
import { Icon } from "./icons";

const toys = departments.find(({ id }) => id === "wooden-toys")!;
const featuredCollections = [
  { name: "Counting toys", photo: "counting" },
  { name: "Dollhouses", photo: "dollhouse" },
  { name: "Racing cars", photo: "racer" },
  { name: "Play kitchens", photo: "kitchens" },
  { name: "Musical toys", photo: "musical" },
  { name: "Wooden trains", photo: "trains" },
  { name: "Dominoes", photo: "dominoes" },
];

export default function WoodenToysExplore({ onBrowse }: {
  onBrowse: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <section id="wooden-toys" className="toy-explore" aria-labelledby="wooden-toys-title">
      <header className="explore-heading">
        <h2 id="wooden-toys-title" className="market-heading">A world of wooden play</h2>
        <a className="explore-button" href={departmentUrl(toys, "all")} onClick={onBrowse} aria-label="View all wooden toys">View all <Icon name="arrow" className="size-4" /></a>
      </header>
      <ul className="toy-shelf">
        {featuredCollections.map(({ name, photo }) => (
          <li key={name}>
            <a href={collectionUrl(toys, name)} onClick={onBrowse}>
              <span className="toy-photo">
                <Image fill src={`/wooden-toys/${photo}.webp`} alt="" sizes="(max-width: 479px) 29vw, (max-width: 899px) 23vw, 14vw" className="object-contain" />
              </span>
              <span>{name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
