import type {
  StoreInfo,
  CategoryInfo,
  ChickenFlavorDetail,
  SamgyupSetDetail,
  SamgyupSetCode,
  UnliPakDetail,
  UnliPakCode,
  PromoBanner,
  DeliveryPartner,
  BranchInfo,
} from "./types";

export const DELIVERY_PARTNERS: DeliveryPartner[] = [
  {
    id: "cartman",
    name: "Mr. Cartman Antique",
    tagline: "Online Rider & Pabili Service in San Jose, Antique",
    facebookUrl: "https://www.facebook.com/OnlineRiderAntique/",
    messengerUrl: "https://m.me/OnlineRiderAntique",
    badge: "Popular Antique Courier",
    serviceType: "Fast Food Delivery & Pabili",
    color: "#E11D48",
  },
  {
    id: "sugo",
    name: "SUGO Express",
    tagline: "On-demand food delivery & rider errands in Antique",
    facebookUrl: "https://www.facebook.com/p/SUGO-Express-61572859325227/",
    messengerUrl: "https://www.facebook.com/p/SUGO-Express-61572859325227/",
    badge: "Express Pabili Rider",
    serviceType: "Door-to-Door Delivery",
    color: "#2563EB",
  },
  {
    id: "errandpro",
    name: "ErrandPro Antique",
    tagline: "Professional errands, pickup, and food pabili services",
    facebookUrl: "https://www.facebook.com/p/ErrandPro-Antique-61576594030994/",
    messengerUrl: "https://www.facebook.com/p/ErrandPro-Antique-61576594030994/",
    badge: "Trusted Errand Partner",
    serviceType: "Reliable Food Pabili",
    color: "#059669",
  },
];

// Add-on cost for SUGO / delivery packaging container to put the food securely for delivery
export const SUGO_PACKAGING_FEE = 5;

export const STORE_BRANCHES: BranchInfo[] = [
  {
    id: "san-jose",
    name: "Pak na Pak - San Jose Main",
    town: "San Jose de Buenavista, Antique",
    tagline: "Our flagship restaurant with full unli chicken, pasta, and samgyupsal grill",
    badge: "Main Branch",
    fullAddress: "San Jose de Buenavista, 5700 Antique, Philippines",
    landmark: "Town Center, San Jose de Buenavista (Near EBJ Freedom Park & Trade Hall)",
    coordinates: {
      lat: 10.74189637279932,
      lng: 121.93939029205245,
      str: "10.741896, 121.939390",
    },
    facebookUrl: "https://www.facebook.com/pork.ever",
    facebookHandle: "@pork.ever",
    messengerUrl: "https://m.me/pork.ever",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=10.74189637279932,121.93939029205245",
    googleMapsEmbedUrl: "https://maps.google.com/maps?q=10.74189637279932,121.93939029205245&hl=en&z=17&output=embed",
    openingHours: "10:00 AM - 9:00 PM",
    operatingDays: "Open Daily (Monday to Sunday)",
    samgyupHours: "11:00 AM - 9:30 PM",
    contactNumber: "+63 917 628 9102",
  },
  {
    id: "sibalom",
    name: "Pak na Pak - Sibalom Branch",
    town: "Sibalom, Antique",
    tagline: "Serving crispy fried chicken, rice bowls, and sulit barkada favorites in Sibalom",
    badge: "Sibalom Branch",
    fullAddress: "Sibalom, 5701 Antique, Philippines",
    landmark: "Poblacion / Town Center, Sibalom, Antique",
    coordinates: {
      lat: 10.786897358232114,
      lng: 122.01643319435914,
      str: "10.786897, 122.016433",
    },
    facebookUrl: "https://www.facebook.com/profile.php?id=61594810508350",
    facebookHandle: "Pak na Pak Sibalom",
    messengerUrl: "https://m.me/61594810508350",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=10.786897358232114,122.01643319435914",
    googleMapsEmbedUrl: "https://maps.google.com/maps?q=10.786897358232114,122.01643319435914&hl=en&z=17&output=embed",
    openingHours: "10:00 AM - 9:00 PM",
    operatingDays: "Open Daily (Monday to Sunday)",
    samgyupHours: "11:00 AM - 9:00 PM",
    contactNumber: "+63 917 628 9102",
  },
];

