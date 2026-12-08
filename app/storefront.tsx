"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { categories, categoryName, edits, jewelleryImage, products, styles, type Product } from "./catalogue";
import FashionExplore from "./fashion-explore";
import ToteBagsExplore from "./tote-bags-explore";
import WoodenToysExplore from "./wooden-toys-explore";
import Bestsellers from "./bestsellers";
import { collectionUrl, departments, departmentUrl } from "./departments";
import FeaturedBrands from "./featured-brands";
import CampaignHero from "./campaign-hero";
import HomeDecorExplore from "./home-decor-explore";
import { Icon } from "./icons";

const exploreSections: Record<string, string | undefined> = { jewellery: "#jewellery", "home-decor": "#home-decor", fashion: "#fashion", "wooden-toys": "#wooden-toys", "tote-bags": "#tote-bags" };
const pageSize = 12;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const topJewelleryIds = ["green-set", "dome-hoops", "pearl-pendant", "green-signet", "gold-cuff", "rose-set"];
const topJewellery = topJewelleryIds.flatMap((id) => products.find((product) => product.id === id) ?? []);
const categoryOptions = [{ value: "all", label: "All categories" }, ...categories.map(({ id, name }) => ({ value: id, label: name }))];
const styleTiles = [
  { id: "hoops", name: "Hoops", image: "dome-hoops" },
  { id: "pendants", name: "Pendants", image: "pearl-pendant", position: "50% 77%" },
  { id: "signets", name: "Signet rings", image: "green-signet" },
  { id: "drops", name: "Drop earrings", image: "pearl-drops" },
  { id: "chains", name: "Links & chains", image: "gold-link-necklace" },
  { id: "cuffs", name: "Cuffs", image: "gold-cuff" },
  { id: "studs", name: "Stud earrings", image: "disc-studs" },
  { id: "stone", name: "Stone jewellery", image: "aqua-set" },
  { id: "bands", name: "Bands", image: "ripple-ring" },
];
const shopIdeas = [
  {
    title: "Set the table",
    image: "/featured-brands/sophie-lou-jacobsen.webp",
    copy: "Start with a pair of coloured glasses. Add a low candleholder and leave space between the pieces so shoppers can pick them up.",
    departments: ["home-decor"],
  },
  {
    title: "Make room for play",
    image: "/featured-brands/tenderleaf.webp",
    copy: "Arrange wooden play food as a little market stall. A few pieces outside their boxes let families see the scale and finish.",
    departments: ["wooden-toys"],
  },
  {
    title: "Put an outfit together",
    image: "/departments/tote-bags.webp",
    copy: "Pair a textured knit with a printed tote, then add a simple chain or a pair of hoops to finish the display.",
    departments: ["fashion", "tote-bags", "jewellery"],
  },
];
const squareSets = products.filter((item) => item.category === "sets");
const setColours: Record<string, string> = { "rose-set": "#dbc6c1", "onyx-set": "#28262a", "green-set": "#316952", "violet-set": "#8b729d", "carnelian-set": "#b14e45", "aqua-set": "#b9d5ce" };
const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "name-asc", label: "Name, A to Z" },
  { value: "name-desc", label: "Name, Z to A" },
];
const styleOptions = [
  { value: "all", label: "All styles" },
  ...styles.map((style) => ({ value: style.id, label: style.name })),
];
const defaultFilters = { category: "", style: "", query: "", sort: "featured", page: 1 };
type Filters = typeof defaultFilters;

function subscribeToUrl(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("hashchange", callback);
  window.addEventListener("cataloguechange", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("cataloguechange", callback);
  };
}

function readFilters(search: string): Filters {
  const params = new URLSearchParams(search);
  const category = categories.find(({ id }) => id === params.get("category"));
  const style = styles.find(({ id }) => id === params.get("style"));
  const sort = sortOptions.find(({ value }) => value === params.get("sort"));
  const page = Number(params.get("page"));
  return {
    category: category?.id ?? "",
    style: style?.id ?? "",
    query: (params.get("q") ?? "").trim().slice(0, 100),
    sort: sort?.value ?? "featured",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

function catalogueUrl({ category, style, query, sort, page }: Filters) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (style) params.set("style", style);
  if (query) params.set("q", query);
  if (sort !== "featured") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  return `/${params.size ? `?${params}` : ""}#catalogue`;
}

function browseUrl(filters: Partial<Filters> = {}) {
  return catalogueUrl({ ...defaultFilters, ...filters });
}

function useShortlist() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    function load() {
      try {
        const parsed: unknown = JSON.parse(localStorage.getItem("quill-shortlist") ?? "[]");
        setIds(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string" && products.some((product) => product.id === id)) : []);
      } catch {
        setIds([]);
      }
    }
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  function toggle(id: string) {
    const updated = ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id];
    setIds(updated);
    try {
      localStorage.setItem("quill-shortlist", JSON.stringify(updated));
    } catch {
      // The shortlist still works for this visit when storage is unavailable.
    }
  }
  return { ids, toggle };
}

