/**
 * Demo data for the prototype. Everything is deterministic (seeded random,
 * fixed reference date) so the server render matches the first client render.
 * Shop names are fictional.
 */
import type { Bill, BillType, Enquiry, FloorId, Order, OrderStatus, Product, Review, Shop, ShopCategory, Unit } from "./types";
import { floorSlots, unitCode } from "./floorplan";
import { DEFAULT_RATES } from "./catalog";
import { addMonths, hash, pad, rng, unsplash } from "./utils";

export const DEMO_SHOP_ID = "s-sunshade-house";
export const SEED_NOW = new Date("2026-11-30T11:00:00+06:00");
const iso = (daysAgo: number, hour = 12) => {
  const d = new Date(SEED_NOW.getTime() - daysAgo * 86400000);
  d.setHours(hour, (daysAgo * 37) % 60, 0, 0);
  return d.toISOString();
};

/* ─── Tenants per floor (in slot order) ──────────────────────────────────── */
type Row = [string, ShopCategory];
const TENANTS: Record<FloorId, Row[]> = {
  1: [
    ["Rangdhanu Saree House", "women"], ["Gentleman's Edit", "men"], ["Step Up Shoes", "footwear"], ["Jamdani Ghar", "women"],
    ["Urban Thread", "men"], ["Tote & Trunk", "bags"], ["Nakshi Kantha Studio", "women"], ["Sole Society", "footwear"],
    ["Panjabi Mahal", "men"], ["Anarkali Couture", "women"], ["Kickstand Sneakers", "footwear"], ["Silk Route Boutique", "women"],
    ["Northline Menswear", "men"], ["Satchel Street", "bags"], ["Kurti Lane", "women"], ["Leather Lane", "footwear"],
    ["Dapper & Co.", "men"], ["Meherjaan Fashion", "women"], ["Walkwell Footwear", "footwear"], ["Indigo Denim Bar", "men"],
    ["Bunon Handloom", "women"], ["Carryall Bags", "bags"], ["Tailor Twelve", "men"], ["Lavender Lane", "women"],
    ["Stride Lab", "footwear"], ["Monsoon Menswear", "men"], ["Noor Bridal Studio", "women"], ["Prime Money Exchange", "services"],
  ],
  2: [
    ["Lens & Frame Optics", "eyewear"], ["Swarna Jewellers", "jewellery"], ["Time Square Watches", "watches"], ["Scent Story Perfumery", "beauty"],
    ["Sunshade House", "eyewear"], ["Glow Cosmetics", "beauty"], ["Diamond World Gallery", "jewellery"], ["Chrono House", "watches"],
    ["Eye Republic", "eyewear"], ["Attar Bazaar", "beauty"], ["Moti Mahal Pearls", "jewellery"], ["Precision Time", "watches"],
    ["Shades Corner", "eyewear"], ["Blush Beauty Bar", "beauty"], ["Rupa Silver Studio", "jewellery"], ["Watch Gallery BD", "watches"],
    ["Vision Plus Opticals", "eyewear"], ["Oud Royale", "beauty"], ["Ratna Gems", "jewellery"], ["Tick Tock Gallery", "watches"],
    ["Clear View Optics", "eyewear"], ["Ayurveda Naturals", "beauty"], ["Ornate Gold", "jewellery"], ["Hour & Minute", "watches"],
    ["Velvet Skin Clinic", "beauty"], ["Gem Palace", "jewellery"], ["Makeup Mantra", "beauty"], ["Fragrance Factory", "beauty"],
  ],
  3: [
    ["Little Planet", "kids"], ["Nest Home Decor", "home"], ["Sports Arena", "sports"], ["Toy Kingdom", "kids"],
    ["Lumen Lights", "home"], ["Fit Gear", "sports"], ["Kiddo Wear", "kids"], ["Craft & Clay", "home"],
    ["Pharma Care", "services"], ["Tiny Steps", "kids"], ["Gharoa Furnishing", "home"], ["Cricket Corner", "sports"],
    ["Puzzle Box", "kids"], ["Kitchen Story", "home"], ["Book Nook", "services"], ["Baby Bloom", "kids"],
    ["Linen & Loom", "home"], ["Pro Cycle Hub", "sports"], ["Wonder Toys", "kids"], ["Casa Living", "home"],
    ["Yoga Mat Co.", "sports"], ["Rainbow Kids", "kids"], ["Wall Story Frames", "home"], ["Tailor & Alteration", "services"],
    ["Kidz Couture", "kids"], ["Ceramic Corner", "home"], ["Swim & Sport", "sports"], ["Gift Wrap Studio", "services"],
  ],
  4: [
    ["Gadget Galaxy", "mobile"], ["Laptop Lounge", "computers"], ["Mobile Mela", "mobile"], ["Pixel Perfect Cameras", "computers"],
    ["Smart Zone", "mobile"], ["Byte Computers", "computers"], ["Phone Bazar", "mobile"], ["Sound Box Audio", "mobile"],
    ["Techno Point", "computers"], ["Accessory Hub", "mobile"], ["Gamer's Den", "computers"], ["Signal Telecom", "mobile"],
    ["iCare Service Center", "mobile"], ["Lens Kit Pro", "computers"], ["Power Bank Point", "mobile"], ["Notebook Nation", "computers"],
    ["Handset House", "mobile"], ["Click & Shoot", "computers"], ["Ear Candy Audio", "mobile"], ["Silicon Valley BD", "computers"],
    ["Mobile Doctor", "mobile"], ["Pro Desk Tech", "computers"], ["Cell World", "mobile"], ["Drone Depot", "computers"],
    ["Charge Up", "mobile"], ["Mega Byte", "computers"], ["Phone Fix Lab", "mobile"], ["Studio Gear", "computers"],
  ],
  5: [
    ["Kacchi Ghor", "food"], ["Spice Route", "food"], ["Burger Bros", "food"], ["Pizza Piazza", "food"], ["Chai Adda", "food"],
    ["Mishti Mukh Sweets", "food"], ["Noodle Box", "food"], ["Juice Junction", "food"], ["Fuchka Express", "food"], ["Bake House", "food"],
    ["VR Galaxy", "entertainment"], ["Shawarma Station", "food"], ["Biryani Bari", "food"], ["Waffle Works", "food"], ["Dosa Darbar", "food"],
    ["Grill Nation", "food"], ["Ice Cream Lab", "food"], ["Thai Corner", "food"], ["Coffee Republic", "food"], ["Momo Magic", "food"],
    ["Kebab Courtyard", "food"],
  ],
};
const SPECIAL: Record<string, Row> = {
  "L5-A06": ["Starlight Cineplex", "entertainment"],
  "L5-B01": ["Funtasia Play Zone", "entertainment"],
};

