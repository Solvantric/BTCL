export type FloorId = 1 | 2 | 3 | 4 | 5;
export type Block = "A" | "B" | "C" | "D" | "E" | "F";

export interface BaseRecord {
  id: string;
  createdAt: string;
}

/* ─── Mall structure ─────────────────────────────────────────────────────── */

export type UnitStatus = "occupied" | "vacant" | "reserved";

export interface Unit extends BaseRecord {
  code: string; // e.g. L2-A07
  floor: FloorId;
  block: Block;
  x: number;
  y: number;
  w: number;
  h: number;
  door: [number, number]; // point on the corridor in front of the shop
  area: number; // sq ft
  status: UnitStatus;
  shopId?: string;
  rent: number; // monthly base rent (৳)
  serviceRate: number; // ৳ per sq ft per month
  availableFrom?: string;
  frontage: "atrium" | "corridor" | "corner";
  suitedFor: ShopCategory[];
  note?: string;
}

export type ShopCategory =
  | "women"
  | "men"
  | "footwear"
  | "bags"
  | "eyewear"
  | "watches"
  | "jewellery"
  | "beauty"
  | "kids"
  | "home"
  | "sports"
  | "mobile"
  | "computers"
  | "food"
  | "entertainment"
  | "services";

export interface Shop extends BaseRecord {
  name: string;
  unitId: string;
  floor: FloorId;
  category: ShopCategory;
  tagline: string;
  description: string;
  logoBg: string;
  logo?: string; // uploaded data URL
  cover?: string;
  phone: string;
  email: string;
  owner: string;
  hours: string;
  rating: number;
  reviews: number;
  marketplace: boolean;
  since: string;
}

/* ─── Marketplace ────────────────────────────────────────────────────────── */

export interface Product extends BaseRecord {
  shopId: string;
  name: string;
  category: ShopCategory;
  brand: string;
  price: number;
  compareAt?: number;
  images: string[];
  description: string;
  stock: number;
  rating: number;
  reviews: number;
  sold: number;
  published: boolean;
  featured?: boolean;
  tags: string[];
  colors?: string[];
  templateKey?: string; // same item sold by several shops → price comparison
}

export interface Review extends BaseRecord {
  productId: string;
  name: string;
  rating: number;
  text: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  qty: number;
}

export type OrderStatus = "new" | "confirmed" | "ready" | "completed" | "cancelled";
export type Fulfilment = "pickup" | "delivery";
export type PayMethod = "cod" | "bkash" | "card";

export interface Order extends BaseRecord {
  code: string;
  groupCode: string; // one checkout → one order per shop, sharing this code
  shopId: string;
  customer: { name: string; phone: string; email?: string; address?: string; note?: string };
  fulfilment: Fulfilment;
  payment: PayMethod;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
}

/* ─── Facility & billing ─────────────────────────────────────────────────── */

export type BillType = "rent" | "service" | "electricity" | "water" | "generator" | "marketing" | "other";
export type BillStatus = "draft" | "sent" | "submitted" | "paid";

export interface Bill extends BaseRecord {
  code: string;
  shopId: string;
  type: BillType;
  title?: string; // for "other"
  period: string; // YYYY-MM
  amount: number;
  meter?: { units: number; rate: number };
  dueDate: string; // YYYY-MM-DD
  status: BillStatus;
  note?: string;
  sentAt?: string;
  submittedAt?: string;
  paidAt?: string;
  payment?: { method: string; ref: string };
}

export interface Enquiry extends BaseRecord {
  unitId: string;
  name: string;
  phone: string;
  email: string;
  business: string;
  category: ShopCategory;
  message: string;
  status: "new" | "contacted" | "closed";
}

/* ─── Contact form ───────────────────────────────────────────────────────── */
export type ContactTopic = "general" | "feedback" | "lost" | "other";

export interface ContactMessage extends BaseRecord {
  name: string;
  phone: string;
  email?: string;
  topic: ContactTopic;
  message: string;
}

/* ─── Session ────────────────────────────────────────────────────────────── */
export type Role = "admin" | "shop";
