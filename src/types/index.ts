export type ProductCategory = 'Electronics' | 'Fashion' | 'Home' | 'Beauty';

export interface ProductSpec {
  name: string;
  value: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhotoUrl?: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface RatingDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export interface ProductRatingAggregate {
  productId: string;
  averageRating: number;
  reviewCount: number;
  distribution: RatingDistribution;
}

export interface Product {
  id: string;
  title: string;
  brand: string;
  description: string;
  category: ProductCategory;
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  inventoryCount: number;
  imageUrl: string;
  galleryImages: string[];
  specs: ProductSpec[];
  tags: string[];
  featured?: boolean;
  trending?: boolean;
  badge?: string;
  colors?: string[];
  sizes?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export type OrderStatus = 'Ordered' | 'Processing' | 'Shipped' | 'Out_For_Delivery' | 'Delivered' | 'Cancelled';

export interface TrackingStep {
  status: OrderStatus;
  label: string;
  date?: string;
  description: string;
  completed: boolean;
  current: boolean;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  selectedColor?: string;
  selectedSize?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  shippingMethod: 'Standard' | 'Express' | 'Priority';
  subtotal: number;
  tax: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  paymentId: string;
  paymentMethod: 'card' | 'upi' | 'netbanking';
  orderStatus: OrderStatus;
  trackingHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
  createdAt: string;
  estimatedDelivery: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'buyer' | 'admin';
  photoURL?: string;
  emailVerified?: boolean;
  phone?: string;
  defaultAddress?: ShippingAddress;
}

export interface AdminMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  lowStockItemsCount: number;
  recentOrders: Order[];
  salesByDepartment: { category: ProductCategory; sales: number; units: number }[];
}

export interface AiChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  recommendedProducts?: Product[];
  suggestedActions?: { label: string; action: string }[];
}

export interface SellerProfile {
  id: string;
  userId: string;
  storeName: string;
  contactEmail: string;
  phone: string;
  status: 'pending' | 'verified' | 'suspended';
  commissionRate: number; // e.g. 10.0 (%)
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // e.g. 15 for 15% or 20 for $20
  minOrderAmount?: number;
  expiresAt?: string;
  active: boolean;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  userId: string;
  customerName: string;
  reason: string;
  status: 'Requested' | 'Approved' | 'Refunded' | 'Rejected';
  createdAt: string;
}