const RATE: Record<FloorId, number> = { 1: 420, 2: 400, 3: 300, 4: 360, 5: 260 };
const SUITED: Record<FloorId, ShopCategory[]> = {
  1: ["women", "men", "footwear", "bags"],
  2: ["jewellery", "watches", "eyewear", "beauty"],
  3: ["kids", "home", "sports"],
  4: ["mobile", "computers"],
  5: ["food", "entertainment"],
};
const LOGO_BG = ["#EB2127", "#15171C", "#30333F", "#AC090A", "#1F2937", "#7C2D12", "#0F766E", "#1E3A8A", "#6D28D9", "#B45309", "#9D174D", "#065F46"];

const TAGLINES: Record<ShopCategory, string[]> = {
  women: ["Handloom heritage, modern drape", "Festive & bridal collections", "Everyday elegance for her"],
  men: ["Sharp tailoring, easy fits", "Panjabi, shirts & suits", "Modern menswear essentials"],
  footwear: ["Step into comfort", "Sneakers, formals & sandals", "Original brands, fair prices"],
  bags: ["Carry it in style", "Handbags, backpacks & luggage", "Leather goods made to last"],
  eyewear: ["See better, look sharper", "Sunglasses & prescription frames", "Free eye test with every frame"],
  watches: ["Time, beautifully kept", "Authorised watch boutique", "Classic, smart & luxury watches"],
  jewellery: ["Hallmarked gold & diamonds", "Bridal sets & daily wear", "Crafted for generations"],
  beauty: ["Glow from within", "Fragrance, makeup & skincare", "Authentic beauty brands"],
  kids: ["Play, learn and grow", "Kidswear & toys", "Little things, big smiles"],
  home: ["Make home yours", "Décor, lighting & furnishing", "Living, curated"],
  sports: ["Gear up, go further", "Sports & fitness equipment", "Train like a pro"],
  mobile: ["Latest phones & gadgets", "Official warranty, best price", "Phones, audio & accessories"],
  computers: ["Power for work & play", "Laptops, cameras & gear", "Tech experts on the floor"],
  food: ["Fresh, fast & delicious", "Dhaka's favourite flavours", "Eat, sip & share"],
  entertainment: ["Movies, games & thrills", "Fun for the whole family", "Your weekend starts here"],
  services: ["At your service", "Quick & trusted service", "Here to help"],
};

/* ─── Product templates (same template in several shops → price comparison) */
interface Tpl {
  key: string;
  name: string;
  base: number;
  imgs: string[];
  tags: string[];
  desc: string;
  colors?: string[];
}
const T = (key: string, name: string, base: number, imgs: string[], tags: string, desc: string, colors?: string[]): Tpl => ({
  key,
  name,
  base,
  imgs: imgs.map(unsplash),
  tags: tags.split(",").map((s) => s.trim()),
  desc,
  colors,
});

