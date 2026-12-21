import burger from "@/assets/burger.jpg";
import pizza from "@/assets/pizza.jpg";
import chicken from "@/assets/chicken.jpg";
import hero from "@/assets/hero.jpg";

// Demo catalog used by the local preview when no API address is configured.
export interface Variation { id: string; name: string; price: number }
export interface AddOn { id: string; name: string; price: number }
export interface Category { id: string; name: string; tagline: string; image: string }
export interface Product {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  image: string;
  basePrice: number;
  sizes: Variation[];
  addOns: AddOn[];
  available: boolean;
  popular?: boolean;
  spicy?: boolean;
}
export interface Deal { id: string; title: string; subtitle: string; price: number; image: string; productId: string }

export const restaurant = {
  name: "BWB",
  fullName: "Bismillah Walli Burger",
  phone: "+92 303 0044911",
  email: "",
  address: "Town ship block 14b1 74 Bismillah Wali Burger Point",
  hours: "04:00 PM to 04:00 AM",
};

export const categories: Category[] = [
  { id: "pizza", name: "Pizza", tagline: "Stone-baked, loaded", image: pizza },
  { id: "burgers", name: "Burgers", tagline: "Flame-grilled stacks", image: burger },
  { id: "chicken", name: "Fried Chicken", tagline: "Crispy, juicy, spicy", image: chicken },
  { id: "combos", name: "Combos", tagline: "Meal + fries + drink", image: hero },
];

// Size prices are the full item price. With sizes, the cheapest size is shown as the "from" price;
// without sizes, basePrice is used.
const pizzaSizes = (b: number): Variation[] => [
  { id: "small", name: 'Small 7"', price: b },
  { id: "medium", name: 'Medium 10"', price: b + 500 },
  { id: "large", name: 'Large 13"', price: b + 1100 },
];
const pizzaAddOns: AddOn[] = [
  { id: "cheese", name: "Extra Cheese", price: 200 },
  { id: "crust", name: "Stuffed Crust", price: 300 },
  { id: "jalapeno", name: "Jalapeños", price: 100 },
];
const burgerSizes = (b: number): Variation[] => [
  { id: "single", name: "Single", price: b },
  { id: "double", name: "Double Patty", price: b + 350 },
];
const burgerAddOns: AddOn[] = [
  { id: "cheese", name: "Cheese Slice", price: 80 },
  { id: "fries", name: "Regular Fries", price: 250 },
  { id: "drink", name: "Soft Drink", price: 150 },
];
const pieces = (b: number): Variation[] => [
  { id: "3pc", name: "3 Pieces", price: b },
  { id: "6pc", name: "6 Pieces", price: b + 650 },
  { id: "9pc", name: "9 Pieces", price: b + 1250 },
];
const chickenAddOns: AddOn[] = [
  { id: "dip", name: "Garlic Mayo Dip", price: 80 },
  { id: "fries", name: "Regular Fries", price: 250 },
];

