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
  reviews?: Review[];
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
  role: "user" | "admin";
  profilePic?: string;
  token?: string;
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

export interface CartItem {
  product: Product;
  qty: number;
}

export interface ShippingAddress {
  address: string;
  city: string;
  postalCode: string;
  country: string;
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
  shippingAddress: ShippingAddress;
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

export interface DashboardStats {
  stats: {
    totalUsers: number;
    totalProducts: number;
    totalOrders: number;
    totalSales: number;
  };
  salesByCategory: { name: string; value: number }[];
  salesHistory: { date: string; sales: number }[];
  orderStatuses: { name: string; count: number }[];
  topSelling: { name: string; qty: number; revenue: number }[];
  recentUsers: { id: string; name: string; email: string; role: string; createdAt: string }[];
}