const TEMPLATES: Partial<Record<ShopCategory, Tpl[]>> = {
  eyewear: [
    T("aviator", "Polarized Aviator Sunglasses", 2800, ["1473496169904-658ba7c44d8a", "1577803645773-f96470509666"], "sunglasses, shades, aviator, polarized, uv400", "Lightweight metal aviators with polarized UV400 lenses that cut glare on Dhaka's brightest days. Comes with a hard case and cleaning cloth.", ["Gold", "Gunmetal"]),
    T("wayfarer", "Classic Wayfarer Sunglasses", 2200, ["1572635196237-14b3f281503f"], "sunglasses, shades, wayfarer, uv400", "The timeless square-frame look in glossy black acetate. 100% UV protection, scratch-resistant lenses.", ["Black", "Tortoise"]),
    T("round", "Round Metal Sunglasses", 1900, ["1511499767150-a48a237f0083"], "sunglasses, round, retro, shades", "Retro round frames with thin gold temples and green-tint lenses. Adjustable nose pads for all-day comfort.", ["Gold", "Silver"]),
    T("cateye", "Oversized Cat-Eye Sunglasses", 2600, ["1508296695146-257a814070b4"], "sunglasses, cat eye, women, shades", "Statement cat-eye frames with gradient lenses — the perfect partner for weddings and holidays.", ["Rose", "Nude"]),
    T("sport", "Sport Wrap Polarized Sunglasses", 3200, ["1577803645773-f96470509666", "1473496169904-658ba7c44d8a"], "sunglasses, sports, cycling, polarized", "Wraparound fit that stays put on rides and runs. Polarized, impact-resistant lenses.", ["Matte Black"]),
    T("bluelight", "Blue-Light Computer Glasses", 1500, ["1511499767150-a48a237f0083"], "glasses, spectacles, computer, blue light, frame", "Clear lenses that filter blue light from screens to ease eye strain. Prescription lenses can be fitted in-store."),
    T("kidsshades", "Kids UV400 Sunglasses", 900, ["1572635196237-14b3f281503f"], "sunglasses, kids, children, shades", "Flexible, unbreakable frames with full UV400 protection for little eyes."),
  ],
  watches: [
    T("minimal", "Minimalist Leather Strap Watch", 4500, ["1524592094714-0f0654e20314"], "watch, leather, minimalist, analog", "A clean 38mm dial with genuine leather strap and Japanese quartz movement. Water resistant to 30m.", ["Brown", "Black"]),
    T("chrono", "Chronograph Steel Watch", 12500, ["1547996160-81dfa63595aa", "1542496658-e33a6d0d50f6"], "watch, chronograph, steel, men", "Stainless-steel chronograph with sapphire-coated crystal, date window and 100m water resistance."),
    T("rosechrono", "Rose Gold Chronograph", 9800, ["1522312346375-d1a52e2b99b3"], "watch, rose gold, chronograph", "Rose-gold tone case with sunray dial and three working sub-dials."),
    T("fitwatch", "Smart Fitness Watch", 6500, ["1523275335684-37898b6baf30", "1546868871-7041f2a55e12"], "smartwatch, fitness, watch, heart rate", "Heart-rate, SpO2, sleep and 100+ sport modes. 10-day battery and Bangla notifications.", ["White", "Black"]),
    T("amoled", "Smartwatch AMOLED Series", 18500, ["1546868871-7041f2a55e12"], "smartwatch, watch, amoled, calling", "Always-on AMOLED display, Bluetooth calling, GPS and contactless pay support."),
    T("pilot", "Pilot Field Watch", 7800, ["1542496658-e33a6d0d50f6"], "watch, field, pilot, leather", "Legible field dial with luminous hands on a rugged leather strap."),
  ],
  footwear: [
    T("runner", "Flyknit Running Shoes", 6500, ["1542291026-7eec264c27ff"], "shoes, sneakers, running, sports", "Breathable knit upper with responsive foam for daily runs and gym days.", ["Red", "Black"]),
    T("oxford", "Leather Brogue Oxford", 5200, ["1560343090-f0409e92791a"], "shoes, formal, leather, oxford, men", "Hand-finished suede brogues with leather lining and a cushioned insole."),
    T("court", "Classic White Court Sneakers", 4200, ["1608231387042-66d1773070a5", "1460353581641-37baddab0fa2"], "sneakers, shoes, white, casual", "Clean white leather sneakers that go with everything from jeans to panjabi."),
    T("suede", "Suede High-Street Sneakers", 5800, ["1549298916-b41d501d3772"], "sneakers, shoes, suede, casual", "Tan suede uppers with a chunky sole — street style that lasts."),
    T("pastel", "Pastel Low-Top Sneakers", 4800, ["1595950653106-6c9ebd614d3a"], "sneakers, shoes, women, pastel", "Soft pastel panels and a padded collar. Light enough for long mall days."),
    T("trainer", "Trail Training Shoes", 5500, ["1606107557195-0e29a4b5b4aa", "1491553895911-0055eca6402d"], "shoes, training, gym, running", "Grippy outsole and stable heel for the gym, the track and the trail."),
    T("aircush", "Air-Cushion Lifestyle Sneakers", 7200, ["1600185365483-26d7a4cc7519"], "sneakers, shoes, air, lifestyle", "Visible air cushioning and a retro silhouette."),
  ],
  bags: [
    T("handbag", "Structured Leather Handbag", 6800, ["1584917865442-de89df76afd3"], "bag, handbag, leather, women", "Top-handle bag in genuine leather with detachable strap and three inner pockets.", ["Red", "Black", "Tan"]),
    T("crossbody", "Quilted Chain Crossbody", 5400, ["1548036328-c9fa89d128fa"], "bag, crossbody, quilted, party", "Chevron-quilted crossbody with gold-tone chain — fits phone, cards and lipstick."),
    T("rattan", "Woven Rattan Top-Handle Bag", 3800, ["1590874103328-eac38a683ce7"], "bag, rattan, handmade, women", "Handwoven rattan with leather trims — a summer favourite."),
    T("backpack", "Everyday Laptop Backpack", 3200, ["1553062407-98eeb64c6a62"], "bag, backpack, laptop, school, office", "Water-resistant backpack with padded 15.6\" laptop sleeve and USB port."),
    T("tote", "Kraft Shopper Tote", 1200, ["1534452203293-494d7ddbf7e0"], "bag, tote, shopper", "Sturdy reusable tote for the weekly shop."),
  ],
  men: [
    T("shirt", "Formal Cotton Shirt", 2200, ["1602810318383-e386cc2a3ccf"], "shirt, formal, office, men", "Wrinkle-free 100% cotton shirt with a modern slim fit.", ["White", "Blue", "Maroon"]),
    T("suit", "Slim-Fit Check Suit", 18500, ["1594938298603-c8148c4dae35"], "suit, blazer, formal, wedding", "Two-piece check suit in a wool blend — ready for weddings and boardrooms. Free alterations."),
    T("tee", "Premium Crew-Neck T-Shirt", 950, ["1521572163474-6864f9cf17ab", "1618354691373-d851c5c3a990"], "t-shirt, tee, cotton, casual", "Heavyweight combed-cotton tee that keeps its shape wash after wash.", ["White", "Black"]),
    T("graphic", "Graphic Print T-Shirt", 850, ["1576566588028-4147f3842f27"], "t-shirt, graphic, tee, casual", "Soft-touch print on breathable cotton."),
    T("bomber", "Bomber Jacket", 4800, ["1591047139829-d91aecb6caea"], "jacket, bomber, winter, men", "Lightweight bomber with ribbed cuffs — perfect for Dhaka winters."),
    T("sweat", "Fleece Sweatshirt", 2400, ["1620799140408-edc6dcb6d633"], "sweatshirt, winter, hoodie, fleece", "Brushed fleece inside, clean look outside."),
    T("panjabi", "Embroidered Cotton Panjabi", 3200, ["1555529669-e69e7aa0ba9a"], "panjabi, punjabi, kurta, eid, festive", "Fine cotton panjabi with hand embroidery on the placket — Eid and wedding ready."),
  ],
  women: [
    T("silksaree", "Handloom Silk Saree", 8500, ["1610030469983-98e550d6193c"], "saree, sari, silk, handloom, women", "Pure handloom silk with a woven zari border and matching blouse piece."),
    T("jamdani", "Dhakai Jamdani Saree", 14500, ["1610030469983-98e550d6193c"], "saree, jamdani, dhakai, handloom", "Hand-woven Dhakai jamdani — UNESCO-listed craft, made by Rupganj weavers."),
    T("anarkali", "Embroidered Anarkali Set", 6200, ["1583391733956-3750e0ff4e8b"], "anarkali, three piece, festive, women", "Flowing anarkali with dupatta and churidar, delicate thread embroidery."),
    T("threepiece", "Cotton Three-Piece", 3200, ["1583391733956-3750e0ff4e8b", "1490481651871-ab68de25d43d"], "three piece, salwar kameez, cotton, women", "Breathable printed cotton three-piece for everyday wear."),
    T("kurti", "Linen Kurti", 1650, ["1490481651871-ab68de25d43d"], "kurti, tops, linen, women", "Relaxed linen kurti with wooden buttons."),
    T("gown", "Party Gown", 7500, ["1601924994987-69e26d50dc26"], "gown, party, dress, women", "Floor-length party gown in soft georgette."),
  ],
  jewellery: [
    T("pearl", "Freshwater Pearl Necklace", 6500, ["1515562141207-7a88fb7ce338"], "necklace, pearl, jewellery", "Hand-knotted freshwater pearls with a sterling silver clasp."),
    T("halo", "Diamond Halo Ring", 45000, ["1605100804763-247f67b3557e"], "ring, diamond, engagement, jewellery", "Certified diamond centre stone with a halo setting in 18K white gold."),
    T("sapphire", "Sapphire Drop Earrings", 12000, ["1535632066927-ab7c9ab60908"], "earrings, sapphire, jewellery, party", "Blue sapphire drops framed by sparkling crystals."),
    T("hoops", "Gold-Plated Hoop Earrings", 2400, ["1617038220319-276d3cfab638"], "earrings, hoops, gold, daily", "Chunky twisted hoops in 18K gold plating."),
    T("pendant", "Crystal Pendant Chain", 3500, ["1599643478518-a784e5dc4c8f"], "necklace, pendant, chain, jewellery", "Faceted crystal pendant on a fine curb chain."),
    T("bangles", "22K Gold Bangles (pair)", 98000, ["1617038220319-276d3cfab638"], "bangles, gold, 22k, bridal", "Hallmarked 22K gold bangles with traditional filigree. Price varies with gold rate."),
  ],
  beauty: [
    T("floral", "Floral Eau de Parfum 100ml", 9500, ["1541643600914-78b084683601"], "perfume, fragrance, women, edp", "A bright floral bouquet with a warm musk base. Long-lasting EDP."),
    T("roseoud", "Rose Oud Eau de Parfum 50ml", 7200, ["1592945403244-b3fbafd7f539"], "perfume, oud, rose, fragrance", "Damask rose meets smoky oud — a modern take on a classic."),
    T("aqua", "Aqua Bleu Men's EDP 100ml", 8800, ["1523293182086-7651a899d37f"], "perfume, men, fragrance, edp", "Fresh citrus and cedar for everyday confidence."),
    T("noir", "Noir Intense Perfume 100ml", 9900, ["1585386959984-a4155224a1ad"], "perfume, fragrance, night, edp", "Dark, sweet and seductive — made for evenings out."),
    T("lipstick", "Matte Lipstick Duo", 1250, ["1586495777744-4413f21062fa"], "lipstick, makeup, matte, beauty", "Two long-wear matte shades that don't dry your lips."),
    T("brushes", "Pro Makeup Brush Kit", 2200, ["1596462502278-27bfdc403348"], "makeup, brushes, beauty, kit", "12 vegan-bristle brushes for face and eyes."),
    T("skinset", "Glow Skincare Set", 3400, ["1598440947619-2c35fc9aa908", "1571781926291-c477ebfd024b"], "skincare, cleanser, moisturiser, set", "Cleanser, toner and moisturiser — a complete routine for humid weather."),
    T("serum", "Vitamin C Face Serum", 1450, ["1612817288484-6f916006741a", "1556228578-8c89e6adf883"], "serum, skincare, vitamin c", "15% vitamin C serum for brighter, even skin."),
    T("palette", "Compact & Eyeshadow Palette", 1850, ["1522335789203-aabd1fc54bc9"], "makeup, palette, compact, eyeshadow", "Pressed compact plus nine wearable eyeshadow shades."),
    T("attar", "Pure Oud Attar 12ml", 1600, ["1592945403244-b3fbafd7f539"], "attar, oud, perfume, alcohol free", "Alcohol-free concentrated oud oil."),
  ],
  kids: [
    T("train", "Wooden Train Set", 2600, ["1596461404969-9ae70f2830c1"], "toy, train, wooden, kids", "42-piece wooden railway with bridge, station and magnetic carriages."),
    T("robots", "Retro Robot Collection", 1800, ["1558060370-d644479cb6f7"], "toy, robot, kids, collectible", "Wind-up tin robots — a set of three."),
    T("blocks", "Building Blocks 500 pcs", 2200, ["1558060370-d644479cb6f7"], "toy, blocks, lego, kids, educational", "Compatible bricks that build imagination."),
    T("kidsneaker", "Kids Light-Up Sneakers", 2100, ["1595950653106-6c9ebd614d3a"], "shoes, sneakers, kids", "LED soles that glow with every step."),
    T("kidstee", "Kids Graphic Tee", 650, ["1576566588028-4147f3842f27"], "t-shirt, kids, tee", "Soft cotton tee with fun print."),
    T("kidsbag", "Kids School Backpack", 1400, ["1553062407-98eeb64c6a62"], "bag, backpack, school, kids", "Ergonomic backpack with reflective strips."),
  ],
  home: [
    T("sofa", "Velvet 3-Seater Sofa", 68000, ["1555041469-a586c61ea9bc"], "sofa, furniture, living room, velvet", "Deep-seat velvet sofa on solid wood legs. Free delivery inside Dhaka."),
    T("lamp", "Industrial Floor Lamp", 7400, ["1507473885765-e6ed057f782c"], "lamp, lighting, floor lamp, decor", "Matte metal floor lamp with adjustable head."),
    T("frames", "Gallery Wall Frame Set", 3200, ["1513519245088-0e12902e5a38"], "frames, wall decor, photo, art", "Set of 9 frames with a hanging template."),
    T("cushion", "Linen Cushion Covers (set of 4)", 1400, ["1555041469-a586c61ea9bc"], "cushion, linen, decor", "Washable linen covers in earthy tones."),
    T("vase", "Handcrafted Ceramic Vase", 1600, ["1513519245088-0e12902e5a38"], "vase, ceramic, decor, handmade", "Glazed stoneware vase made by local potters."),
  ],
  mobile: [
    T("phonepro", "Smartphone Pro 256GB", 135000, ["1592750475338-74b7b21085ab"], "phone, mobile, smartphone, iphone, 256gb", "Pro camera system, titanium frame and all-day battery. Official warranty."),
    T("phoneultra", "Smartphone Ultra 5G 512GB", 145000, ["1610945415295-d9bbf067e59c"], "phone, mobile, smartphone, samsung, 5g", "200MP camera, built-in stylus and 5G. Official warranty."),
    T("phonemid", "Smartphone 128GB", 32000, ["1511707171634-5f897ff02aa9"], "phone, mobile, smartphone, budget", "Great camera, big battery, great value."),
    T("earbuds", "Wireless Earbuds Pro (ANC)", 6500, ["1572569511254-d8f925fe2cbb"], "earbuds, earphone, wireless, airpods, audio", "Active noise cancelling, transparency mode and wireless charging case."),
    T("anc", "Over-Ear Noise Cancelling Headphones", 14500, ["1609081219090-a6d81d3085bf", "1505740420928-5e560c06d30e"], "headphones, headphone, wireless, anc, audio", "Industry-leading noise cancelling with 30-hour battery.", ["Silver", "Black"]),
    T("studio", "Studio Wired Headphones", 3800, ["1583394838336-acd977736f90"], "headphones, headphone, wired, studio, audio", "Flat-response studio monitors for music and calls."),
    T("bass", "Bass Wireless Headphones", 5200, ["1585298723682-7115561c51b7", "1505740420928-5e560c06d30e"], "headphones, headphone, bass, wireless, audio", "Deep bass, foldable design, 40-hour battery."),
  ],
  computers: [
    T("ultrabook", "Ultrabook 14\" 16GB / 512GB", 165000, ["1517336714731-489689fd1ca8"], "laptop, notebook, macbook, ultrabook", "All-day battery, featherweight aluminium body and a brilliant display."),
    T("bizlaptop", "Business Laptop 15.6\" Core i7", 98000, ["1496181133206-80ce9b88a853"], "laptop, notebook, office, i7", "Reliable work laptop with fingerprint login and backlit keyboard."),
    T("mirrorless", "Mirrorless Camera Kit 24MP", 112000, ["1516035069371-29a1b244cc32"], "camera, mirrorless, photography, dslr", "24MP sensor, 4K video and kit lens. Official warranty."),
    T("instant", "Instant Film Camera", 14500, ["1526170375885-4d8ecf77b99f"], "camera, instant, polaroid, film", "Point, shoot and print — fun for every party."),
    T("gaming", "Gaming Laptop RTX 16GB", 185000, ["1517336714731-489689fd1ca8"], "laptop, gaming, rtx, notebook", "High-refresh display and RTX graphics for serious gaming."),
  ],
};

