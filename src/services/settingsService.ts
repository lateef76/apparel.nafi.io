// src/services/settingsService.ts
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

export interface StoreSettings {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  storeHours: string;
  exchangePolicy: string;
  footerDescription: string;
  logoUrl: string;
  freeShippingThreshold: number;
  currency: string;
  productCategories: string[];
}

export interface HomeSettings {
  hero_images: string[];
  hero_title: string;
  hero_subtitle: string;
  hero_badge: string;
  story_title: string;
  story_text: string;
  story_secondary_text: string;
  featured_title: string;
  featured_subtitle: string;
  stats: {
    customers: string;
    products_sold: string;
    rating: string;
  };
}

const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "Sardius Couture",
  supportEmail: "contact@sardiuscouture.com",
  supportPhone: "+233 (0) 558 737 382",
  address: "Osu, Accra, Ghana",
  whatsappNumber: "+447951557569",
  instagramUrl: "https://instagram.com/sardius_couture",
  facebookUrl: "https://facebook.com/sardius_couture",
  twitterUrl: "https://twitter.com/sardius_couture",
  youtubeUrl: "https://youtube.com/sardius_couture",
  storeHours: "Mon - Sat: 9 AM - 8 PM\nSunday: Closed",
  exchangePolicy: "Hassle-free exchanges within 24 hours.",
  footerDescription: "Discover the perfect blend of modern fashion and timeless elegance. Curated collections for the discerning individual.",
  logoUrl: "", // Defaults to logoNavbar in component if empty
  freeShippingThreshold: 0,
  currency: "GH₵",
  productCategories: ["shoes", "bags", "shirt", "other"],
};

const DEFAULT_HOME_SETTINGS: HomeSettings = {
  hero_images: [
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536911/photo_2026-03-26_14-52-01_pjkoqc.jpg",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536913/photo_2026-03-26_14-51-54_c41tnw.jpg",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536188/SaveClip.App_481015168_18147451525367573_2038958656313325957_n_kchgck.webp",
    "https://res.cloudinary.com/dxjrmcfmm/image/upload/v1774536186/SaveClip.App_625844966_18115282672539351_3952790482147278936_n_sozfie.webp",
  ],
  hero_title: "Where Style Meets Elegance",
  hero_subtitle: "Discover our carefully curated collection of timeless pieces designed for the modern individual who values quality and authenticity.",
  hero_badge: "Sardius Couture - Est. 2024",
  story_title: "Crafted with Purpose",
  story_text: "At Sardius Couture, we believe that true style is found in simplicity and authenticity. Each piece is thoughtfully designed to become a cherished part of your wardrobe, transcending seasons and trends.",
  story_secondary_text: "We're committed to sustainable practices and ethical sourcing, ensuring that every garment tells a story of quality and care.",
  featured_title: "Featured Pieces",
  featured_subtitle: "Handpicked pieces from our latest collection that define timeless elegance",
  stats: {
    customers: "500+",
    products_sold: "1000+",
    rating: "4.9★",
  },
};

export const getStoreSettings = async (): Promise<StoreSettings> => {
  try {
    const docRef = doc(db, "store_settings", "default");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...DEFAULT_STORE_SETTINGS, ...docSnap.data() } as StoreSettings;
    }
    return DEFAULT_STORE_SETTINGS;
  } catch (error) {
    console.error("Error fetching store settings:", error);
    return DEFAULT_STORE_SETTINGS;
  }
};

export const getHomeSettings = async (): Promise<HomeSettings> => {
  try {
    const docRef = doc(db, "home_settings", "default");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...DEFAULT_HOME_SETTINGS, ...docSnap.data() } as HomeSettings;
    }
    return DEFAULT_HOME_SETTINGS;
  } catch (error) {
    console.error("Error fetching home settings:", error);
    return DEFAULT_HOME_SETTINGS;
  }
};

export const updateStoreSettings = async (settings: Partial<StoreSettings>) => {
  const docRef = doc(db, "store_settings", "default");
  await setDoc(docRef, settings, { merge: true });
};

export const updateHomeSettings = async (settings: Partial<HomeSettings>) => {
  const docRef = doc(db, "home_settings", "default");
  await setDoc(docRef, settings, { merge: true });
};