export const STORE_INFO: StoreInfo = {
  name: "Pak na Pak",
  tagline: "Sulit sa Sarap. Busog Ka.",
  location: "San Jose & Sibalom, Antique",
  fullAddress: "San Jose de Buenavista, 5700 Antique, Philippines",
  landmark: "Town Center, San Jose de Buenavista (Near EBJ Freedom Park & Trade Hall)",
  contactNumber: "+63 917 628 9102",
  facebookUrl: "https://www.facebook.com/pork.ever",
  messengerUrl: "https://m.me/pork.ever",
  openingHours: "10:00 AM - 9:00 PM",
  operatingDays: "Open Daily (Monday to Sunday)",
  samgyupHours: "11:00 AM - 9:30 PM",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=10.74189637279932,121.93939029205245&hl=en&z=17&output=embed",
  branches: STORE_BRANCHES,
};

export const MENU_CATEGORIES: CategoryInfo[] = [
  {
    id: "all",
    label: "All Meals",
    shortLabel: "All",
    iconName: "Utensils",
    description: "Browse everything on the official Pak na Pak menu",
  },
  {
    id: "best-sellers",
    label: "Best Sellers",
    shortLabel: "Best",
    iconName: "Flame",
    description: "Most loved dishes by Antiqueños and barkadas",
    bannerBadge: "Crowd Favorites",
  },
  {
    id: "ala-carte",
    label: "Ala Carte & Sulit Meals",
    shortLabel: "Ala Carte",
    iconName: "Drumstick",
    description: "Famous ₱99 meals with chicken, rice, and pasta combos",
    bannerBadge: "₱99 Hits",
  },
  {
    id: "chao-fan",
    label: "Chao Fan Special",
    shortLabel: "Chao Fan",
    iconName: "BowlFood",
    description: "Wok-fried flavorful rice topped with savory toppings & sauce",
    bannerBadge: "New Menu",
  },
  {
    id: "unlimited",
    label: "Unlimited Feasts",
    shortLabel: "Unli",
    iconName: "Infinity",
    description: "Eat all you can chicken, rice, pasta & bottomless iced tea",
    bannerBadge: "Sulit Unli",
  },
  {
    id: "samgyupsal",
    label: "Unlimited Samgyupsal",
    shortLabel: "Samgyup",
    iconName: "Beef",
    description: "Authentic Korean-style grill with meats, 8 side dishes & cheese dip",
    bannerBadge: "2 Hours Unli",
  },
  {
    id: "chicken-flavors",
    label: "12 Chicken Glazes",
    shortLabel: "Flavors",
    iconName: "Sparkles",
    description: "Signature crispy wings & cuts glazed in our 12 secret sauces",
  },
  {
    id: "pepper-rice",
    label: "Sizzling Pepper Rice",
    shortLabel: "Pepper Rice",
    iconName: "CookingPot",
    description: "Hot plate teppan rice with butter, sweet corn & sizzling meat",
  },
  {
    id: "sizzling",
    label: "Sizzling Plates",
    shortLabel: "Sizzling",
    iconName: "Fire",
    description: "Hot, sizzling plates served with savory gravy & rice",
    bannerBadge: "₱99 Sizzlers",
  },
  {
    id: "takeout-bundles",
    label: "Take-out Bundles",
    shortLabel: "Bundles",
    iconName: "ShoppingBag",
    description: "10 & 20 pcs chicken buckets and family pasta pans for barkadas",
    bannerBadge: "Barkada Feast",
  },
  {
    id: "snacks",
    label: "Snacks & Sides",
    shortLabel: "Snacks",
    iconName: "Sandwich",
    description: "Chicken Pak Burger, Cheesy Loaded Fries, Poppers & more",
  },
  {
    id: "drinks",
    label: "Drinks, Pitchers & Beer",
    shortLabel: "Drinks",
    iconName: "GlassWater",
    description: "Refreshing lemonade, cucumber pitchers, beer, soju & softdrinks",
  },
];