const BRANDS: Partial<Record<ShopCategory, string[]>> = {
  eyewear: ["Polar Ray", "SunCraft", "Vista", "Lumen Optics"],
  watches: ["Tempo", "Northstar", "Aero", "Kairos"],
  footwear: ["Stride", "Kick", "Walkwell", "Apex Run"],
  bags: ["Carryall", "Loom & Hide", "Tote Co."],
  men: ["Northline", "Dapper", "Indigo"],
  women: ["Rangdhanu", "Bunon", "Meher"],
  jewellery: ["Swarna", "Ratna", "Moti"],
  beauty: ["Glow", "Scent Story", "Oud Royale", "Bloom"],
  kids: ["Little Planet", "Wonder", "Tiny"],
  home: ["Nest", "Casa", "Gharoa"],
  mobile: ["Galaxy Tech", "Pixel", "SoundMax", "Nova"],
  computers: ["Byte", "Studio", "Pro Desk"],
};

/* ─── Build everything ───────────────────────────────────────────────────── */
export interface SeedData {
  units: Unit[];
  shops: Shop[];
  products: Product[];
  orders: Order[];
  bills: Bill[];
  enquiries: Enquiry[];
  reviews: Review[];
}

let cache: SeedData | null = null;

export function seed(): SeedData {
  if (cache) return structuredClone(cache);
  const units: Unit[] = [];
  const shops: Shop[] = [];
  const products: Product[] = [];

  for (const floor of [1, 2, 3, 4, 5] as FloorId[]) {
    const r = rng(1000 + floor);
    const slots = floorSlots(floor);
    // pick 5 vacant + 1 reserved (never the big merged units)
    const candidates = slots.map((_, i) => i).filter((i) => !SPECIAL[unitCode(floor, slots[i].block, slots[i].n)]);
    const shuffled = shuffle(candidates, r);
    const vacantIdx = new Set(shuffled.slice(0, 5));
    const reservedIdx = new Set(shuffled.slice(5, 6));
    let t = 0;
    slots.forEach((s, i) => {
      const code = unitCode(floor, s.block, s.n);
      const area = Math.round((s.w * s.h) / 40 / 5) * 5;
      const factor = s.frontage === "corner" ? 1.2 : s.frontage === "atrium" ? 1.1 : 1;
      const rent = Math.round((area * RATE[floor] * factor) / 500) * 500;
      const unit: Unit = {
        id: code,
        code,
        floor,
        block: s.block,
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h,
        door: s.door,
        area,
        status: "occupied",
        rent,
        serviceRate: DEFAULT_RATES.serviceRate,
        frontage: s.frontage,
        suitedFor: SUITED[floor],
        createdAt: iso(400),
      };
      const special = SPECIAL[code];
      if (!special && vacantIdx.has(i)) {
        unit.status = "vacant";
        unit.availableFrom = r() < 0.5 ? `2026-12-${pad(1 + Math.floor(r() * 25))}` : `2027-01-${pad(1 + Math.floor(r() * 25))}`;
        unit.note = s.frontage === "atrium" ? "Faces the atrium — high footfall" : s.frontage === "corner" ? "Corner unit with two glass fronts" : "Shopfront on the main corridor";
        units.push(unit);
        return;
      }
      if (!special && reservedIdx.has(i)) {
        unit.status = "reserved";
        unit.availableFrom = "2027-01-01";
        unit.note = "Reserved — lease papers in progress";
        units.push(unit);
        return;
      }
      const row = special ?? TENANTS[floor][t++];
      if (!row) {
        unit.status = "vacant";
        unit.availableFrom = "2026-12-15";
        units.push(unit);
        return;
      }
      const [name, category] = row;
      const h = hash(name);
      const id = "s-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const tags = TAGLINES[category];
      const hasTpl = !!TEMPLATES[category];
      const shop: Shop = {
        id,
        name,
        unitId: code,
        floor,
        category,
        tagline: tags[h % tags.length],
        description: `${name} has been part of Bashundhara City since ${2005 + (h % 18)}. ${tags[(h + 1) % tags.length]} — visit us at shop ${code} on ${["", "Level 1", "Level 2", "Level 3", "Level 4", "Level 5"][floor]}.`,
        logoBg: LOGO_BG[h % LOGO_BG.length],
        phone: `01${[7, 8, 9, 5, 3][h % 5]}${String(10000000 + (h % 89999999)).slice(0, 8)}`,
        email: `${id.slice(2).replace(/-/g, "")}@shop.bashundhara-city.com`,
        owner: OWNERS[h % OWNERS.length],
        hours: category === "food" || category === "entertainment" ? "11:00 – 22:00" : "10:00 – 21:00",
        rating: Math.round((4 + (h % 10) / 10) * 10) / 10,
        reviews: 20 + (h % 480),
        marketplace: hasTpl,
        since: String(2005 + (h % 18)),
        createdAt: iso(300 + (h % 200)),
      };
      unit.shopId = id;
      units.push(unit);
      shops.push(shop);

      // products
      const tpls = TEMPLATES[category];
      if (tpls) {
        const pr = rng(h);
        const count = Math.min(tpls.length, 4 + Math.floor(pr() * 3));
        const picks = shuffle(tpls, pr).slice(0, count);
        const brands = BRANDS[category] ?? [name];
        picks.forEach((tp, k) => {
          const jitter = 0.86 + pr() * 0.36;
          const price = roundPrice(tp.base * jitter);
          const onSale = pr() < 0.32;
          const stock = pr() < 0.08 ? 0 : 2 + Math.floor(pr() * 38);
          products.push({
            id: `p-${id.slice(2)}-${tp.key}`,
            shopId: id,
            name: tp.name,
            category,
            brand: brands[Math.floor(pr() * brands.length)],
            price,
            compareAt: onSale ? roundPrice(price * (1.18 + pr() * 0.25)) : undefined,
            images: tp.imgs,
            description: tp.desc,
            stock,
            rating: Math.round((3.7 + pr() * 1.3) * 10) / 10,
            reviews: 3 + Math.floor(pr() * 260),
            sold: 5 + Math.floor(pr() * 900),
            published: pr() > 0.04,
            featured: pr() < 0.18,
            tags: tp.tags,
            colors: tp.colors,
            templateKey: tp.key,
            createdAt: iso(Math.floor(pr() * 120) + k),
          });
        });
      }
    });
  }

  const orders = seedOrders(shops, products);
  const bills = seedBills(units, shops);
  const enquiries = seedEnquiries(units);
  cache = { units, shops, products, orders, bills, enquiries, reviews: [] };
  return structuredClone(cache);
}

