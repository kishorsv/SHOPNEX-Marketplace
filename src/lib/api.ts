import { Product, Order, ProductReview, AdminMetrics, ProductCategory } from '../types';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from './seedData';

export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort?: 'price-asc' | 'price-desc' | 'rating' | 'discount';
  inStock?: boolean;
}

export async function fetchProducts(filters?: ProductFilters): Promise<Product[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.category && filters.category !== 'All') params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.rating !== undefined) params.append('rating', filters.rating.toString());
    if (filters?.sort) params.append('sort', filters.sort);
    if (filters?.inStock) params.append('inStock', 'true');

    const res = await fetch(`/api/products?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const json = await res.json();
    return json.data;
  } catch (err) {
    console.warn('Using client seed fallback for products:', err);
    let items = [...INITIAL_PRODUCTS];
    if (filters?.category && filters.category !== 'All') {
      items = items.filter(p => p.category.toLowerCase() === filters.category?.toLowerCase());
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(p => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    return items;
  }
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`/api/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    const json = await res.json();
    return json.data;
  } catch {
    return INITIAL_PRODUCTS.find(p => p.id === id) || null;
  }
}

export async function createProduct(product: Partial<Product>): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product)
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Failed to create product');
  return json.data;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Failed to update product');
  return json.data;
}

export async function createOrder(orderPayload: any): Promise<Order> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload)
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Order placement failed');
  return json.data;
}

export async function fetchOrders(userId?: string): Promise<Order[]> {
  try {
    const url = userId ? `/api/orders?userId=${encodeURIComponent(userId)}` : '/api/orders';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch orders');
    const json = await res.json();
    return json.data;
  } catch {
    return [];
  }
}

export async function fetchOrderById(id: string): Promise<Order | null> {
  try {
    const res = await fetch(`/api/orders/${id}`);
    if (!res.ok) throw new Error('Order not found');
    const json = await res.json();
    return json.data;
  } catch {
    return null;
  }
}

export async function updateOrderStatus(id: string, status: string, note?: string): Promise<Order> {
  const res = await fetch(`/api/orders/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note })
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Status update failed');
  return json.data;
}

export async function createRazorpayOrder(amount: number, currency = 'USD') {
  const res = await fetch('/api/payment/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, currency })
  });
  const json = await res.json();
  if (!json.success) throw new Error('Could not create payment order');
  return json.data;
}

export async function verifyRazorpayPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  const res = await fetch('/api/payment/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!json.success) throw new Error('Payment verification rejected');
  return json;
}

export async function fetchReviews(productId: string): Promise<ProductReview[]> {
  try {
    const res = await fetch(`/api/reviews/${productId}`);
    if (!res.ok) throw new Error('Failed to fetch reviews');
    const json = await res.json();
    return json.data;
  } catch {
    return INITIAL_REVIEWS.filter(r => r.productId === productId);
  }
}

export async function submitReview(reviewPayload: Partial<ProductReview>): Promise<ProductReview> {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(reviewPayload)
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'Could not submit review');
  return json.data;
}

export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  const res = await fetch('/api/admin/metrics');
  const json = await res.json();
  return json.data;
}

export async function sendAiChatMessage(prompt: string, history: any[] = []) {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, conversationHistory: history })
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message || 'AI service unavailable');
  return json;
}