function Brand({ onHome, preload = false }: { onHome: () => void; preload?: boolean }) {
  return (
    <Link href="/" className="wordmark inline-flex w-fit flex-col items-center justify-center" aria-label="Quill & Quay home" onNavigate={(event) => {
      event.preventDefault();
      onHome();
    }}>
      <Image src="/brand/quill-mark.webp" alt="" width={54} height={50} className="wordmark-image" preload={preload} />
      <span>Quill &amp; Quay</span>
    </Link>
  );
}

function CatalogueSelect({ label, items, value, onChange }: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="catalogue-select">
      <Select items={items} value={value || "all"} onValueChange={(next) => onChange(next === "all" ? "" : next ?? "")}>
        <SelectLabel className="sr-only">{label}</SelectLabel>
        <SelectTrigger className="select-trigger">
          <span className="text-muted">{label}</span>
          <SelectValue />
          <Icon name="down" className="size-3.5" />
        </SelectTrigger>
        <SelectContent className="select-list">
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="select-option">
              {item.label}
              <SelectItemIndicator><Icon name="check" className="size-4" /></SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ProductPrice({ product }: { product: Product }) {
  const unit = product.category === "sets" ? "set" : product.category === "earrings" ? "pair" : "piece";
  return <span className="product-price" title="Illustrative wholesale price"><strong>{currency.format(product.previewPriceINR)}</strong> / {unit} <span>· Min. order 50 {unit}s</span></span>;
}

function ProductCard({ product, saved, onSave, onOpen }: {
  product: Product; saved: boolean; onSave: () => void; onOpen: (item: Product) => void;
}) {
  return (
    <article className="product-card relative min-w-0">
      <button type="button" className="product-image relative block w-full aspect-square overflow-hidden" aria-label={`View ${product.name}`} onClick={() => onOpen(product)}>
        <Image fill sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, (max-width: 1199px) 23vw, 16vw" src={jewelleryImage(product.id)} alt="" style={{ objectPosition: product.position }} className="object-cover" />
        {product.sample && <span className="product-badge">Sample</span>}
      </button>
      <div className="product-copy">
        {product.category === "sets" && <div className="colour-options" aria-label="Matching set colours">
          {squareSets.map((item) => <button key={item.id} type="button" title={item.tone} aria-label={`View ${item.name}`} onClick={() => onOpen(item)}><span style={{ background: setColours[item.id] }} /></button>)}
        </div>}
        <ProductPrice product={product} />
        <h3><button type="button" title={product.name} onClick={() => onOpen(product)}>{product.name}</button></h3>
        <a href="#trade" className="product-maker">Quill &amp; Quay</a>
        <button type="button" className="detail-link" onClick={() => onOpen(product)}>Wholesale details <Icon name="arrow" className="size-3" /></button>
      </div>
      <button type="button" aria-label={`Save ${product.name}`} aria-pressed={saved} onClick={onSave} className="save-button icon-button"><Icon name="heart" /></button>
    </article>
  );
}

type Panel = "shop" | "search";
type DialogContent = { kind: "filters" } | { kind: "shortlist" } | { kind: "product"; product: Product };

export default function Storefront() {
  const location = useSyncExternalStore(subscribeToUrl, () => window.location.search + window.location.hash, () => "");
  const [search, anchor] = location.split("#");
  const showCatalogue = anchor === "catalogue";
  const filters = readFilters(search);
  const [panel, setPanel] = useState<Panel | null>(null);
  const params = new URLSearchParams(search);
  const activeDepartment = departments.find((department) => department.id === params.get("department")) ?? departments[0];
  const [menuId, setMenuId] = useState(departments[0].id);
  const menu = departments.find((department) => department.id === menuId) ?? departments[0];
  const hoverMenu = useRef(false);
  const [query, setQuery] = useState("");
  const [showCategoryDirectory, setShowCategoryDirectory] = useState(false);
  const [activeDialog, setActiveDialog] = useState<DialogContent | null>(null);
  const [draft, setDraft] = useState<Filters>(defaultFilters);
  const shortlist = useShortlist();
  const header = useRef<HTMLElement>(null);
  const panelTrigger = useRef<HTMLButtonElement>(null);
  const panelContent = useRef<HTMLDivElement>(null);
  const catalogueHeading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const terms = filters.query.toLocaleLowerCase("en").split(/\s+/).filter(Boolean);
  const matching = products.filter((product) => {
    const searchable = [product.name, product.tone, product.description, categoryName(product.category), ...product.styles].join(" ").toLowerCase();
    return (
      (!filters.category || product.category === filters.category) &&
      (!filters.style || product.styles.some((style) => style === filters.style)) &&
      terms.every((term) => searchable.includes(term))
    );
  });
  if (filters.sort !== "featured") {
    matching.sort((a, b) => filters.sort === "name-asc" ? a.name.localeCompare(b.name, "en") : b.name.localeCompare(a.name, "en"));
  }
  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const page = Math.min(filters.page, totalPages);
  const visible = matching.slice((page - 1) * pageSize, page * pageSize);
  const savedProducts = shortlist.ids.flatMap((id) => products.find((product) => product.id === id) ?? []);
  const hasFilters = !!(filters.category || filters.style || filters.query);

  useEffect(() => {
    if (!panel) return;
    if (panel === "search") panelContent.current?.querySelector("input")?.focus();
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setPanel(null);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setPanel(null);
      panelTrigger.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", onEscape);
    };
  }, [panel]);

  useEffect(() => {
    if (activeDialog && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [activeDialog]);

  useEffect(() => {
    if (showCatalogue) catalogueHeading.current?.scrollIntoView({ block: "start" });
  }, [showCatalogue]);

  function togglePanel(next: Panel, event: MouseEvent<HTMLButtonElement>) {
    panelTrigger.current = event.currentTarget;
    hoverMenu.current = false;
    setMenuId(activeDepartment.id);
    if (next === "search" && panel !== "search") setQuery(filters.query);
    if (next === "shop" && panel !== "shop" && event.detail === 0) {
      requestAnimationFrame(() => panelContent.current?.querySelector("a")?.focus());
    }
    setPanel(panel === next ? null : next);
  }

  function showCategories(id: string, trigger: HTMLButtonElement, hover: boolean, keyboard = false) {
    hoverMenu.current = hover;
    panelTrigger.current = trigger;
    setMenuId(id);
    setPanel("shop");
    if (keyboard) requestAnimationFrame(() => panelContent.current?.querySelector("a")?.focus());
  }

  function goToCatalogue(url: string, focusHeading: boolean) {
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event("cataloguechange"));
    if (!focusHeading) return;
    setPanel(null);
    window.requestAnimationFrame(() => {
      catalogueHeading.current?.focus({ preventScroll: true });
      catalogueHeading.current?.scrollIntoView({ block: "start" });
    });
  }

  function onCatalogueLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    goToCatalogue(event.currentTarget.getAttribute("href") ?? browseUrl(), true);
  }

  function goToCollection(url: string, scroll = true) {
    if (url.endsWith("#catalogue")) {
      goToCatalogue(url, true);
      return;
    }
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event("cataloguechange"));
    setPanel(null);
    if (scroll) requestAnimationFrame(() => {
      const section = document.getElementById("featured-brands");
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ block: "start" });
    });
  }

  function onCollectionLink(event: MouseEvent<HTMLAnchorElement>, scroll = true) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    goToCollection(event.currentTarget.getAttribute("href") ?? departmentUrl(departments[0]), scroll);
  }

  function goHome() {
    setPanel(null);
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("cataloguechange"));
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header ref={header} className="site-header relative z-30 bg-paper" onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && hoverMenu.current) setPanel(null);
      }} onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
      }}>
        <div className="wrap masthead grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-1">
            <button type="button" className="mobile-menu icon-button lg:hidden" aria-label="Browse departments" aria-expanded={panel === "shop"} aria-controls={panel === "shop" ? "store-panel" : undefined} onClick={(event) => togglePanel("shop", event)}>
              <Icon name={panel === "shop" ? "close" : "menu"} />
            </button>
            <button type="button" className="icon-button gap-2.5 lg:w-auto lg:px-2.5" aria-label="Search collections and jewellery" aria-expanded={panel === "search"} aria-controls={panel === "search" ? "store-panel" : undefined} onClick={(event) => togglePanel("search", event)}>
              <Icon name="search" />
              <span className="hidden text-sm lg:inline">Search</span>
            </button>
          </div>
          <Brand onHome={goHome} preload />
          <div className="flex items-center gap-5 justify-self-end">
            <a className="mast-utility hidden lg:inline" href="#trade" onClick={() => setPanel(null)}>For retailers</a>
            <button type="button" className="icon-button gap-2 lg:w-auto lg:px-2.5" aria-label={`Open shortlist, ${shortlist.ids.length} saved`} onClick={() => { setPanel(null); setActiveDialog({ kind: "shortlist" }); }}>
              <Icon name="heart" />
              <span className="hidden text-sm lg:inline">Shortlist</span>
              {shortlist.ids.length > 0 && <span aria-hidden="true" className="shortlist-count">{shortlist.ids.length}</span>}
            </button>
          </div>
        </div>
        <nav aria-label="Main navigation" className="hidden lg:block">
          <div className="wrap flex items-center justify-center gap-x-8 xl:gap-x-11">
            {departments.map((category) => (
              <button key={category.id} type="button" className="nav-link"
                aria-expanded={panel === "shop" && menuId === category.id}
                aria-controls={panel === "shop" ? "store-panel" : undefined}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") showCategories(category.id, event.currentTarget, true); }}
                onClick={(event) => {
                  if (event.detail && !hoverMenu.current && panel === "shop" && menuId === category.id) setPanel(null);
                  else showCategories(category.id, event.currentTarget, event.detail > 0 && hoverMenu.current, event.detail === 0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    showCategories(category.id, event.currentTarget, false, true);
                  }
                }}>{category.name}</button>
            ))}
          </div>
        </nav>
        {panel && (
          <div id="store-panel" ref={panelContent} className="header-panel">
            {panel === "shop" ? (
              <nav className="wrap department-menu" aria-label={menu.name + " menu"}>
                <div className="mobile-departments">{departments.map((item) =>
                  <button key={item.id} type="button" aria-pressed={item.id === menu.id} onClick={() => setMenuId(item.id)}>{item.name}</button>
                )}</div>
                <div className="department-columns">
                  {menu.makers.map((maker) => <div key={maker.name}>
                    <h2 className="menu-heading">{maker.group}</h2>
                    {maker.collections.map((name) => <a key={name} href={collectionUrl(menu, name)} onClick={onCollectionLink}>{name}</a>)}
                  </div>)}
                  <a className="department-feature" href={departmentUrl(menu)} onClick={onCollectionLink}>
                    <span className="relative block overflow-hidden"><Image fill sizes="260px" src={menu.makers[0].photo} alt="" className="object-cover" /></span>
                    Featured {menu.name.toLowerCase()} brands <Icon name="arrow" className="size-4" />
                  </a>
                </div>
                <a className="department-all" href={menu.id === "jewellery" ? browseUrl() : departmentUrl(menu, "all")} onClick={onCollectionLink}>Shop all {menu.name.toLowerCase()} <Icon name="arrow" className="size-4" /></a>
              </nav>
            ) : (
              <div className="wrap max-w-3xl py-6 sm:py-9">
                <form role="search" className="search-form flex items-center gap-3" onSubmit={(event) => {
                  event.preventDefault();
                  const term = query.trim().toLowerCase();
                  for (const department of departments) {
                    if (department.name.toLowerCase() === term) return goToCollection(departmentUrl(department, "all"));
                    for (const maker of department.makers) {
                      const collection = maker.collections.find((name) => name.toLowerCase() === term);
                      if (collection) return goToCollection(collectionUrl(department, collection));
                      if (maker.name.toLowerCase() === term) return goToCollection(departmentUrl(department, maker.collections[0]));
                    }
                  }
                  goToCatalogue(browseUrl({ query: query.trim() }), true);
                }}>
                  <Icon name="search" className="ml-3 size-5 shrink-0" />
                  <label className="sr-only" htmlFor="catalogue-search">Search collections and jewellery</label>
                  <input type="search" id="catalogue-search" value={query} maxLength={100} onChange={(event) => setQuery(event.target.value)} placeholder="Search collections, brands or jewellery…" className="min-w-0 flex-1 bg-transparent py-3 outline-none" />
                  <button type="submit" className="button-primary">Search</button>
                </form>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                  <span className="text-muted">Browse</span>
                  {departments.map((item) => <a key={item.id} className="text-link min-h-9 content-center" href={departmentUrl(item)} onClick={onCollectionLink}>{item.name}</a>)}
                </div>
              </div>
            )}
          </div>
        )}
      </header>
      {panel && <div aria-hidden="true" className="panel-scrim" />}
      <main id="main">
        <CampaignHero>
          <a href="#featured-brands">Explore the collections <Icon name="arrow" className="size-4" /></a>
        </CampaignHero>
        <FeaturedBrands department={activeDepartment} collection={params.get("collection") ?? ""} onBrowse={onCollectionLink} />

        <section className="retailer-intro" aria-labelledby="retailer-intro-title">
          <div className="grid items-center gap-4 sm:grid-cols-2 sm:gap-8">
            <div>
              <h2 id="retailer-intro-title">We’re Quill &amp; Quay.</h2>
              <p className="mt-1">Wholesale for independent shops.</p>
            </div>
            <p className="max-w-prose text-base leading-relaxed">Find pieces for your shelves, from sculptural candles and wooden toys to the jewellery beside the till.</p>
          </div>
          <figure className="relative isolate mt-5 overflow-hidden sm:mt-6">
            <Image fill src="/brand/fluted-glassware.webp" sizes="(max-width: 639px) 100vw, 92vw" alt="A fluted glass wrapped in red tissue against a deep blue background." className="object-cover object-[50%_35%]" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-4 pt-8 pb-4 text-sm leading-5 sm:px-6">
              Glassware for the table
            </figcaption>
          </figure>
        </section>

        <Bestsellers currency={currency} onBrowse={onCollectionLink} />

        <section id="explore-categories" className="department-gallery" aria-labelledby="explore-categories-title">
          <header className="explore-heading">
            <h2 id="explore-categories-title" className="market-heading">The shop directory</h2>
            <button type="button" className="explore-button" aria-expanded={showCategoryDirectory} aria-controls="all-category-directory" onClick={() => setShowCategoryDirectory(!showCategoryDirectory)}>
              {showCategoryDirectory ? "Show less" : "View all"} <Icon name="down" className={showCategoryDirectory ? "size-4 rotate-180" : "size-4"} />
            </button>
          </header>
          <div id="all-category-directory" hidden={!showCategoryDirectory}>
            <div className="all-category-directory">
              {departments.map((department) => (
                <div key={department.id}>
                  <h3>{department.name}</h3>
                  <ul>
                    {department.makers.flatMap((maker) => maker.collections).map((name) => (
                      <li key={name}><a href={collectionUrl(department, name)} onClick={onCollectionLink}>{name}</a></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <ul className="department-tiles">
            {departments.map((department) => (
              <li key={department.id} className={department.id === "home-decor" ? "department-lead" : undefined}>
                <a href={exploreSections[department.id] ?? departmentUrl(department, "all")} onClick={exploreSections[department.id] ? undefined : onCollectionLink}>
                  <Image fill src={department.coverImage} alt="" sizes={department.id === "home-decor" ? "(max-width: 767px) 94vw, 40vw" : "(max-width: 767px) 46vw, 28vw"} className="object-cover" />
                  <span className="department-tile-label">{department.name}<Icon name="arrow" className="size-5 shrink-0" /></span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="jewellery" className="jewellery-explore" aria-labelledby="jewellery-title">
          <header id="category" className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <h2 id="jewellery-title" className="market-heading">At the jewellery counter</h2>
            <a href={browseUrl()} onClick={onCatalogueLink} className="explore-button" aria-label="View all jewellery">View all <Icon name="arrow" className="size-4" /></a>
          </header>
          <nav aria-label="Jewellery categories" className="jewellery-index">
            {categories.map((category) => <a key={category.id} href={browseUrl({ category: category.id })} onClick={onCatalogueLink}>{category.name}</a>)}
          </nav>
          <div id="edits" className="jewellery-lookbook">
            <a className="jewellery-cover" href={browseUrl({ category: "sets" })} onClick={onCatalogueLink}>
              <Image fill src={jewelleryImage("violet-set")} alt="" sizes="(max-width: 767px) 100vw, 35vw" className="object-cover object-center" />
              <span>Matching sets <Icon name="arrow" className="size-5" /></span>
            </a>
            <ul className="jewellery-styles">
              {styleTiles.map((style) => <li key={style.id}>
                <a href={browseUrl({ style: style.id })} onClick={onCatalogueLink}>
                  <span className="jewellery-study"><Image fill src={jewelleryImage(style.image)} alt="" sizes="(max-width: 767px) 31vw, 21vw" className="object-cover" style={{ objectPosition: style.position }} /></span>
                  <span>{style.name}</span>
                </a>
              </li>)}
            </ul>
          </div>
          <section className="jewellery-picks" aria-labelledby="top-jewellery">
            <h3 id="top-jewellery">Top jewellery products</h3>
            <ul className="jewellery-pick-list">
              {topJewellery.map((product) => <li key={product.id}>
                <button type="button" onClick={() => setActiveDialog({ kind: "product", product })}>
                  <Image src={jewelleryImage(product.id)} alt="" width={88} height={88} className="jewellery-pick-photo" style={{ objectPosition: product.position }} />
                  <span className="min-w-0">
                    <span className="block font-medium">{product.name}</span>
                    <ProductPrice product={product} />
                  </span>
                </button>
              </li>)}
            </ul>
          </section>
        </section>

        {showCatalogue && (
          <section id="catalogue" className="wrap market-section pb-12 sm:pb-16" aria-labelledby="catalogue-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="catalogue-title" ref={catalogueHeading} tabIndex={-1} className="market-heading catalogue-title">Jewellery catalogue</h2>
                <p id="results-count" className={hasFilters ? "mt-2 text-sm text-muted" : "sr-only"} role="status" aria-atomic="true">
                  {matching.length ? `Showing ${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + visible.length} of ${matching.length} pieces` : "0 pieces"}
                  {filters.query && <> for “{filters.query}”</>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {hasFilters && <a href={browseUrl()} onClick={onCatalogueLink} className="text-link text-sm">Clear filters</a>}
                <a href="#jewellery" className="explore-button">Back to jewellery</a>
              </div>
            </div>
            <div className="market-controls">
              <button type="button" className="market-filter" onClick={() => {
                setDraft(filters);
                setActiveDialog({ kind: "filters" });
              }}><Icon name="filter" className="size-4" />All filters</button>
              {edits.map((edit) => <a key={edit.id} className="market-filter" aria-current={filters.style === edit.id ? "true" : undefined}
                href={catalogueUrl({ ...filters, style: filters.style === edit.id ? "" : edit.id, page: 1 })} onClick={onCatalogueLink}>
                {{ stone: "Stone jewellery", gold: "Gold tone", pearl: "Pearls" }[edit.id]}
              </a>)}

            </div>

            {visible.length > 0 ? (
              <div aria-label="Catalogue results" className="listing-grid">
                {visible.map((product) => <ProductCard key={product.id} product={product} saved={shortlist.ids.includes(product.id)} onSave={() => shortlist.toggle(product.id)} onOpen={(item) => setActiveDialog({ kind: "product", product: item })} />)}
              </div>
            ) : (
              <div className="empty-results px-5 py-14 text-center sm:py-20">
                <h3 className="font-display text-3xl">No pieces match your search</h3>
                <p className="mx-auto mt-2.5 max-w-[39ch] text-sm text-muted">Try a product type or colour, or clear the filters to see the full catalogue.</p>
                <a href={browseUrl()} onClick={onCatalogueLink} className="button-primary mt-5 inline-flex">Clear filters</a>
              </div>
            )}

            {totalPages > 1 && (
              <nav aria-label="Catalogue pages" className="pagination mt-9 flex items-center justify-center gap-2 border-t border-line pt-6 sm:mt-11">
                {page > 1 ? <a className="page-link" aria-label="Previous page" href={catalogueUrl({ ...filters, page: page - 1 })} onClick={onCatalogueLink}><Icon name="left" className="size-4" /></a> : <button type="button" disabled className="page-link" aria-label="Previous page"><Icon name="left" className="size-4" /></button>}
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <a key={number} className="page-link" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} href={catalogueUrl({ ...filters, page: number })} onClick={onCatalogueLink}>{number}</a>
                ))}
                {page < totalPages ? <a className="page-link" aria-label="Next page" href={catalogueUrl({ ...filters, page: page + 1 })} onClick={onCatalogueLink}><Icon name="right" className="size-4" /></a> : <button type="button" disabled className="page-link" aria-label="Next page"><Icon name="right" className="size-4" /></button>}
              </nav>
            )}
          </section>
        )}

        <section className="shop-ideas" aria-labelledby="featured-title">
          <h2 id="featured-title" className="market-heading">Ideas for your shop</h2>
          <div className="mt-5 grid gap-x-6 gap-y-8 md:grid-cols-3">
            {shopIdeas.map((idea) => (
              <article key={idea.title}>
                <div className="relative aspect-[2/1] overflow-hidden rounded-sm">
                  <Image fill src={idea.image} alt="" sizes="(max-width: 767px) 94vw, 32vw" className="object-cover" />
                </div>
                <h3 className="mt-4">{idea.title}</h3>
                <p className="mt-2 max-w-prose text-sm leading-relaxed">{idea.copy}</p>
                <div className="mt-2 flex flex-wrap gap-x-5">
                  {departments.filter(({ id }) => idea.departments.includes(id)).map((department) => (
                    <a key={department.id} className="inline-flex min-h-10 items-center gap-2 text-sm" href={exploreSections[department.id] ?? departmentUrl(department, "all")} onClick={exploreSections[department.id] ? undefined : onCollectionLink}>
                      {department.name}<Icon name="arrow" className="size-3.5" />
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <HomeDecorExplore currency={currency} onBrowse={onCollectionLink} />

        <section id="trade" className="wrap wholesale-banner" aria-labelledby="trade-title">
          <div className="wholesale-message">
            <h2 id="trade-title" className="section-title">Plan your next wholesale order</h2>
            <p>Find home decor, wooden toys, tote bags, fashion and jewellery for your shop.</p>
            <a className="market-button inline-flex" href="#explore-categories">Browse all categories</a>
          </div>
          <div className="relative overflow-hidden"><Image fill src="/film/retailer-at-counter.webp" alt="A retailer helping a customer at the shop counter" sizes="(max-width: 639px) 100vw, 45vw" className="object-cover" /></div>
        </section>

        <FashionExplore onBrowse={onCollectionLink} />
        <WoodenToysExplore onBrowse={onCollectionLink} />
        <ToteBagsExplore onBrowse={onCollectionLink} />

        <section className="wrap wholesale-banner buying-guide" id="trade-faq">
          <div className="wholesale-message">
            <h2 className="section-title">A guide to wholesale ordering</h2>
            <p>Each product lists its wholesale price and selling unit. Order at least 50 units of the design you choose.</p>
            <p className="pricing-note">Prices in this preview are illustrative and shown in Indian rupees.</p>
          </div>
          <div className="grid grid-cols-3 gap-1 overflow-hidden" aria-hidden="true">
            {["home-decor", "wooden-toys", "fashion"].map((department) => (
              <div key={department} className="relative">
                <Image fill src={`/departments/${department}.webp`} alt="" sizes="(max-width: 639px) 32vw, 16vw" className="object-cover" />
              </div>
            ))}
          </div>
        </section>

        <section className="buying-cta">
          <h2>What will you stock next?</h2>
          <p className="my-5 max-w-prose text-sm">See the bestsellers across all five departments.</p>
          <a href="#bestsellers">Browse bestsellers</a>
        </section>
      </main>

      <footer className="market-footer">
        <div className="footer-pitch"><h2>Quill &amp; Quay Wholesale</h2>
          <div><a href="#featured-brands">Browse brands</a><button type="button" onClick={() => setActiveDialog({ kind: "shortlist" })}>Your shortlist</button></div>
        </div>
        <nav aria-label="Footer categories"><h3>Departments</h3>{departments.map((item) => <a key={item.id} href={exploreSections[item.id] ?? departmentUrl(item, "all")}>{item.name}</a>)}</nav>
        <nav aria-label="Footer information"><h3>For retailers</h3><a href="#featured-title">Ideas for your shop</a><a href="#explore-categories">Shop directory</a><a href="#trade-faq">Wholesale buying guide</a></nav>
        <p>© 2026 Quill &amp; Quay</p>
      </footer>

      <dialog ref={dialog} aria-labelledby="dialog-title" className="store-dialog" onClose={() => setActiveDialog(null)} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        {activeDialog && (
          <div className="dialog-inner relative">
            <button type="button" autoFocus aria-label="Close" onClick={() => dialog.current?.close()} className="dialog-close icon-button"><Icon name="close" /></button>
            {activeDialog.kind === "filters" ? (
              <form className="filter-form" onSubmit={(event) => {
                event.preventDefault();
                dialog.current?.close();
                goToCatalogue(catalogueUrl({ ...draft, page: 1 }), true);
              }}>
                <h2 id="dialog-title" className="market-heading">All filters</h2>
                <CatalogueSelect label="Category" items={categoryOptions} value={draft.category} onChange={(category) => setDraft({ ...draft, category })} />
                <CatalogueSelect label="Style" items={styleOptions} value={draft.style} onChange={(style) => setDraft({ ...draft, style })} />
                <CatalogueSelect label="Sort" items={sortOptions} value={draft.sort} onChange={(sort) => setDraft({ ...draft, sort })} />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button type="button" className="text-sm underline" onClick={() => setDraft({ ...draft, category: "", style: "", query: "" })}>Clear filters</button>
                  <button type="submit" className="market-button">Show products</button>
                </div>
              </form>
            ) : activeDialog.kind === "product" ? (
              <div className="grid sm:grid-cols-2">
                <div className="relative min-h-60 overflow-hidden bg-linen sm:min-h-96">
                  <Image fill src={jewelleryImage(activeDialog.product.id)} alt={activeDialog.product.name} sizes="(max-width: 639px) 90vw, 400px" style={{ objectPosition: activeDialog.product.position }} className="object-cover" />
                </div>
                <div className="flex flex-col items-start justify-center px-6 py-7 sm:px-8">
                  <p className="text-sm text-copper">{categoryName(activeDialog.product.category)}</p>
                  <h2 id="dialog-title" className="mt-2 font-display text-[2.35rem] leading-none">{activeDialog.product.name}</h2>
                  <ProductPrice product={activeDialog.product} />
                  <p className="mt-4 text-sm leading-relaxed text-muted">{activeDialog.product.description}</p>
                  {activeDialog.product.sample && <p className="mt-3 text-xs leading-relaxed text-muted">Illustrative sample. Availability is unconfirmed.</p>}
                  <button type="button" aria-label="Save to shortlist" aria-pressed={shortlist.ids.includes(activeDialog.product.id)} onClick={() => shortlist.toggle(activeDialog.product.id)} className="button-primary mt-6 inline-flex items-center gap-2">
                    <Icon name="heart" className="size-4" />{shortlist.ids.includes(activeDialog.product.id) ? "Saved to shortlist" : "Save to shortlist"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-5 pb-7 pt-8 sm:px-9 sm:pb-9">
                <h2 id="dialog-title" className="section-title pr-12">Your shortlist</h2>
                <p className="mt-2 text-sm text-muted" role="status">{savedProducts.length} saved {savedProducts.length === 1 ? "piece" : "pieces"}</p>
                {savedProducts.length > 0 ? (
                  <ul className="mt-5 divide-y divide-line border-y border-line">
                    {savedProducts.map((product) => (
                      <li key={product.id} className="flex items-center gap-2 py-2.5 sm:gap-4">
                        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left hover:text-copper" onClick={() => setActiveDialog({ kind: "product", product })}>
                          <span className="relative block size-14 shrink-0 overflow-hidden bg-linen">
                            <Image fill src={jewelleryImage(product.id)} alt="" sizes="56px" className="object-cover" />
                          </span>
                          <span>{product.name}<ProductPrice product={product} /></span>
                        </button>
                        <button type="button" className="text-link min-h-11 text-sm" aria-label={`Remove ${product.name} from shortlist`} onClick={() => shortlist.toggle(product.id)}>Remove</button>
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-6 text-sm text-muted">Select the heart on a piece to save it here.</p>}
                <button type="button" className="button-primary mt-6" onClick={() => {
                  dialog.current?.close();
                  goToCatalogue(catalogueUrl(filters), true);
                }}>Continue browsing</button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