/** Fisher–Yates with a seeded generator (sort() with a random comparator differs between JS engines). */
function shuffle<T>(arr: T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function roundPrice(n: number) {
  if (n < 2000) return Math.round(n / 10) * 10 - (n > 100 ? 0 : 0);
  if (n < 20000) return Math.round(n / 50) * 50;
  return Math.round(n / 500) * 500;
}

const OWNERS = ["Md. Rafiqul Islam", "Nusrat Jahan", "Tanvir Ahmed", "Farhana Akter", "Shafiqul Haque", "Mahmuda Khatun", "Imran Hossain", "Sabrina Rahman", "Kamrul Hasan", "Ayesha Siddika", "Arif Chowdhury", "Shirin Sultana"];
const CUSTOMERS = ["Rakib Hasan", "Tasnim Ara", "Nafis Iqbal", "Sadia Islam", "Mehedi Hasan", "Jannatul Ferdous", "Ashik Rahman", "Sumaiya Akter", "Fahim Shahriar", "Lamia Chowdhury", "Riyad Mahmud", "Nabila Karim"];
const AREAS = ["Dhanmondi 27, Dhaka", "House 12, Road 5, Banani", "Mirpur DOHS, Dhaka", "Green Road, Dhaka", "Uttara Sector 7, Dhaka", "Mohammadpur, Dhaka", "Gulshan 2, Dhaka", "Bashundhara R/A, Dhaka"];

function seedOrders(shops: Shop[], products: Product[]): Order[] {
  const r = rng(77);
  const list: Order[] = [];
  const live = products.filter((p) => p.published && p.stock > 0);
  const demo = live.filter((p) => p.shopId === DEMO_SHOP_ID);
  for (let i = 0; i < 82; i++) {
    // the demo shop gets a steady stream of orders so its dashboard has something to show
    const p = i % 6 === 0 && demo.length ? demo[Math.floor(r() * demo.length)] : live[Math.floor(r() * live.length)];
    const shop = shops.find((s) => s.id === p.shopId)!;
    const more = live.filter((q) => q.shopId === shop.id && q.id !== p.id);
    const items = [{ productId: p.id, name: p.name, image: p.images[0], price: p.price, qty: 1 + Math.floor(r() * 2) }];
    if (more.length && r() < 0.3) {
      const q = more[Math.floor(r() * more.length)];
      items.push({ productId: q.id, name: q.name, image: q.images[0], price: q.price, qty: 1 });
    }
    const daysAgo = i < 3 ? 0 : Math.floor(Math.pow(r(), 1.6) * 45);
    const fulfilment = r() < 0.55 ? "pickup" : "delivery";
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const deliveryFee = fulfilment === "delivery" ? 80 : 0;
    const status: OrderStatus =
      daysAgo < 1 ? "new" : daysAgo < 3 ? (r() < 0.5 ? "confirmed" : "ready") : r() < 0.08 ? "cancelled" : "completed";
    const c = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)];
    const code = `BC-${2611 + Math.floor(i / 9)}${pad(10 + i)}`;
    list.push({
      id: `o-${i}`,
      code,
      groupCode: code,
      shopId: shop.id,
      customer: {
        name: c,
        phone: `01${7 + (i % 3)}${String(30000000 + i * 7919).slice(0, 8)}`,
        email: c.toLowerCase().replace(/[^a-z]/g, ".") + "@mail.com",
        address: fulfilment === "delivery" ? AREAS[i % AREAS.length] : undefined,
        note: r() < 0.2 ? "Please call before delivery" : undefined,
      },
      fulfilment,
      payment: r() < 0.6 ? "cod" : r() < 0.7 ? "bkash" : "card",
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status,
      createdAt: iso(daysAgo, 10 + Math.floor(r() * 10)),
    });
  }
  // make sure the demo shop has fresh orders to act on
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}


