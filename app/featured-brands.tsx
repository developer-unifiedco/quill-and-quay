"use client";

import Image from "next/image";
import { type MouseEvent } from "react";
import { collectionUrl, departments, departmentUrl, type Department } from "./departments";

type Props = {
  department: Department;
  collection: string;
  onBrowse: (event: MouseEvent<HTMLAnchorElement>, scroll?: boolean) => void;
};

export default function FeaturedBrands({ department, collection, onBrowse }: Props) {
  const filtered = department.makers.filter((maker) => maker.collections.includes(collection));
  const makers = filtered.length ? filtered : department.makers;
  const expanded = collection === "all" || filtered.length > 0;
  return (
    <section id="featured-brands" className="brands-section" aria-labelledby="brand-heading" tabIndex={-1}>
      <h2 id="brand-heading">Featured brands</h2>
      <div className="brands-toolbar">
        <div role="tablist" aria-label="Featured brand collections" className="brand-tabs" onKeyDown={(event) => {
          const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('[role="tab"]'));
          const index = tabs.indexOf(document.activeElement as HTMLAnchorElement);
          if (index < 0) return;
          const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          tabs[next].focus();
          tabs[next].click();
        }}>
          {departments.map((item) => <a key={item.id} role="tab" id={"brand-tab-" + item.id} aria-controls="brand-panel" tabIndex={item.id === department.id ? 0 : -1} href={departmentUrl(item)} aria-selected={item.id === department.id} onClick={(event) => onBrowse(event, false)}>{item.name}</a>)}
        </div>
        <a className="shop-department" href={department.id === "jewellery" ? "/#catalogue" : departmentUrl(department, expanded ? undefined : "all")} onClick={(event) => onBrowse(event, false)}>
          {expanded ? "Featured " : "Shop all "}{department.name.toLowerCase()}
        </a>
      </div>
      <div role="tabpanel" id="brand-panel" aria-labelledby={"brand-tab-" + department.id}>
      {expanded && <div className="collection-picker" aria-label={department.name + " subcollections"}>
        {department.makers.map((maker) => <div key={maker.name}><h3>{maker.group}</h3>{maker.collections.map((name) =>
          <a key={name} href={collectionUrl(department, name)} aria-current={collection === name ? "true" : undefined} onClick={(event) => onBrowse(event, false)}>{name}</a>)}</div>)}
      </div>}
      <div className="brand-cards" aria-label={department.name + " brands"}>
        {makers.map((maker) => <a key={maker.name} className="brand-card" href={maker.href} onClick={maker.href.startsWith("/") ? (event) => onBrowse(event) : undefined}>
          <span className="relative block aspect-square overflow-hidden"><Image fill sizes="(max-width: 639px) 44vw, (max-width: 1023px) 24vw, 16vw" src={maker.photo} alt="" className="object-cover" /></span>
          <strong>{maker.name}</strong><span>{maker.caption}</span>
        </a>)}
      </div>
      </div>
    </section>
  );
}