export const CHICKEN_FLAVORS_LIST: ChickenFlavorDetail[] = [
  {
    id: "garlic-parm",
    name: "Garlic Parmesan",
    description: "Rich buttery garlic sauce tossed in authentic grated parmesan cheese",
    isPopular: true,
    colorHex: "#F59E0B",
  },
  {
    id: "spicy-garlic-parm",
    name: "Spicy Garlic Parmesan",
    description: "Signature garlic parmesan with an exhilarating chili kick",
    isSpicy: true,
    isPopular: true,
    colorHex: "#EA580C",
  },
  {
    id: "spicy-buffalo",
    name: "Spicy Buffalo",
    description: "Classic New York style tangy buffalo sauce with intense chili heat",
    isSpicy: true,
    colorHex: "#DC2626",
  },
  {
    id: "chili-cheese",
    name: "Chili Cheese",
    description: "Creamy warm melted cheese sauce infused with zesty chili peppers",
    isSpicy: true,
    colorHex: "#D97706",
  },
  {
    id: "cheddar-cheese",
    name: "Cheddar Cheese",
    description: "Smooth, velvety golden cheddar cheese coating every crispy bite",
    colorHex: "#FBBF24",
  },
  {
    id: "honey-glazed",
    name: "Honey Glazed",
    description: "Pure golden sweet honey reduction with a glossy, caramelized finish",
    isPopular: true,
    colorHex: "#EAB308",
  },
  {
    id: "teriyaki",
    name: "Teriyaki",
    description: "Japanese sweet soy glaze simmered with ginger, garlic, and sesame",
    colorHex: "#78350F",
  },
  {
    id: "salted-egg",
    name: "Salted Egg",
    description: "Decadent creamy salted egg yolk with curry leaves and butter aroma",
    isPopular: true,
    colorHex: "#CA8A04",
  },
  {
    id: "barbeque",
    name: "Barbeque",
    description: "Sweet and smoky hickory BBQ sauce with that authentic grill flavor",
    colorHex: "#991B1B",
  },
  {
    id: "korean-bbq",
    name: "Korean BBQ",
    description: "Savory-sweet Korean marinade packed with soy, garlic, and sesame oil",
    colorHex: "#451A03",
  },
  {
    id: "classic-gravy",
    name: "Classic Gravy",
    description: "Timeless rich, savory peppered brown gravy brewed in-house",
    colorHex: "#713F12",
  },
  {
    id: "classic-orange-glazed",
    name: "Classic Orange Glazed",
    description: "Tangy, sweet, and zesty citrus orange reduction. A fresh new favorite!",
    isNew: true,
    colorHex: "#F97316",
  },
];

export const SAMGYUP_SETS: SamgyupSetDetail[] = [
  {
    id: "set-a",
    code: "Set A",
    pricePerHead: 249,
    minPersons: 2,
    timeLimit: "2 Hours",
    tagline: "Essential Korean BBQ experience for meat lovers",
    highlightBadge: "Sulit Starter",
    image: "/dishes/samgyup-table-spread.jpg",
    unlimitedItems: [
      "Unlimited White Rice",
      "Unlimited Side Dishes (4 Varieties)",
      "Unlimited Pork (3 Flavors)",
      "Unlimited Signature Sauce Dips (3 Dips)",
    ],
    complimentary: [
      "FREE 1 Set Fresh Crisp Lettuce",
      "FREE 1 Set Melted Cheese Dip (Choice of Chili Cheese or Cheddar Cheese)",
    ],
    sideDishes: ["House Kimchi", "Pickled Cucumber", "Braised Sweet Potato", "Savory Anchovy"],
    porkFlavors: ["Korean BBQ Marinade", "Spicy Gochujang", "Salt & Pepper Classic"],
    sauceDips: ["Ssamjang Paste", "Bulgogi Sweet Dip", "Sour Dip"],
  },
  {
    id: "set-b",
    code: "Set B",
    pricePerHead: 299,
    minPersons: 2,
    timeLimit: "2 Hours",
    tagline: "Unlimited Pork + Unlimited Chicken + Unlimited Lettuce & Cheese!",
    highlightBadge: "Most Popular",
    image: "/dishes/samgyup-feast-grill.jpg",
    unlimitedItems: [
      "Unlimited White Rice",
      "Unlimited Side Dishes (All 8 Varieties)",
      "Unlimited Pork (3 Flavors)",
      "Unlimited Chicken (3 Flavors)",
      "Unlimited Crisp Lettuce",
      "Unlimited Melted Cheese Dip (Chili Cheese or Cheddar)",
      "Unlimited Signature Sauce Dips",
    ],
    complimentary: ["FREE 1 Pitcher Chilled Iced Tea for every 2 persons"],
    sideDishes: [
      "House Kimchi",
      "Pickled Sweet Radish",
      "Pickled Crisp Cucumber",
      "Pickled Red Onion",
      "Braised Sweet Potato",
      "Buttery Corn",
      "Savory Anchovy",
      "Fresh Sliced Garlic",
    ],
    porkFlavors: ["Korean BBQ Marinade", "Spicy Gochujang", "Salt & Pepper Classic"],
    chickenFlavors: ["Korean BBQ Chicken", "Spicy Gochujang Chicken", "Salt & Pepper Chicken"],
    sauceDips: ["Ssamjang Paste", "Bulgogi Sweet Dip", "Sour Dip"],
  },
  {
    id: "set-c",
    code: "Set C",
    pricePerHead: 499,
    minPersons: 2,
    timeLimit: "2 Hours",
    tagline: "The Ultimate Feast: All-You-Can-Eat Pak na Pak Chicken + Samgyupsal + Bottomless Iced Tea",
    highlightBadge: "Grand VIP Feast",
    image: "/dishes/samgyup-lettuce-wrap.jpg",
    unlimitedItems: [
      "UNLIMITED Signature Pak na Pak Fried Chicken (All 12 Glaze Flavors!)",
      "Unlimited Samgyup Pork & Chicken (3 Flavors)",
      "Unlimited White Rice",
      "Unlimited Side Dishes (All 8 Varieties)",
      "Unlimited Crisp Lettuce",
      "Unlimited Melted Cheese Dip (Chili Cheese or Cheddar)",
      "Unlimited Signature Sauce Dips",
      "UNLIMITED Chilled Iced Tea",
    ],
    complimentary: [
      "VIP Full Table Experience with Fried Chicken Glazes & Samgyup Grill all at once",
    ],
    sideDishes: [
      "House Kimchi",
      "Pickled Sweet Radish",
      "Pickled Crisp Cucumber",
      "Pickled Red Onion",
      "Braised Sweet Potato",
      "Buttery Corn",
      "Savory Anchovy",
      "Fresh Sliced Garlic",
    ],
    porkFlavors: ["Korean BBQ Marinade", "Spicy Gochujang", "Salt & Pepper Classic"],
    chickenFlavors: ["Korean BBQ Chicken", "Spicy Gochujang Chicken", "Salt & Pepper Chicken"],
    sauceDips: ["Ssamjang Paste", "Bulgogi Sweet Dip", "Sour Dip"],
  },
];

