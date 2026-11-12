import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, UserProfile } from '../types';

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface ShopContextType {
  cart: CartItem[];
  wishlist: string[];
  user: UserProfile | null;
  isAdminMode: boolean;
  searchQuery: string;
  selectedCategory: string;
  selectedProductId: string | null;
  trackingOrderId: string | null;
  activeView: 'store' | 'admin';
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  isTrackingOpen: boolean;
  isProfileOpen: boolean;
  isProductDetailOpen: boolean;
  toasts: ToastMessage[];

  // Actions
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (cat: string) => void;
  setIsAdminMode: (admin: boolean) => void;
  setActiveView: (view: 'store' | 'admin') => void;
  openProductDetail: (productId: string) => void;
  closeProductDetail: () => void;
  openCart: () => void;
  closeCart: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  openTracking: (orderId?: string) => void;
  closeTracking: () => void;
  openProfile: () => void;
  closeProfile: () => void;

  addToCart: (product: Product, quantity?: number, options?: { color?: string; size?: string }) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  buyNow: (product: Product, quantity?: number, options?: { color?: string; size?: string }) => void;

  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  addToast: (title: string, message?: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;

  // Computations
  cartSubtotal: number;
  cartShipping: number;
  cartTax: number;
  cartTotal: number;
  cartCount: number;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const DEMO_USER: UserProfile = {
  id: 'usr-demo-1',
  email: 'kishukishorsv123@gmail.com',
  displayName: 'Kishu Sharma',
  role: 'admin',
  phone: '+1 (555) 349-2810',
  defaultAddress: {
    fullName: 'Kishu Sharma',
    phone: '+1 (555) 349-2810',
    street: '742 Evergreen Terrace, Suite 400',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94107',
    country: 'United States'
  }
};

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('shopnex_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('shopnex_wishlist');
      return saved ? JSON.parse(saved) : ['prod-001', 'prod-003'];
    } catch {
      return ['prod-001', 'prod-003'];
    }
  });

  const [user, setUser] = useState<UserProfile | null>(DEMO_USER);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'store' | 'admin'>('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal / Drawer states
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem('shopnex_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('shopnex_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [wishlist]);

  const addToast = (title: string, message?: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev.slice(-3), { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addToCart = (product: Product, quantity = 1, options?: { color?: string; size?: string }) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        if (options?.color) updated[existingIndex].selectedColor = options.color;
        if (options?.size) updated[existingIndex].selectedSize = options.size;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedColor: options?.color, selectedSize: options?.size }];
      }
    });
    addToast(`Added to Bag`, `${product.title} (x${quantity}) added to your shopping bag.`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    addToast('Item Removed', 'The item was removed from your bag.', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const buyNow = (product: Product, quantity = 1, options?: { color?: string; size?: string }) => {
    addToCart(product, quantity, options);
    setIsProductDetailOpen(false);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const toggleWishlist = (productId: string) => {
    if (wishlist.includes(productId)) {
      setWishlist(prev => prev.filter(id => id !== productId));
      addToast('Removed from Saved', 'Item removed from your wishlist.', 'info');
    } else {
      setWishlist(prev => [...prev, productId]);
      addToast('Saved to Wishlist', 'Item added to your saved wishlist.', 'success');
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setIsProductDetailOpen(true);
  };

  const closeProductDetail = () => {
    setIsProductDetailOpen(false);
    setSelectedProductId(null);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const openCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };
  const closeCheckout = () => setIsCheckoutOpen(false);

  const openTracking = (orderId?: string) => {
    if (orderId) setTrackingOrderId(orderId);
    else if (!trackingOrderId) setTrackingOrderId('NX-8492');
    setIsTrackingOpen(true);
  };
  const closeTracking = () => setIsTrackingOpen(false);

  const openProfile = () => setIsProfileOpen(true);
  const closeProfile = () => setIsProfileOpen(false);

  // Computations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartShipping = cartSubtotal >= 50 || cartSubtotal === 0 ? 0 : 9.99;
  const cartTax = Math.round(cartSubtotal * 0.08 * 100) / 100;
  const cartTotal = Math.round((cartSubtotal + cartShipping + cartTax) * 100) / 100;

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        user,
        isAdminMode,
        searchQuery,
        selectedCategory,
        selectedProductId,
        trackingOrderId,
        activeView,
        isCartOpen,
        isCheckoutOpen,
        isTrackingOpen,
        isProfileOpen,
        isProductDetailOpen,
        toasts,

        setSearchQuery,
        setSelectedCategory,
        setIsAdminMode,
        setActiveView,
        openProductDetail,
        closeProductDetail,
        openCart,
        closeCart,
        openCheckout,
        closeCheckout,
        openTracking,
        closeTracking,
        openProfile,
        closeProfile,

        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        buyNow,

        toggleWishlist,
        isInWishlist,

        addToast,
        removeToast,

        cartSubtotal,
        cartShipping,
        cartTax,
        cartTotal,
        cartCount
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
