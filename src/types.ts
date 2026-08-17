export default interface Producttype {
  id: string;
  productName: string;
  productCode: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  stockQty: number;
  sizes: string[];
  colors: string[];
  images: string[];
  status: "active" | "inactive";
  isNewArrival: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  _id: string;
}
export interface ShippingAddress {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
}

export type OrderStatus =
  | "pending"
  | "Processing"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  _id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  amountType: string;
  orderStatus: OrderStatus;
  paymentStatus: string;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  name: string;
  date: string;
  items: string;
  price: number;
  status: "confirmed" | "processing" | "in transit" | "delivered" | "cancelled";
  color: string;
  amountType: string;
}

export interface Offer {
  _id: string;
  smallTitle: string;
  heading: string;
  buttonText: string;
  buttonLink: string;
  bannerImage?: string | null;
  backgroundColor: string;
  buttonColor: string;
  textColor: string;
  isActive: boolean;
  sortOrder?: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
}