/**
 * Resolves a Samgyupsal menu item ID, name, or dining preference text
 * into its canonical Samgyupsal Set code ("Set A" | "Set B" | "Set C").
 */
export function resolveSamgyupSetCode(input?: string): SamgyupSetCode {
  const normalized = (input || "").toLowerCase();
  if (normalized.includes("set c") || normalized.includes("set-c") || normalized.includes("vip")) {
    return "Set C";
  }
  if (normalized.includes("set a") || normalized.includes("set-a")) {
    return "Set A";
  }
  return "Set B";
}

/**
 * Looks up full details for a Samgyupsal Set code ("Set A" | "Set B" | "Set C").
 */
export function getSamgyupSetDetail(setCode: SamgyupSetCode): SamgyupSetDetail {
  return SAMGYUP_SETS.find((s) => s.code === setCode) ?? SAMGYUP_SETS[1];
}

/**
 * Formats the stored dining preference label for Samgyupsal table reservations.
 */
export function formatSamgyupDiningLabel(setCode: SamgyupSetCode): string {
  const detail = getSamgyupSetDetail(setCode);
  return `Unlimited Samgyupsal Grill — ${detail.code} (₱${detail.pricePerHead}/head)`;
}

export const UNLI_PAK_PACKAGES: UnliPakDetail[] = [
  {
    id: "unli-pak-a",
    code: "Unli Pak A",
    pricePerHead: 239,
    tagline: "Unlimited Crispy Chicken (12 Glazes) + Unlimited White Rice",
    highlightBadge: "Starter",
    inclusions: ["Unlimited Fried Chicken", "Unlimited White Rice", "12 Signature Glazes"],
  },
  {
    id: "unli-pak-b",
    code: "Unli Pak B",
    pricePerHead: 269,
    tagline: "Unlimited Chicken & Rice + Unlimited Spaghetti or Carbonara",
    highlightBadge: "Best Value",
    inclusions: ["Unlimited Fried Chicken", "Unlimited White Rice", "Unlimited Pasta"],
  },
  {
    id: "unli-pak-c",
    code: "Unli Pak C",
    pricePerHead: 299,
    tagline: "Ultimate Pass: Unli Chicken + Rice + Pasta + Bottomless Iced Tea",
    highlightBadge: "Supreme",
    inclusions: ["Unlimited Fried Chicken", "Unlimited White Rice", "Unlimited Pasta", "Bottomless Iced Tea"],
  },
];

/**
 * Returns true if a menu item or category is an Unlimited dine-in seat-reservation offering
 * (Unli Pak A/B/C chicken feasts or Unli Samgyupsal sets).
 */