export const products: Product[] = [
  { id: "pepperoni-blaze", name: "Pepperoni Blaze", categoryId: "pizza", description: "Double pepperoni, mozzarella and our signature tomato sauce.", image: pizza, basePrice: 899, sizes: pizzaSizes(899), addOns: pizzaAddOns, available: true, popular: true },
  { id: "tikka-supreme", name: "Chicken Tikka Supreme", categoryId: "pizza", description: "Smoky tikka chunks, onions, green chillies and capsicum.", image: pizza, basePrice: 949, sizes: pizzaSizes(949), addOns: pizzaAddOns, available: true, spicy: true },
  { id: "fajita-feast", name: "Fajita Feast", categoryId: "pizza", description: "Fajita chicken, bell peppers, onions and olives.", image: pizza, basePrice: 949, sizes: pizzaSizes(949), addOns: pizzaAddOns, available: true },
  { id: "classic-smash", name: "Classic Smash", categoryId: "burgers", description: "Smashed beef patty, cheddar, lettuce and house sauce.", image: burger, basePrice: 650, sizes: burgerSizes(650), addOns: burgerAddOns, available: true, popular: true },
  { id: "simple-burger", name: "Simple Burger", categoryId: "burgers", description: "Beef patty, lettuce, tomato and house sauce. One size.", image: burger, basePrice: 450, sizes: [], addOns: burgerAddOns, available: true },
  { id: "zinger-fire", name: "Zinger Fire", categoryId: "burgers", description: "Crispy spicy chicken fillet with jalapeño mayo.", image: burger, basePrice: 590, sizes: burgerSizes(590), addOns: burgerAddOns, available: true, spicy: true },
  { id: "mighty-stack", name: "Mighty Stack", categoryId: "burgers", description: "Two beef patties, beef bacon, onion rings and BBQ sauce.", image: burger, basePrice: 990, sizes: burgerSizes(990), addOns: burgerAddOns, available: false },
  { id: "crispy-bucket", name: "Crispy Bucket", categoryId: "chicken", description: "Golden fried chicken, hand-breaded fresh every day.", image: chicken, basePrice: 790, sizes: pieces(790), addOns: chickenAddOns, available: true, popular: true },
  { id: "hot-wings", name: "Hot Wings", categoryId: "chicken", description: "Fiery glazed wings tossed in our blaze sauce.", image: chicken, basePrice: 690, sizes: pieces(690), addOns: chickenAddOns, available: true, spicy: true },
  { id: "blaze-combo", name: "Blaze Combo", categoryId: "combos", description: "Double cheeseburger, large fries and a chilled drink.", image: hero, basePrice: 1190, sizes: [{ id: "regular", name: "Regular", price: 1190 }, { id: "large", name: "Large", price: 1440 }], addOns: [{ id: "nuggets", name: "4 Nuggets", price: 300 }], available: true, popular: true },
];

export const deals: Deal[] = [
  { id: "d1", title: "Blaze Combo", subtitle: "Burger + fries + drink", price: 1190, image: hero, productId: "blaze-combo" },
  { id: "d2", title: "Large Pizza Night", subtitle: "Any large pizza from", price: 1999, image: pizza, productId: "pepperoni-blaze" },
  { id: "d3", title: "Bucket Party", subtitle: "9 crispy pieces", price: 2040, image: chicken, productId: "crispy-bucket" },
];

export interface HomeDeal { id: string; title: string; description: string; productId: string; sizeId: string; image: string; enabled: boolean }
export interface WebsiteSettings {
  banner: { title: string; description: string; image: string; buttonText: string; buttonLink: string; secondaryText: string; secondaryLink: string };
  deals: HomeDeal[];
  featuredProductIds: string[];
  delivery: DeliverySettings;
}
/** Admin-controlled delivery charges: always charge, always free, or free above an order amount. */
export type DeliveryMode = "fixed" | "free" | "threshold";
export interface DeliverySettings { mode: DeliveryMode; fee: number; freeOver: number }
export const defaultDelivery: DeliverySettings = { mode: "threshold", fee: 150, freeOver: 3000 };
export const defaultWebsiteSettings: WebsiteSettings = {
  banner: { title: "Hot off the flame.", description: "Smash burgers, stone-baked pizza and crispy chicken — made fresh and at your door fast.", image: hero, buttonText: "Order now", buttonLink: "/menu", secondaryText: "See deals", secondaryLink: "/menu?category=combos" },
  deals: deals.map((d) => ({ id: d.id, title: d.title, description: d.subtitle, productId: d.productId, sizeId: d.id === "d2" ? "large" : d.id === "d3" ? "9pc" : "regular", image: d.image, enabled: true })),
  featuredProductIds: products.filter((p) => p.popular).map((p) => p.id),
  delivery: { ...defaultDelivery },
};

export const paymentMethods = ["Cash", "Card", "JazzCash", "EasyPaisa", "Other"] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const getProduct = (id: string) => products.find((p) => p.id === id);

/** Price shown on cards: cheapest size when sizes exist, otherwise the base price. */
export const fromPrice = (p: Pick<Product, "basePrice" | "sizes">) => p.sizes.length ? Math.min(...p.sizes.map((s) => s.price)) : p.basePrice;
/** Price of one item for the chosen size (base price when the product has no sizes). */
export const sizePrice = (p: Pick<Product, "basePrice" | "sizes">, sizeId: string) => {
  if (!p.sizes.length) return p.basePrice;
  const selected = p.sizes.find((size) => size.id === sizeId) ?? p.sizes[0];
  return selected?.price ?? p.basePrice;
};