function seedBills(units: Unit[], shops: Shop[]): Bill[] {
  const r = rng(4242);
  const bills: Bill[] = [];
  let n = 1000;
  const periods = ["2026-09", "2026-10", "2026-11"];
  for (const shop of shops) {
    const unit = units.find((u) => u.id === shop.unitId)!;
    const habit = r(); // < .12 → late payer
    periods.forEach((period, pi) => {
      const due = `${addMonths(period, 1)}-10`;
      const kwh = Math.round(unit.area * (shop.floor === 4 ? 2.4 : shop.floor === 5 ? 3.2 : 1.6) * (0.85 + r() * 0.3));
      const lines: [BillType, number, Bill["meter"]?][] = [
        ["rent", unit.rent],
        ["service", Math.round(unit.area * unit.serviceRate)],
        ["electricity", kwh * DEFAULT_RATES.electricityPerUnit, { units: kwh, rate: DEFAULT_RATES.electricityPerUnit }],
        ["water", shop.category === "food" ? 4200 : DEFAULT_RATES.water],
      ];
      if (shop.floor >= 4) lines.push(["generator", DEFAULT_RATES.generator]);
      if (period === "2026-11") lines.push(["marketing", DEFAULT_RATES.marketing]);
      for (const [type, amount, meter] of lines) {
        const sentAt = `${addMonths(period, 1)}-01T10:00:00.000Z`;
        let status: Bill["status"] = "paid";
        if (pi === 2) {
          // November: just sent
          status = habit < 0.3 ? "paid" : habit < 0.42 ? "submitted" : "sent";
        } else if (pi === 1 && habit < 0.12) status = "sent"; // overdue
        else if (pi === 1 && habit < 0.16) status = "submitted";
        const paidDay = 3 + Math.floor(r() * 7);
        bills.push({
          id: `b-${n}`,
          code: `INV-${period.replace("-", "")}-${n++}`,
          shopId: shop.id,
          type,
          period,
          amount,
          meter,
          dueDate: due,
          status,
          sentAt,
          submittedAt: status === "submitted" || status === "paid" ? `${addMonths(period, 1)}-${pad(paidDay)}T12:00:00.000Z` : undefined,
          paidAt: status === "paid" ? `${addMonths(period, 1)}-${pad(paidDay + 1)}T12:00:00.000Z` : undefined,
          payment: status === "submitted" || status === "paid" ? { method: r() < 0.5 ? "Bank transfer" : "bKash", ref: `TX${Math.floor(r() * 9e7 + 1e7)}` } : undefined,
          createdAt: sentAt,
        });
      }
    });
  }
  return bills;
}

