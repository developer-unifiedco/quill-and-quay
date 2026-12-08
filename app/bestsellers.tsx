import Image from "next/image";
import type { MouseEvent } from "react";
import CatalogueRail from "./catalogue-rail";
import { products, jewelleryImage } from "./catalogue";
import { departments, departmentUrl } from "./departments";
import { Icon } from "./icons";

type Pick = {
  name: string;
  department: string;
  image: string;
  price: number;
  unit: "piece" | "set" | "pair";
};

const hoops = products.find((product) => product.id === "dome-hoops")!;
const picks: Pick[] = [
  { name: "Classic Black Kit-Cat Clock", department: "home-decor", image: "/bestsellers/kit-cat-clock.webp", price: 1495, unit: "piece" },
  { name: "Butter Yellow Mock-Neck Sweatshirt", department: "fashion", image: "/bestsellers/butter-yellow-fleece.webp", price: 745, unit: "piece" },
  { name: "Pink Racer 62 Wooden Car", department: "wooden-toys", image: "/bestsellers/pink-racer.webp", price: 395, unit: "piece" },
  { name: "Teal Checkerboard Tote", department: "tote-bags", image: "/bestsellers/checkerboard-tote.webp", price: 345, unit: "piece" },
  { name: hoops.name, department: "jewellery", image: jewelleryImage(hoops.id), price: hoops.previewPriceINR, unit: "pair" },
  { name: "Wooden Dominoes Set", department: "wooden-toys", image: "/featured-brands/letoyvan.webp", price: 475, unit: "set" },
  { name: "Textured Zip-Front Jacket", department: "fashion", image: "/bestsellers/textured-jacket.webp", price: 895, unit: "piece" },
  { name: "Let Us Pray Challenge Chart", department: "home-decor", image: "/bestsellers/challenge-chart.webp", price: 195, unit: "piece" },
  { name: "Joyful Canvas Tote", department: "tote-bags", image: "/featured-brands/alphabet.webp", price: 295, unit: "piece" },
];

export default function Bestsellers({ currency, onBrowse }: {
  currency: Intl.NumberFormat;
  onBrowse: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <CatalogueRail id="bestsellers" title="Bestsellers you might like" layout="bestseller-track">
      {picks.map((item) => {
        const department = departments.find(({ id }) => id === item.department)!;
        const href = item.department === "jewellery" ? "/?category=earrings#catalogue" : departmentUrl(department);
        return (
          <article key={item.name} className="product-card min-w-0">
            <div className="product-image relative aspect-square overflow-hidden">
              <Image fill src={item.image} alt={item.name} sizes="(max-width: 639px) 65vw, (max-width: 1023px) 30vw, 16vw" className="object-cover" />
              <span className="product-badge">Bestseller</span>
            </div>
            <div className="product-copy">
              <p className="product-price" title="Illustrative wholesale price"><strong>{currency.format(item.price)}</strong> / {item.unit}</p>
              <h3 className="truncate" title={item.name}>{item.name}</h3>
              <p className="text-sm text-neutral-600">Min. order 50 {item.unit}s</p>
              <a className="detail-link" href={href} onClick={onBrowse}>Shop {department.name.toLowerCase()} <Icon name="arrow" className="size-3" /></a>
            </div>
          </article>
        );
      })}
    </CatalogueRail>
  );
}
