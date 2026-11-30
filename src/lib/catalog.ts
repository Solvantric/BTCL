import type { BillType, FloorId, ShopCategory } from "./types";
import { unsplash } from "./utils";

export const MALL = {
  name: "Bashundhara City",
  full: "Bashundhara City Shopping Complex",
  short: "BTCL",
  address: "13/1 & 13/2, Panthapath, Tejgaon, Dhaka 1215",
  phone: "+880 2-5815 6260",
  email: "info@bashundhara-city.com",
  open: "10:00",
  close: "21:00",
  weeklyHoliday: 2, // Tuesday (0 = Sunday)
  mapsUrl: "https://maps.google.com/?q=Bashundhara+City+Shopping+Complex+Panthapath+Dhaka",
};

export interface CategoryMeta {
  key: ShopCategory;
  label: string;
  short: string;
  /** map tint (light) */
  color: string;
  icon: string;
  image: string;
  marketplace: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: "women", label: "Women's Fashion", short: "Women", color: "#F472B6", icon: "dress", image: unsplash("1610030469983-98e550d6193c"), marketplace: true },
  { key: "men", label: "Men's Fashion", short: "Men", color: "#60A5FA", icon: "shirt", image: unsplash("1594938298603-c8148c4dae35"), marketplace: true },
  { key: "footwear", label: "Footwear", short: "Shoes", color: "#F59E0B", icon: "sneaker", image: unsplash("1542291026-7eec264c27ff"), marketplace: true },
  { key: "bags", label: "Bags & Luggage", short: "Bags", color: "#A78BFA", icon: "bag", image: unsplash("1584917865442-de89df76afd3"), marketplace: true },
  { key: "eyewear", label: "Eyewear & Sunglasses", short: "Eyewear", color: "#2DD4BF", icon: "sunglasses", image: unsplash("1572635196237-14b3f281503f"), marketplace: true },
  { key: "watches", label: "Watches", short: "Watches", color: "#94A3B8", icon: "watch", image: unsplash("1547996160-81dfa63595aa"), marketplace: true },
  { key: "jewellery", label: "Jewellery", short: "Jewellery", color: "#FBBF24", icon: "diamond", image: unsplash("1605100804763-247f67b3557e"), marketplace: true },
  { key: "beauty", label: "Beauty & Fragrance", short: "Beauty", color: "#FB7185", icon: "drop", image: unsplash("1596462502278-27bfdc403348"), marketplace: true },
  { key: "kids", label: "Kids & Toys", short: "Kids", color: "#34D399", icon: "baby", image: unsplash("1558060370-d644479cb6f7"), marketplace: true },
  { key: "home", label: "Home & Living", short: "Home", color: "#C084FC", icon: "couch", image: unsplash("1555041469-a586c61ea9bc"), marketplace: true },
  { key: "mobile", label: "Mobile & Gadgets", short: "Mobile", color: "#38BDF8", icon: "phone", image: unsplash("1610945415295-d9bbf067e59c"), marketplace: true },
  { key: "computers", label: "Laptops & Cameras", short: "Tech", color: "#818CF8", icon: "laptop", image: unsplash("1517336714731-489689fd1ca8"), marketplace: true },
  { key: "sports", label: "Sports & Fitness", short: "Sports", color: "#4ADE80", icon: "ball", image: unsplash("1460353581641-37baddab0fa2"), marketplace: false },
  { key: "food", label: "Food & Dining", short: "Food", color: "#FB923C", icon: "fork", image: unsplash("1555396273-367ea4eb4db5"), marketplace: false },
  { key: "entertainment", label: "Entertainment", short: "Fun", color: "#F87171", icon: "film", image: unsplash("1517604931442-7e0c8ed2963c"), marketplace: false },
  { key: "services", label: "Services & Banks", short: "Services", color: "#9CA3AF", icon: "bank", image: unsplash("1528698827591-e19ccd7bc23d"), marketplace: false },
];
export const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<ShopCategory, CategoryMeta>;
export const MARKET_CATEGORIES = CATEGORIES.filter((c) => c.marketplace);

export interface FloorMeta {
  id: FloorId;
  name: string;
  theme: string;
  blurb: string;
  image: string;
  cats: ShopCategory[];
}

export const FLOORS: FloorMeta[] = [
  {
    id: 1,
    name: "Level 1",
    theme: "Fashion Avenue",
    blurb: "Saree, panjabi, menswear, footwear and bags — the main entrance from Panthapath opens here.",
    image: unsplash("1441984904996-e0b6ba687e04"),
    cats: ["women", "men", "footwear", "bags", "services"],
  },
  {
    id: 2,
    name: "Level 2",
    theme: "Style & Luxe",
    blurb: "Jewellery, watches, eyewear, fragrance and beauty around the central atrium.",
    image: unsplash("1515562141207-7a88fb7ce338"),
    cats: ["jewellery", "watches", "eyewear", "beauty"],
  },
  {
    id: 3,
    name: "Level 3",
    theme: "Family & Home",
    blurb: "Kidswear, toys, home décor and sports — everything for the family in one loop.",
    image: unsplash("1513519245088-0e12902e5a38"),
    cats: ["kids", "home", "sports", "services"],
  },
  {
    id: 4,
    name: "Level 4",
    theme: "Tech Arcade",
    blurb: "Phones, laptops, cameras, audio and repair — Dhaka's busiest gadget floor.",
    image: unsplash("1496181133206-80ce9b88a853"),
    cats: ["mobile", "computers"],
  },
  {
    id: 5,
    name: "Level 5",
    theme: "Food Court & Play",
    blurb: "Food court, cineplex and the family fun zone — the mall's social heart.",
    image: unsplash("1567521464027-f127ff144326"),
    cats: ["food", "entertainment"],
  },
];
export const FLOOR = Object.fromEntries(FLOORS.map((f) => [f.id, f])) as Record<FloorId, FloorMeta>;

export const BILL_TYPES: { key: BillType; label: string; hint: string }[] = [
  { key: "rent", label: "Rent", hint: "Monthly space rent" },
  { key: "service", label: "Service charge", hint: "Common area upkeep, security, cleaning (৳/sq ft)" },
  { key: "electricity", label: "Electricity", hint: "Metered units × rate" },
  { key: "water", label: "Water & sewerage", hint: "Flat monthly charge" },
  { key: "generator", label: "Generator backup", hint: "Power backup share" },
  { key: "marketing", label: "Marketing levy", hint: "Mall campaigns & events" },
  { key: "other", label: "Other fee", hint: "Signage, fine, repair, etc." },
];
export const BILL_LABEL = Object.fromEntries(BILL_TYPES.map((b) => [b.key, b.label])) as Record<BillType, string>;

export const DEFAULT_RATES = {
  electricityPerUnit: 14,
  water: 1800,
  generator: 2500,
  marketing: 1500,
  serviceRate: 38,
};
