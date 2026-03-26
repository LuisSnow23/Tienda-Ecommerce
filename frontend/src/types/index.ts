export interface User {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  avatar_url?: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url?: string;
  image_public_id?: string;
  category_id?: number;
  category_name?: string;
  category_slug?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  product_id: number;
  name: string;
  image_url?: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  total: number;
  shipping_address: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  user_name?: string;
  user_email?: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  pages: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}
