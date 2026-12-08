import { categories, styles } from "./catalogue";

export type Maker = {
  name: string;
  caption: string;
  photo: string;
  href: string;
  group: string;
  collections: string[];
};

export type Department = { id: string; name: string; coverImage: string; makers: Maker[] };

function maker(name: string, caption: string, image: string, href: string, group: string, collections: string[]): Maker {
  return { name, caption, photo: "/featured-brands/" + image + ".webp", href, group, collections };
}

export const departments: Department[] = [
  { id: "home-decor", name: "Home Decor", coverImage: "/departments/home-decor.webp", makers: [
    maker("54 Celsius", "Great Barrington, Massachusetts", "54-celsius", "https://54celsius.com/", "Candlelight", ["Taper candles", "Sculptural candles", "Candle holders", "Pillar candles"]),
    maker("Sophie Lou Jacobsen", "Brooklyn, New York", "sophie-lou-jacobsen", "https://sophieloujacobsen.com/", "Glass & table", ["Cocktail glasses", "Carafes", "Serving bowls", "Glass vases"]),
    maker("Bazar Bizar Living", "Antwerp", "bazar-bizar", "https://www.bazarbizar.be/", "Natural textures", ["Woven baskets", "Accent chairs", "Rattan lighting", "Wall hangings"]),
    maker("YIELD", "St. Augustine, Florida", "yield", "https://yielddesign.co/", "Living & dining", ["Glassware", "Coffee accessories", "Incense", "Scented candles"]),
  ] },
  { id: "wooden-toys", name: "Wooden Toys", coverImage: "/departments/wooden-toys.webp", makers: [
    maker("PlanToys", "Wooden learning toys", "plantoys", "https://www.plantoys.com/", "Early learning", ["Stacking toys", "Shape sorters", "Counting toys", "Musical toys"]),
    maker("Tender Leaf Toys", "Pretend play", "tenderleaf", "https://www.tenderleaftoys.com/", "Small worlds", ["Play kitchens", "Market stalls", "Dollhouses", "Woodland animals"]),
    maker("Candylab Toys", "Wooden cars and playsets", "candylab", "https://www.candylabtoys.com/", "Wheels & tracks", ["Racing cars", "Food trucks", "Car transporters", "Play garages"]),
    maker("Le Toy Van", "Wooden games and playsets", "letoyvan", "https://letoyvan.com/", "Games & play", ["Dominoes", "Wooden blocks", "Play shops", "Wooden trains"]),
  ] },
  { id: "tote-bags", name: "Tote Bags", coverImage: "/departments/tote-bags.webp", makers: [
    maker("Kind Bag", "Reusable shoppers", "kindbag", "https://www.kindbag.co/", "Everyday shoppers", ["Pocket shoppers", "Mini totes", "Oversized shoppers", "Geometric prints"]),
    maker("LOQI", "Art-print bags", "loqi", "https://loqi.eu/", "Art & pattern", ["Museum editions", "Artist collaborations", "Botanical prints", "Landscape prints"]),
    maker("ROKA London", "City totes", "rokalondon", "https://rokalondon.com/", "Work & travel", ["Commuter totes", "Zip-top totes", "Weekend totes", "Shoulder totes"]),
    maker("Alphabet Bags", "Printed canvas totes", "alphabet", "https://alphabetbags.com/", "Printed canvas", ["Slogan totes", "Canvas shoppers", "Book bags", "Gift totes"]),
  ] },
  { id: "fashion", name: "Fashion", coverImage: "/departments/fashion.webp", makers: [
    maker("Thinking MU", "Contemporary clothing", "thinkingmu", "https://thinkingmu.com/", "Everyday clothing", ["Printed shirts", "T-shirts", "Knitwear", "Trousers"]),
    maker("Nomads Clothing", "Prints and embroidered clothing", "nomads", "https://www.nomadsclothing.com/", "Dresses", ["Tunic dresses", "Midi dresses", "Printed dresses", "Embroidered dresses"]),
    maker("TOAST", "Clothing and textiles", "toast", "https://www.toa.st/", "Soft layers", ["Linen shirts", "Wool cardigans", "Cotton skirts", "Scarves"]),
    maker("Passenger", "Outdoor clothing", "passenger", "https://www.passenger-clothing.com/", "Outerwear", ["Overshirts", "Fleece jackets", "Rainwear", "Padded jackets"]),
  ] },
  { id: "jewellery", name: "Jewellery", coverImage: "/jewellery/hero-onyx.webp", makers: [
    { name: "Quill & Quay", caption: "Matching stone jewellery", photo: "/jewellery/green-set.webp", href: "/#catalogue", group: "Shop jewellery", collections: categories.map(({ name }) => name) },
    maker("Toolally", "Statement earrings", "toolally", "https://www.toolally.com/", "Earrings", ["Hoops", "Studs", "Drop earrings"]),
    maker("Ottoman Hands", "Gold-tone jewellery", "ott", "https://www.ottomanhands.com/", "Shapes & settings", ["Chains & links", "Pendants", "Signet rings", "Bands", "Cuffs"]),
    maker("Tatty Devine", "Playful statement jewellery", "tatty", "https://www.tattydevine.com/", "Collections", ["The Stone Edit", "Everyday Gold", "The Pearl Edit"]),
  ] },
];

export function departmentUrl(department: Department, collection?: string) {
  const params = new URLSearchParams({ department: department.id });
  if (collection) params.set("collection", collection);
  return "/?" + params + "#featured-brands";
}

export function collectionUrl(department: Department, collection: string) {
  if (department.id === "jewellery") {
    const category = categories.find((item) => item.name === collection);
    if (category) return "/?category=" + category.id + "#catalogue";
    const style = styles.find((item) => item.name === collection);
    if (style) return "/?style=" + style.id + "#catalogue";
  }
  return departmentUrl(department, collection);
}
