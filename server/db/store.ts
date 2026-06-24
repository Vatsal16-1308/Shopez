import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".data");

// Ensure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  numReviews: number;
  brand: string;
  category: string;
  image: string;
  countInStock: number;
  spec_brand: string;
  spec_category: string;
  spec_material: string;
  spec_weight: string;
  spec_dimensions: string;
  spec_warranty: string;
  spec_features: string;
  availability: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  profilePic?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  orderItems: OrderItem[];
  shippingAddress: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Wishlist {
  userId: string;
  productIds: string[];
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
}

// Initial Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Smartphones", slug: "smartphones", description: "Latest cutting-edge smartphones from top brands" },
  { id: "cat-2", name: "Laptops", slug: "laptops", description: "High performance laptops for work, creativity, and gaming" },
  { id: "cat-3", name: "Audio", slug: "audio", description: "Immersive sound with premium headphones and earbuds" },
];

const DEFAULT_PRODUCTS: Product[] = [
  // Smartphones
  {
    id: "prod-1",
    name: "iPhone 15 Pro Max",
    description: "The ultimate iPhone featuring a strong and lightweight titanium design, professional grade camera system, and the powerful A17 Pro chip.",
    price: 1199,
    originalPrice: 1299,
    rating: 4.8,
    numReviews: 128,
    brand: "Apple",
    category: "Smartphones",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80",
    countInStock: 15,
    spec_brand: "Apple",
    spec_category: "Flagship Smartphone",
    spec_material: "Aerospace-grade Titanium, Ceramic Shield front",
    spec_weight: "221g",
    spec_dimensions: "159.9 x 76.7 x 8.25 mm",
    spec_warranty: "1 Year Apple Limited Warranty",
    spec_features: "Action button, Dynamic Island, Pro Motion display, 5x Optical Telephoto Camera",
    availability: "In Stock",
  },
  {
    id: "prod-2",
    name: "Galaxy S24 Ultra",
    description: "The peak of Android innovation. Features built-in S Pen, groundbreaking Galaxy AI translation and photo editing tools, and an epic 200MP camera.",
    price: 1299,
    originalPrice: 1399,
    rating: 4.7,
    numReviews: 95,
    brand: "Samsung",
    category: "Smartphones",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80",
    countInStock: 8,
    spec_brand: "Samsung",
    spec_category: "Flagship Smartphone",
    spec_material: "Titanium frame, Gorilla Glass Armor",
    spec_weight: "232g",
    spec_dimensions: "162.3 x 79.0 x 8.6 mm",
    spec_warranty: "1 Year Samsung Warranty",
    spec_features: "Embedded S Pen, Live Translation, Circle to Search, 100x Space Zoom",
    availability: "In Stock",
  },
  {
    id: "prod-3",
    name: "Pixel 8 Pro",
    description: "The all-Google phone engineered by Google. Powered by Google Tensor G3 and custom Google AI. Features best-in-class computational photography.",
    price: 999,
    originalPrice: 1099,
    rating: 4.5,
    numReviews: 64,
    brand: "Google",
    category: "Smartphones",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80",
    countInStock: 12,
    spec_brand: "Google",
    spec_category: "Flagship Smartphone",
    spec_material: "Polished Aluminum frame, Matte Glass back",
    spec_weight: "213g",
    spec_dimensions: "162.6 x 76.5 x 8.8 mm",
    spec_warranty: "1 Year Google Warranty",
    spec_features: "Magic Eraser, Best Take, Audio Magic Eraser, Built-in Temperature Sensor",
    availability: "In Stock",
  },
  // Laptops
  {
    id: "prod-4",
    name: "MacBook Pro 16\" M3 Max",
    description: "A powerhouse laptop designed for professionals. Built on a 3-nanometer technology chip, with insane battery life and a stunning Liquid Retina XDR display.",
    price: 3499,
    originalPrice: 3599,
    rating: 4.9,
    numReviews: 42,
    brand: "Apple",
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
    countInStock: 5,
    spec_brand: "Apple",
    spec_category: "Professional Laptop",
    spec_material: "100% Recycled Aluminum Unibody",
    spec_weight: "2.16 kg",
    spec_dimensions: "1.68 x 35.57 x 24.81 cm",
    spec_warranty: "1 Year Apple Limited Warranty",
    spec_features: "Liquid Retina XDR Display, Up to 22h Battery, Studio-quality mic array",
    availability: "In Stock",
  },
  {
    id: "prod-5",
    name: "Dell XPS 15",
    description: "The perfect balance of power and portability. Features a breathtaking 3.5K OLED touch display and high-performance Intel processors with NVIDIA graphics.",
    price: 1999,
    originalPrice: 2199,
    rating: 4.4,
    numReviews: 78,
    brand: "Dell",
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
    countInStock: 7,
    spec_brand: "Dell",
    spec_category: "Premium Creator Laptop",
    spec_material: "CNC Machined Aluminum, Carbon Fiber palm rest",
    spec_weight: "1.92 kg",
    spec_dimensions: "1.80 x 34.47 x 23.01 cm",
    spec_warranty: "1 Year Dell Premium Support",
    spec_features: "InfinityEdge OLED touch display, Quad speakers with Waves MaxxAudio Pro",
    availability: "In Stock",
  },
  {
    id: "prod-6",
    name: "ASUS ROG Zephyrus G14",
    description: "A compact gaming beast. Features a high refresh rate OLED display, powerful AMD Ryzen processor, and advanced cooling in a sleek, ultraportable chassis.",
    price: 1599,
    originalPrice: 1799,
    rating: 4.6,
    numReviews: 53,
    brand: "ASUS",
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&q=80",
    countInStock: 4,
    spec_brand: "ASUS",
    spec_category: "Gaming Laptop",
    spec_material: "Magnesium-Aluminum alloy chassis",
    spec_weight: "1.50 kg",
    spec_dimensions: "1.59 x 31.10 x 22.00 cm",
    spec_warranty: "1 Year ASUS Global Warranty",
    spec_features: "ROG Nebula OLED Display, G-Sync, Liquid Metal thermal compound",
    availability: "Limited Stock",
  },
  // Audio
  {
    id: "prod-7",
    name: "Sony WH-1000XM5",
    description: "Industry-leading active noise canceling wireless headphones. Features exceptional sound quality, crystal-clear hands-free calling, and long-lasting comfort.",
    price: 398,
    originalPrice: 399,
    rating: 4.7,
    numReviews: 312,
    brand: "Sony",
    category: "Audio",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
    countInStock: 25,
    spec_brand: "Sony",
    spec_category: "Over-Ear Headphones",
    spec_material: "Soft fit leather, plastic structure",
    spec_weight: "250g",
    spec_dimensions: "22.5 x 16.0 x 7.5 cm",
    spec_warranty: "1 Year Sony Limited Warranty",
    spec_features: "Auto NC Optimizer, 30-hour battery, Speak-to-Chat, multipoint connection",
    availability: "In Stock",
  },
  {
    id: "prod-8",
    name: "Bose QuietComfort Ultra",
    description: "Bose flagship headphones featuring immersive audio, world-class active noise canceling, and personalized sound profiling through CustomTune.",
    price: 429,
    originalPrice: 429,
    rating: 4.6,
    numReviews: 184,
    brand: "Bose",
    category: "Audio",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80",
    countInStock: 18,
    spec_brand: "Bose",
    spec_category: "Over-Ear Headphones",
    spec_material: "Aluminum, Leatherette, Plastic",
    spec_weight: "252g",
    spec_dimensions: "19.5 x 14.0 x 8.0 cm",
    spec_warranty: "1 Year Bose Warranty",
    spec_features: "Bose Immersive Audio, Quiet/Aware/Immersion modes, CustomTune calibration",
    availability: "In Stock",
  }
];

