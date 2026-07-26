export interface Store {
  id: number;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  sku: string;
  category: string;
}

export interface Inventory {
  id: number;
  storeId: number;
  productId: number;
  storeName: string;
  productName: string;
  quantity: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface OrderRequestDTO {
  customerId: number;
  storeId: number;
  items: OrderItemRequest[];
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  customerId: number;
  customerName: string;
  storeId: number;
  storeName: string;
  totalAmount: number;
  status: string;
  orderDate: string;
  items: OrderItemResponse[];
}

export interface AuthResponse {
  token: string;
  username: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  password: string;
  role: string;
}

export interface AddStockRequest {
  productId: number;
  quantity: number;
}

export interface ErrorResponse {
  timestamp: string;
  message: string;
  status: number;
}
