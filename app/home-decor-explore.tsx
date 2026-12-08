import Image from "next/image";
import type { MouseEvent } from "react";
import { collectionUrl, departments, departmentUrl } from "./departments";
import { Icon } from "./icons";

const home = departments.find(({ id }) => id === "home-decor")!;
const picks = [
  { name: "Twist candle", collection: "Sculptural candles", image: "54-celsius", price: 495 },
  { name: "Stemmed cocktail glass", collection: "Cocktail glasses", image: "sophie-lou-jacobsen", price: 625 },
  { name: "Woven accent chair", collection: "Accent chairs", image: "bazar-bizar", price: 5495 },
  { name: "Amber glass tumbler", collection: "Glassware", image: "yield", price: 325 },
];

export default function HomeDecorExplore({ onBrowse, currency }: {
  onBrowse: (event: MouseEvent<HTMLAnchorElement>) => void;
  currency: Intl.NumberFormat;
}) {
  return (
    <section id="home-decor" className="home-decor-explore" aria-labelledby="home-decor-title">
      <header className="explore-heading">
        <h2 id="home-decor-title" className="market-heading">Home, room by room</h2>
        <a className="explore-button" href={departmentUrl(home, "all")} onClick={onBrowse} aria-label="View all home decor">View all <Icon name="arrow" className="size-4" /></a>
      </header>
      <div className="decor-spread">
        <div className="decor-directory">
          {home.makers.map((maker) => (
            <div key={maker.group} className="decor-family">
              <h3>{maker.group}</h3>
              <ul>
                {maker.collections.map((name) => <li key={name}><a href={collectionUrl(home, name)} onClick={onBrowse}>{name}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="decor-photographs">
          <div><Image fill src="/departments/home-decor-bench.webp" alt="A timber bench in a sunlit alcove" sizes="(max-width: 767px) 60vw, 32vw" className="object-cover object-[50%_66%]" /></div>
          <div><Image fill src="/departments/home-decor-shells.webp" alt="A detail of overlapping translucent shell discs" sizes="(max-width: 767px) 32vw, 17vw" className="object-cover" /></div>
        </div>
      </div>
      <section aria-labelledby="home-decor-products" className="decor-picks">
        <h3 id="home-decor-products">Top home decor products</h3>
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
          {picks.map((item) => (
            <li key={item.name}>
              <a className="flex items-center gap-3" href={collectionUrl(home, item.collection)} onClick={onBrowse}>
                <Image width={72} height={72} src={`/featured-brands/${item.image}.webp`} alt="" className="size-16 rounded-sm object-cover" />
                <span>
                  <span className="block font-medium">{item.name}</span>
                  <span className="block" title="Illustrative wholesale price">{currency.format(item.price)} / piece</span>
                  <span className="text-xs text-neutral-600">Min. order 50 pieces</span>
                  <span className="sr-only">. Browse {item.collection.toLowerCase()}.</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