export function isUnlimitedItem(item: {
  category?: string;
  id?: string;
  name?: string;
}): boolean {
  const cat = (item.category || "").toLowerCase();
  const id = (item.id || "").toLowerCase();
  const name = (item.name || "").toLowerCase();
  return (
    cat === "unlimited" ||
    cat === "samgyupsal" ||
    id.startsWith("unli-") ||
    id.startsWith("samgyup") ||
    /\bunli\b/i.test(name) ||
    name.includes("unlimited") ||
    name.includes("samgyup")
  );
}

/**
 * Resolves an Unli Chicken item ID, name, or dining text into its canonical code.
 */
export function resolveUnliPakCode(input?: string): UnliPakCode {
  const normalized = (input || "").toLowerCase();
  if (normalized.includes("pak c") || normalized.includes("pak-c") || normalized.includes("supreme")) {
    return "Unli Pak C";
  }
  if (normalized.includes("pak a") || normalized.includes("pak-a") || normalized.includes("starter")) {
    return "Unli Pak A";
  }
  return "Unli Pak B";
}

/**
 * Looks up full details for an Unli Pak package ("Unli Pak A" | "Unli Pak B" | "Unli Pak C").
 */
export function getUnliPakDetail(code: UnliPakCode): UnliPakDetail {
  return UNLI_PAK_PACKAGES.find((p) => p.code === code) ?? UNLI_PAK_PACKAGES[1];
}

/**
 * Formats the stored dining preference label for Unli Chicken seat reservations.
 */
export function formatUnliPakDiningLabel(code: UnliPakCode): string {
  const detail = getUnliPakDetail(code);
  return `Unlimited Chicken & Rice — ${detail.code} (₱${detail.pricePerHead}/head)`;
}

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: "promo-99",
    tag: "BARKADA SULIT DEAL",
    title: "Everything at ₱99 Only!",
    subtitle: "Pak Meal (3pcs Chicken + Rice), Full Pak Meal (2pcs + Pasta + Rice), Sizzling Sisig, and Chao Fan!",
    priceHighlight: "₱99",
    actionText: "View ₱99 Meals",
    actionCategory: "ala-carte",
    badge: "Best Value in Antique",
    bgColor: "from-amber-500 to-yellow-400",
  },
  {
    id: "promo-unli",
    tag: "UNLIMITED CRAVINGS",
    title: "Unli Chicken & Rice from ₱239",
    subtitle: "Crispy chicken unli refill with fluffy rice, savory pasta, and cold iced tea. Strictly no leftovers!",
    priceHighlight: "₱239",
    actionText: "Explore Unli Packages",
    actionCategory: "unlimited",
    badge: "Crowd Favorite",
    bgColor: "from-zinc-950 to-zinc-800",
  },
  {
    id: "promo-bundles",
    tag: "FAMILY & BARKADA TAKE-OUT",
    title: "10pcs Chicken Bucket at ₱269",
    subtitle: "Or upgrade to 20pcs Chicken (₱469) + Family Pan Spaghetti or Carbonara (₱399) for your next party!",
    priceHighlight: "₱269",
    actionText: "Order Take-Out Bundles",
    actionCategory: "takeout-bundles",
    badge: "Party Size",
    bgColor: "from-yellow-500 to-amber-600",
  },
];

export const MENU_SCAN_PAGES = [
  {
    id: "chao-fan",
    title: "Chao Fan Special Menu",
    description: "Siomai, Shanghai, Porkchop, and Fried Chicken Chao Fan with rich sauces",
    image: "/menu-scans/chao-fan.png",
  },
  {
    id: "flavors-unli",
    title: "12 Chicken Flavors & Unlimited Meals",
    description: "Chicken glazes, Pasta flavors, Unli Pak A/B/C, and ₱99 Ala Carte Meals",
    image: "/menu-scans/flavors-unli-alacarte.png",
  },
  {
    id: "pepper-sizzling",
    title: "Pepper Rice, Sizzling Plates & Bundles",
    description: "Pork & Chicken Pepper Rice, Bibimbowl, Sizzling plates, and Family Bundles",
    image: "/menu-scans/pepper-rice-sizzling-bundles.png",
  },
  {
    id: "snacks-drinks",
    title: "Snacks, Burgers & Drinks",
    description: "Chicken Pak Burger, Cheesy Loaded Fries, Lemonade Pitchers, Beer & Soju",
    image: "/menu-scans/snacks-drinks.png",
  },
  {
    id: "samgyupsal",
    title: "Unlimited Samgyupsal Sets",
    description: "Set A (₱249), Set B (₱299), Set C (₱499) with 8 side dishes and cheese dip",
    image: "/menu-scans/samgyupsal.png",
  },
];