// File Helper functions
function getFilePath(collection: string): string {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readData<T>(collection: string, defaultData: T[] = []): T[] {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    writeData(collection, defaultData);
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error reading database file: ${collection}`, error);
    return defaultData;
  }
}

function writeData<T>(collection: string, data: T[]): void {
  const filePath = getFilePath(collection);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// Database Engine API
export const db = {
  // Collections getters & setters
  getUsers(): User[] {
    return readData<User>("users", []);
  },
  saveUsers(users: User[]): void {
    writeData<User>("users", users);
  },

  getProducts(): Product[] {
    return readData<Product>("products", DEFAULT_PRODUCTS);
  },
  saveProducts(products: Product[]): void {
    writeData<Product>("products", products);
  },

  getCategories(): Category[] {
    return readData<Category>("categories", DEFAULT_CATEGORIES);
  },
  saveCategories(categories: Category[]): void {
    writeData<Category>("categories", categories);
  },

  getOrders(): Order[] {
    return readData<Order>("orders", []);
  },
  saveOrders(orders: Order[]): void {
    writeData<Order>("orders", orders);
  },

  getReviews(): Review[] {
    return readData<Review>("reviews", []);
  },
  saveReviews(reviews: Review[]): void {
    writeData<Review>("reviews", reviews);
  },

  getWishlists(): Wishlist[] {
    return readData<Wishlist>("wishlists", []);
  },
  saveWishlists(wishlists: Wishlist[]): void {
    writeData<Wishlist>("wishlists", wishlists);
  },

  getCarts(): Cart[] {
    return readData<Cart>("carts", []);
  },
  saveCarts(carts: Cart[]): void {
    writeData<Cart>("carts", carts);
  }
};
