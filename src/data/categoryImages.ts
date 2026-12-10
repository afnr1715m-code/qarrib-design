import foodSavory from "../assets/photos/food-savory.jpg";
import dessert1 from "../assets/photos/dessert-1.jpg";
import coffee1 from "../assets/photos/coffee-1.jpg";
import fashion1 from "../assets/photos/fashion-1.jpg";
import perfume2 from "../assets/photos/perfume-2.jpg";
import beauty1 from "../assets/photos/beauty-1.jpg";
import candles1 from "../assets/photos/candles-1.jpg";
import handmade2 from "../assets/photos/handmade-2.jpg";
import art1 from "../assets/photos/art-1.jpg";
import gifts1 from "../assets/photos/gifts-1.jpg";
import flowers2 from "../assets/photos/flowers-2.jpg";
import business1 from "../assets/photos/business-1.jpg";

/** Local bundled fallback images, keyed by category id — used until real
 * category images are uploaded to the category-images storage bucket and
 * categories.image_url is populated in the database. */
export const CATEGORY_IMAGE_BY_ID: Record<string, string> = {
  "food-drinks": foodSavory,
  "fashion-beauty": fashion1,
  "home-decor": candles1,
  "gifts-occasions": gifts1,
  "home-food": foodSavory,
  sweets: dessert1,
  coffee: coffee1,
  fashion: fashion1,
  perfume: perfume2,
  beauty: beauty1,
  candles: candles1,
  handmade: handmade2,
  art: art1,
  gifts: gifts1,
  flowers: flowers2,
  other: business1,
};
