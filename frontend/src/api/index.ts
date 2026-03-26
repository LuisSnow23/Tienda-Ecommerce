import axios from "axios";
import type { AuthResponse, ProductsResponse, Product, Order, Category } from "../types";

const api = axios.create({ baseURL: "/api" });

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser = (data: { name: string; email: string; password: string }) =>
  api.post<AuthResponse>("/auth/register", data);

export const loginUser = (data: { email: string; password: string }) =>
  api.post<AuthResponse>("/auth/login", data);

export const getMe = () => api.get<import("../types").User>("/auth/me");

// Products
export const getProducts = (params?: Record<string, string | number>) =>
  api.get<ProductsResponse>("/products", { params });

export const getProductById = (id: number) => api.get<Product>(`/products/${id}`);

export const createProduct = (data: FormData) =>
  api.post<Product>("/products", data, { headers: { "Content-Type": "multipart/form-data" } });

export const updateProduct = (id: number, data: FormData) =>
  api.put<Product>(`/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } });

export const deleteProduct = (id: number) => api.delete(`/products/${id}`);

// Categories
export const getCategories = () => api.get<Category[]>("/categories");

// Orders
export const createOrder = (data: { items: { product_id: number; quantity: number }[]; shipping_address: string }) =>
  api.post<{ order: Order }>("/orders", data);

export const getMyOrders = () => api.get<Order[]>("/orders/my");

export const getAllOrders = () => api.get<Order[]>("/orders");

export const updateOrderStatus = (id: number, status: string) =>
  api.patch<Order>(`/orders/${id}/status`, { status });

export default api;
