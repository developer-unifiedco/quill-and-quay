export const categories = [
  { id: "earrings", name: "Earrings", image: "dome-hoops", position: "center" },
  { id: "necklaces", name: "Necklaces", image: "pearl-pendant", position: "center" },
  { id: "rings", name: "Rings", image: "green-signet", position: "center" },
  { id: "bracelets", name: "Bracelets", image: "gold-cuff", position: "center" },
  { id: "sets", name: "Jewellery sets", image: "rose-set", position: "center 68%" },
] as const;

export const edits = [
  { id: "stone", name: "The Stone Edit", description: "Colour in clean, geometric settings.", image: "green-set", position: "center 48%" },
  { id: "gold", name: "Everyday Gold", description: "Sculptural shapes in warm gold tones.", image: "gold-link-necklace", position: "center 58%" },
  { id: "pearl", name: "The Pearl Edit", description: "Soft lustre and simple silhouettes.", image: "pearl-drops", position: "center 62%" },
] as const;

export const styles = [
  ...edits.map(({ id, name }) => ({ id, name })),
  { id: "hoops", name: "Hoops" },
  { id: "studs", name: "Studs" },
  { id: "drops", name: "Drop earrings" },
  { id: "chains", name: "Chains & links" },
  { id: "pendants", name: "Pendants" },
  { id: "signets", name: "Signet rings" },
  { id: "bands", name: "Bands" },
  { id: "cuffs", name: "Cuffs" },
] as const;

export type Category = (typeof categories)[number]["id"];
export type JewelleryStyle = (typeof styles)[number]["id"];

export type Product = {
  id: string;
  name: string;
  category: Category;
  previewPriceINR: number;
  tone: string;
  styles: JewelleryStyle[];
  description: string;
  position?: string;
  sample?: true;
};

export const products: Product[] = [
  { id: "rose-set", name: "Rose Square Set", previewPriceINR: 895, category: "sets", tone: "Soft rose", styles: ["stone"], position: "center 70%", description: "A long row of pale rose squares in gold-tone settings, with matching drop earrings." },
  { id: "dome-hoops", name: "Sculpted Dome Hoops", previewPriceINR: 295, category: "earrings", tone: "Gold tone", styles: ["gold", "hoops"], sample: true, description: "Rounded, tapered hoops with a smooth, polished profile." },
  { id: "pearl-pendant", name: "Baroque Pearl Pendant", previewPriceINR: 495, category: "necklaces", tone: "Pearl & gold tone", styles: ["pearl", "pendants"], sample: true, description: "An irregular pearl pendant on a fine gold-tone chain." },
  { id: "onyx-set", name: "Midnight Square Set", previewPriceINR: 895, category: "sets", tone: "Black", styles: ["stone"], description: "Square black links on a gold-tone necklace, paired with matching earrings." },
  { id: "green-signet", name: "Olive Signet Ring", previewPriceINR: 395, category: "rings", tone: "Olive green", styles: ["stone", "signets"], sample: true, description: "A cushion-shaped green centre set into a wide gold-tone band." },
  { id: "gold-cuff", name: "Contour Cuff", previewPriceINR: 450, category: "bracelets", tone: "Gold tone", styles: ["gold", "cuffs"], sample: true, description: "An open cuff with a broad, softly irregular silhouette." },
  { id: "green-set", name: "Verdant Square Set", previewPriceINR: 895, category: "sets", tone: "Deep green", styles: ["stone"], position: "center 57%", description: "A long necklace of deep green squares with matching two-stone drops." },
  { id: "pearl-drops", name: "Pearl Drop Earrings", previewPriceINR: 325, category: "earrings", tone: "Pearl & gold tone", styles: ["pearl", "drops"], sample: true, description: "Softly rounded pearls suspended from slim gold-tone hooks." },
  { id: "violet-set", name: "Violet Square Set", previewPriceINR: 895, category: "sets", tone: "Violet", styles: ["stone"], description: "A necklace and coordinating drops in shades from pale lilac to deep violet." },
  { id: "paperclip-bracelet", name: "Fine Paperclip Bracelet", previewPriceINR: 275, category: "bracelets", tone: "Gold tone", styles: ["gold", "chains"], sample: true, description: "An everyday bracelet made up of fine, elongated links." },
  { id: "carnelian-set", name: "Crimson Square Set", previewPriceINR: 895, category: "sets", tone: "Crimson red", styles: ["stone"], position: "center 52%", description: "Red squares linked in a long gold-tone necklace, with a matching pair of drop earrings." },
  { id: "ripple-ring", name: "Ripple Band", previewPriceINR: 245, category: "rings", tone: "Gold tone", styles: ["gold", "bands"], sample: true, description: "A polished band with three gentle ridges across the face." },
  { id: "aqua-set", name: "Pale Aqua Square Set", previewPriceINR: 895, category: "sets", tone: "Pale aqua", styles: ["stone"], position: "center 66%", description: "Pale aqua squares in a long gold-tone necklace with matching earrings." },
  { id: "gold-link-necklace", name: "Sculpted Link Necklace", previewPriceINR: 590, category: "necklaces", tone: "Gold tone", styles: ["gold", "chains"], sample: true, description: "Flat, sculpted links paired with small connecting rings." },
  { id: "disc-studs", name: "Hammered Disc Studs", previewPriceINR: 225, category: "earrings", tone: "Gold tone", styles: ["gold", "studs"], sample: true, description: "Small round studs with a hammered finish that catches the light." },
];

export function jewelleryImage(id: string) {
  return `/jewellery/${id}.webp`;
}

export function categoryName(id: Category) {
  return categories.find((category) => category.id === id)?.name;
}
