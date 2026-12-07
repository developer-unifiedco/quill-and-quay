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
import CatalogueRail from "./catalogue-rail";
import CampaignHero from "./campaign-hero";
import { Icon } from "./icons";

const pageSize = 12;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const categoryOptions = [{ value: "all", label: "All categories" }, ...categories.map(({ id, name }) => ({ value: id, label: name }))];
const styleTiles = [
  { id: "stone", name: "Stone jewellery", image: "violet-set" },
  { id: "hoops", name: "Hoop earrings", image: "dome-hoops" },
  { id: "pendants", name: "Pendants", image: "pearl-pendant" },
  { id: "cuffs", name: "Bangles & cuffs", image: "gold-cuff" },
  { id: "chains", name: "Links & chains", image: "gold-link-necklace" },
  { id: "signets", name: "Signet rings", image: "green-signet" },
  { id: "studs", name: "Stud earrings", image: "disc-studs" },
  { id: "bands", name: "Bands", image: "ripple-ring" },
] as const;
const categoryTiles = [
  ...categories.map(({ id, name, image }) => ({
    name, image, back: products.find((item) => item.category === id && item.id !== image)?.id ?? image, filters: { category: id },
  })),
  ...styleTiles.map(({ id, name, image }) => ({
    name, image, back: products.find((item) => item.styles.includes(id) && item.id !== image)?.id ?? image, filters: { style: id },
  })),
];
const searches = [
  ["Pearl", "pearl-pendant"], ["Square set", "onyx-set"], ["Gold tone", "gold-cuff"], ["Hoops", "dome-hoops"],
  ["Drop earrings", "pearl-drops"], ["Signet ring", "green-signet"], ["Cuff", "gold-cuff"], ["Chain", "gold-link-necklace"],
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
const featuredIds = ["green-set", "dome-hoops", "pearl-pendant", "green-signet", "gold-cuff", "rose-set"];
const featuredProducts = featuredIds.flatMap((id) => products.find((piece) => piece.id === id) ?? []);
const defaultFilters = { category: "", style: "", query: "", sort: "featured", page: 1 };
type Filters = typeof defaultFilters;

function subscribeToUrl(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("cataloguechange", callback);
  return () => {
    window.removeEventListener("popstate", callback);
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
  const search = useSyncExternalStore(subscribeToUrl, () => window.location.search, () => "");
  const filters = readFilters(search);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menuCategory, setMenuCategory] = useState("");
  const hoverMenu = useRef(false);
  const menuProducts = menuCategory ? products.filter((item) => item.category === menuCategory) : products;
  const menuStyles = styles.filter((style) => menuProducts.some((item) => item.styles.includes(style.id)) && (menuCategory || !edits.some((edit) => edit.id === style.id)));
  const [query, setQuery] = useState("");
  const featuredSection = useRef<HTMLElement>(null);
  const [showFeaturedSearch, setShowFeaturedSearch] = useState(false);
  useEffect(() => {
    if (!featuredSection.current) return;
    const observer = new IntersectionObserver(([entry]) => setShowFeaturedSearch(entry.isIntersecting), {
      rootMargin: "-20% 0px -60% 0px",
    });
    observer.observe(featuredSection.current);
    return () => observer.disconnect();
  }, []);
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

  function togglePanel(next: Panel, event: MouseEvent<HTMLButtonElement>) {
    panelTrigger.current = event.currentTarget;
    hoverMenu.current = false;
    setMenuCategory("");
    if (next === "search" && panel !== "search") setQuery(filters.query);
    if (next === "shop" && panel !== "shop" && event.detail === 0) {
      requestAnimationFrame(() => panelContent.current?.querySelector("a")?.focus());
    }
    setPanel(panel === next ? null : next);
  }

  function showCategories(id: string, trigger: HTMLButtonElement, hover: boolean, keyboard = false) {
    hoverMenu.current = hover;
    panelTrigger.current = trigger;
    setMenuCategory(id);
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

  function closePanel() {
    setPanel(null);
    panelTrigger.current?.focus();
  }

  function goHome() {
    setPanel(null);
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("cataloguechange"));
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <a href="#catalogue" className="skip-link">Skip to catalogue</a>
      <header ref={header} className="site-header relative z-30 bg-paper" onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && hoverMenu.current) setPanel(null);
      }} onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
      }}>
        <div className="wrap masthead grid grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-1">
            <button type="button" className="mobile-menu icon-button lg:hidden" aria-label="Browse jewellery" aria-expanded={panel === "shop"} aria-controls={panel === "shop" ? "store-panel" : undefined} onClick={(event) => togglePanel("shop", event)}>
              <Icon name={panel === "shop" ? "close" : "menu"} />
            </button>
            <button type="button" className="icon-button gap-2.5 lg:w-auto lg:px-2.5" aria-label="Search jewellery" aria-expanded={panel === "search"} aria-controls={panel === "search" ? "store-panel" : undefined} onClick={(event) => togglePanel("search", event)}>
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
            {[{ id: "", name: "All jewellery" }, ...categories].map((category) => (
              <button key={category.id} type="button" className="nav-link"
                aria-expanded={panel === "shop" && menuCategory === category.id}
                aria-controls={panel === "shop" ? "store-panel" : undefined}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") showCategories(category.id, event.currentTarget, true); }}
                onClick={(event) => {
                  if (event.detail && !hoverMenu.current && panel === "shop" && menuCategory === category.id) setPanel(null);
                  else showCategories(category.id, event.currentTarget, event.detail > 0 && hoverMenu.current, event.detail === 0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    showCategories(category.id, event.currentTarget, false, true);
                  }
                }}>{category.name}{!category.id && <Icon name="down" className="size-3" />}</button>
            ))}
            <a href="#edits" className="nav-link" onPointerEnter={() => setPanel(null)} onClick={() => setPanel(null)}>Popular categories</a>
          </div>
        </nav>
        {panel && (
          <div id="store-panel" ref={panelContent} className="header-panel">
            {panel === "shop" ? (
              <nav className="wrap mega-grid grid gap-7 py-7 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_1fr_1.3fr] lg:gap-6 lg:py-9" aria-label="Explore jewellery">
                <div>
                  <h2 className="menu-heading">Shop jewellery</h2>
                  <a href={browseUrl()} onClick={onCatalogueLink}>All jewellery</a>
                  {categories.map((category) => <a key={category.id} href={browseUrl({ category: category.id })} onClick={onCatalogueLink}>{category.name}</a>)}
                </div>
                <div>
                  <h2 className="menu-heading">By style</h2>
                  {menuStyles.map((style) => <a key={style.id} href={browseUrl({ category: menuCategory, style: style.id })} onClick={onCatalogueLink}>{style.name}</a>)}
                </div>
                <div>
                  <h2 className="menu-heading">{menuCategory ? categories.find((item) => item.id === menuCategory)?.name : "Featured pieces"}</h2>
                  {menuProducts.slice(0, 6).map((product) => (
                    <a key={product.id} href={browseUrl({ query: product.name })} onClick={onCatalogueLink}>{product.name}</a>
                  ))}
                </div>
                <div>
                  <h2 className="menu-heading">Collections</h2>
                  {edits.map((edit) => <a key={edit.id} href={browseUrl({ style: edit.id })} onClick={onCatalogueLink}>{edit.name}</a>)}
                  <h2 className="menu-heading mt-5">Trade</h2>
                  <a href="#trade" onClick={closePanel}>Buying for your shop</a>
                  <a href="#trade-faq" onClick={closePanel}>Wholesale buying guide</a>
                </div>
                <a href={browseUrl({ style: "stone" })} onClick={onCatalogueLink} className="mega-feature group">
                  <div className="relative aspect-[1.7] overflow-hidden bg-linen">
                    <Image fill src="/film/stone-edit.webp" style={{ objectPosition: "75% center" }} alt="" sizes="(max-width: 639px) 90vw, 310px" className="object-cover" />
                  </div>
                  <span className="mt-3 flex items-center justify-between font-display text-xl">Explore the Stone Edit <Icon name="arrow" /></span>
                </a>
              </nav>
            ) : (
              <div className="wrap max-w-3xl py-6 sm:py-9">
                <form role="search" className="search-form flex items-center gap-3" onSubmit={(event) => {
                  event.preventDefault();
                  goToCatalogue(browseUrl({ query: query.trim() }), true);
                }}>
                  <Icon name="search" className="ml-3 size-5 shrink-0" />
                  <label className="sr-only" htmlFor="catalogue-search">Search jewellery</label>
                  <input type="search" id="catalogue-search" value={query} maxLength={100} onChange={(event) => setQuery(event.target.value)} placeholder="Search pieces, styles or colours…" className="min-w-0 flex-1 bg-transparent py-3 outline-none" />
                  <button type="submit" className="button-primary">Search</button>
                </form>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                  <span className="text-muted">Browse</span>
                  {categories.map((category) => <a key={category.id} className="text-link min-h-9 content-center" href={browseUrl({ category: category.id })} onClick={onCatalogueLink}>{category.name}</a>)}
                </div>
              </div>
            )}
          </div>
        )}
      </header>
      {panel && <div aria-hidden="true" className="panel-scrim" />}
      <main id="main">
        <CampaignHero>
          <a href={browseUrl()} onClick={onCatalogueLink}>Shop wholesale jewellery <Icon name="arrow" className="size-4" /></a>
        </CampaignHero>

        <CatalogueRail id="category" title="Find the perfect pieces: earrings, bracelets, rings, and more" layout="category-directory">
          {categoryTiles.map((tile) => <a key={tile.name} href={browseUrl(tile.filters)} onClick={onCatalogueLink}>
            <span className="stacked-photos">
              <Image src={jewelleryImage(tile.back)} alt="" width={48} height={48} />
              <Image src={jewelleryImage(tile.image)} alt="" width={64} height={64} />
            </span>
            {tile.name}
          </a>)}
        </CatalogueRail>

        <section ref={featuredSection} className="wrap market-section" aria-labelledby="featured-title">
          <h2 id="featured-title" className="market-heading">Top products</h2>
          <div className="top-products">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} saved={shortlist.ids.includes(product.id)} onSave={() => shortlist.toggle(product.id)} onOpen={(item) => setActiveDialog({ kind: "product", product: item })} />
            ))}
          </div>
        </section>

        <CatalogueRail id="edits" title="Popular categories for jewellery" layout="popular-categories">
          {styleTiles.map((tile) => <a key={tile.id} href={browseUrl({ style: tile.id })} onClick={onCatalogueLink}>
            <span className="popular-photo relative block overflow-hidden"><Image fill src={jewelleryImage(tile.image)} alt="" sizes="(max-width: 639px) 65vw, 28vw" className="object-cover" /></span>
            <span>{tile.name}</span>
          </a>)}
        </CatalogueRail>

        <section className="wrap market-section" aria-labelledby="styles-title">
          <h2 id="styles-title" className="market-heading">Discover popular searches in jewellery</h2>
          <div className="search-directory">
            {searches.map(([term, image]) => (
              <a key={term} href={browseUrl({ query: term })} onClick={onCatalogueLink}><Image src={jewelleryImage(image)} alt="" width={64} height={64} />{term}</a>
            ))}
          </div>
        </section>

        <section id="trade" className="wrap wholesale-banner" aria-labelledby="trade-title">
          <div className="wholesale-message">
            <h2 id="trade-title" className="section-title">Discover wholesale jewellery for your shop</h2>
            <p>Browse the collection and save pieces for your next wholesale order.</p>
            <button type="button" className="market-button" onClick={() => setActiveDialog({ kind: "shortlist" })}>Open your shortlist</button>
          </div>
          <div className="relative overflow-hidden"><Image fill src="/film/retailer-at-counter.webp" alt="A retailer helping a customer at the shop counter" sizes="(max-width: 639px) 100vw, 45vw" className="object-cover" /></div>
        </section>

        <section id="catalogue" className="wrap market-section pb-12 sm:pb-16" aria-labelledby="catalogue-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="catalogue-title" ref={catalogueHeading} tabIndex={-1} className="market-heading catalogue-title">Browse our curated selection of wholesale jewellery</h2>
              <p id="results-count" className={hasFilters ? "mt-2 text-sm text-muted" : "sr-only"} role="status" aria-atomic="true">
                {matching.length ? `Showing ${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + visible.length} of ${matching.length} pieces` : "0 pieces"}
                {filters.query && <> for “{filters.query}”</>}
              </p>
            </div>
            {hasFilters && <a href={browseUrl()} onClick={onCatalogueLink} className="text-link text-sm">Clear filters</a>}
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

        <CatalogueRail id="collection-guide" title="Shop the jewellery collections" layout="collection-guide">
          {products.filter((piece) => piece.category === "sets" || piece.category === "necklaces").map((piece) =>
            <button type="button" key={piece.id} className="guide-item" onClick={() => setActiveDialog({ kind: "product", product: piece })}>
              <Image src={jewelleryImage(piece.id)} alt="" width={132} height={132} />
              <span><b>{piece.name}</b><span>{piece.description}</span><small>{piece.tone}</small></span>
            </button>)}
        </CatalogueRail>
        <section className="wrap market-section related-links">
          <h2 className="market-heading">More in jewellery</h2>
          <div>{categoryTiles.map((tile) => <a key={tile.name} className="market-filter" href={browseUrl(tile.filters)} onClick={onCatalogueLink}>{tile.name}</a>)}</div>
          <h2 className="market-heading">Explore jewellery by collection</h2>
          <div>{edits.map((edit) => <a key={edit.id} className="market-filter" href={browseUrl({ style: edit.id })} onClick={onCatalogueLink}>{edit.name}</a>)}</div>
        </section>
        <section className="wrap wholesale-banner buying-guide" id="trade-faq">
          <div className="wholesale-message">
            <h2 className="section-title">Buying wholesale jewellery</h2>
            <p>Prices are shown per piece, pair or set. The minimum order is 50 of the unit listed on each design.</p>
            <p className="pricing-note">Prices in this preview are illustrative and shown in Indian rupees.</p>
          </div>
          <div className="relative overflow-hidden"><Image fill src={jewelleryImage("rose-set")} alt="Coordinated rose necklace and earrings" sizes="48vw" className="object-cover" /></div>
        </section>

        <section className="buying-cta">
          <h2>Ready to start buying<br />wholesale jewellery?</h2>
          <ul>{["View wholesale prices", "Explore matching jewellery sets", "Save pieces for your shop"].map((benefit) => <li key={benefit}><Icon name="check" className="size-4" />{benefit}</li>)}</ul>
          <a href={browseUrl()} onClick={onCatalogueLink}>Shop jewellery</a>
        </section>
      </main>

      <footer className="market-footer">
        <div className="footer-pitch"><h2>Wholesale jewellery<br />for your store,<br />all in one place</h2>
          <div><a href={browseUrl()} onClick={onCatalogueLink}>Browse jewellery</a><button type="button" onClick={() => setActiveDialog({ kind: "shortlist" })}>Your shortlist</button></div>
        </div>
        <nav aria-label="Footer categories"><h3>Categories</h3>{categories.map((item) => <a key={item.id} href={browseUrl({ category: item.id })} onClick={onCatalogueLink}>{item.name}</a>)}</nav>
        <nav aria-label="Footer information"><h3>Explore</h3><a href="#featured-title">Top products</a><a href="#edits">Popular categories</a><a href="#trade">For retailers</a><a href="#trade-faq">Wholesale buying guide</a></nav>
        <p>© 2026 Quill &amp; Quay</p>
      </footer>

      {showFeaturedSearch && !panel && !activeDialog && <form className="featured-search" role="search" aria-label="Find wholesale jewellery" onSubmit={(event) => {
        event.preventDefault();
        const term = new FormData(event.currentTarget).get("term");
        goToCatalogue(browseUrl({ query: typeof term === "string" ? term.trim() : "" }), true);
      }}>
        <label htmlFor="featured-search-term">Find wholesale jewellery for your shop</label>
        <input id="featured-search-term" type="search" name="term" maxLength={100} placeholder="Search jewellery" />
        <button type="submit">Search</button>
      </form>}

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
