import Image from "next/image";
import type { MouseEvent } from "react";
import { collectionUrl, departments, departmentUrl } from "./departments";
import { Icon } from "./icons";

const fashion = departments.find(({ id }) => id === "fashion")!;
const collections = [
  {
    title: "Womenswear",
    categories: [
      { name: "Midi dresses", photo: "print-dress" },
      { name: "Padded jackets", photo: "quilted-jacket" },
      { name: "Printed shirts", photo: "printed-shirts" },
      { name: "Scarves", photo: "scarves" },
    ],
  },
  {
    title: "Menswear",
    categories: [
      { name: "Knitwear", photo: "knit-jumper" },
      { name: "Overshirts", photo: "cord-shirt" },
      { name: "T-shirts", photo: "tees" },
      { name: "Trousers", photo: "trousers" },
    ],
  },
];

export default function FashionExplore({ onBrowse }: {
  onBrowse: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <section id="fashion" className="fashion-explore" aria-labelledby="fashion-title">
      <header className="explore-heading">
        <h2 id="fashion-title" className="market-heading">The everyday wardrobe</h2>
        <a className="explore-button" href={departmentUrl(fashion, "all")} onClick={onBrowse} aria-label="View all fashion">View all <Icon name="arrow" className="size-4" /></a>
      </header>
      <div className="fashion-looks">
        {collections.map(({ title, categories }) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul className="fashion-portraits">
              {categories.map(({ name, photo }) => (
                <li key={name}>
                  <a className="block" href={collectionUrl(fashion, name)} onClick={onBrowse}>
                    <span className="fashion-frame">
                      <Image fill src={`/fashion/${photo}.webp`} alt="" sizes="(max-width: 599px) 46vw, (max-width: 1099px) 23vw, 12vw" className="object-cover object-top" />
                    </span>
                    <span className="flex min-h-10 items-center justify-between gap-1">{name}<Icon name="arrow" className="size-3 shrink-0" /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