function seedEnquiries(units: Unit[]): Enquiry[] {
  const vac = units.filter((u) => u.status === "vacant");
  const rows: [string, string, ShopCategory, string][] = [
    ["Shahriar Kabir", "Kabir Leather Works", "bags", "Looking for a corridor-facing unit for a leather goods brand. Can we visit this week?"],
    ["Tahmina Rahman", "Petals Boutique", "women", "Interested in a 300+ sq ft unit on Level 1. Please share the lease terms."],
    ["Zubair Alam", "Zoom Mobile", "mobile", "Need a shop on the tech floor with a service counter. What is the advance amount?"],
    ["Nadia Haque", "Cafe Nadia", "food", "Is gas line available for this food court unit?"],
    ["Fardin Hossain", "Kick Culture", "footwear", "Would like a 3-year lease. Is the rent negotiable?"],
  ];
  return rows.map(([name, business, category, message], i) => ({
    id: `e-${i}`,
    unitId: vac[(i * 4) % vac.length].id,
    name,
    business,
    category,
    message,
    phone: `0171${String(1234567 + i * 1111).slice(0, 7)}`,
    email: business.toLowerCase().replace(/[^a-z]/g, "") + "@gmail.com",
    status: i < 3 ? "new" : i === 3 ? "contacted" : "closed",
    createdAt: iso(i * 2 + 1),
  }));
}

/* ─── Generated reviews (not stored) ─────────────────────────────────────── */
const REVIEW_TEXT = [
  "Exactly as shown. Picked it up from the shop the same evening — very smooth.",
  "Good quality for the price. The shop staff were helpful when I collected it.",
  "Original product, packaging was perfect. Will order again.",
  "Delivered to Dhanmondi in a day. Happy with it!",
  "Compared prices across three shops here and this was the best deal.",
  "Nice finish and fits well. Slightly different shade than the photo.",
];
export function generatedReviews(p: Product): Review[] {
  const r = rng(hash(p.id));
  const n = Math.min(3, p.reviews);
  return Array.from({ length: n }, (_, i) => ({
    id: `gr-${p.id}-${i}`,
    productId: p.id,
    name: CUSTOMERS[Math.floor(r() * CUSTOMERS.length)],
    rating: Math.max(3, Math.min(5, Math.round(p.rating + (r() - 0.4)))),
    text: REVIEW_TEXT[Math.floor(r() * REVIEW_TEXT.length)],
    createdAt: iso(3 + Math.floor(r() * 60)),
  }));
}
