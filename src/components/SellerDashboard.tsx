import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Product, Order, SellerProfile } from '../types';
import { fetchProducts, createProduct, updateProduct, fetchOrders, updateOrderStatus } from '../lib/api';
import { collection, doc, getDoc, setDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Package,
  TrendingUp,
  DollarSign,
  Plus,
  RefreshCw,
  Store,
  ShieldCheck,
  Edit2,
  LogIn,
  LogOut,
  Truck
} from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const { user, isAuthenticated, isAuthLoading, signIn, signOut, setActiveView, addToast } = useShop();

  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [loadingSeller, setLoadingSeller] = useState(true);
  const [storeNameInput, setStoreNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'new-product'>('overview');

  // New Product Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Electronics' | 'Fashion' | 'Home' | 'Beauty'>('Electronics');
  const [price, setPrice] = useState(99);
  const [originalPrice, setOriginalPrice] = useState(129);
  const [stock, setStock] = useState(25);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/src/assets/images/product_smart_headphones_1794497790791.jpg');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);

  useEffect(() => {
    if (!user) {
      setLoadingSeller(false);
      setSellerProfile(null);
      return;
    }

    const loadSellerData = async () => {
      setLoadingSeller(true);
      try {
        const sellerDocRef = doc(db, 'sellers', user.id);
        const snap = await getDoc(sellerDocRef);
        if (snap.exists()) {
          const data = snap.data() as SellerProfile;
          setSellerProfile(data);
        } else {
          setSellerProfile(null);
        }

        const allProds = await fetchProducts();
        // Filter products created by this seller or show all if none tagged
        const myProds = allProds.filter((p: any) => p.sellerId === user.id || !p.sellerId);
        setProducts(myProds);

        const allOrders = await fetchOrders();
        setOrders(allOrders);
      } catch (err) {
        console.error('Failed to load seller portal:', err);
      } finally {
        setLoadingSeller(false);
      }
    };

    loadSellerData();
  }, [user]);

  const handleRegisterSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !storeNameInput.trim()) return;

    setIsRegistering(true);
    const sellerId = user.id;
    const payload: SellerProfile = {
      id: sellerId,
      userId: user.id,
      storeName: storeNameInput.trim(),
      contactEmail: user.email,
      phone: phoneInput.trim() || '+1 (555) 019-2831',
      status: 'verified',
      commissionRate: 10.0,
      createdAt: new Date().toISOString(),
    };

    try {
      const docRef = doc(db, 'sellers', sellerId);
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
      setSellerProfile(payload);
      addToast('Seller Account Verified', `Welcome to SHOPNEX Merchant Hub, ${payload.storeName}!`);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `sellers/${sellerId}`);
      addToast('Registration Error', 'Could not register seller profile.', 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !sellerProfile) return;

    setIsSubmitting(true);
    try {
      const created = await createProduct({
        title,
        brand: sellerProfile.storeName,
        category,
        price: Number(price),
        originalPrice: Number(originalPrice),
        discountPercent: Math.round(((originalPrice - price) / originalPrice) * 100),
        inventoryCount: Number(stock),
        inStock: Number(stock) > 0,
        description: description || 'High quality marketplace item.',
        imageUrl,
        galleryImages: [imageUrl],
      });
      setProducts(prev => [created, ...prev]);
      addToast('Product Published', `"${created.title}" is now live in the catalog.`);
      setActiveTab('products');
      setTitle('');
      setDescription('');
    } catch {
      addToast('Error', 'Failed to publish product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading || loadingSeller) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
          <RefreshCw className="w-6 h-6 text-orange-500 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600">Loading Seller Portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-200">
            <Store className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-black text-slate-900">Sign In Required</h2>
            <p className="text-xs text-slate-600">
              Sign in with your Google merchant account to access the SHOPNEX Multi-Vendor Seller Portal.
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              onClick={() => signIn()}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
            <button
              onClick={() => setActiveView('store')}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!sellerProfile) {
    return (
      <div className="min-h-screen bg-slate-100 py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-xl">
              S
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">Become a SHOPNEX Vendor</h2>
              <p className="text-xs text-slate-500">Register your store to list products and manage orders.</p>
            </div>
          </div>

          <form onSubmit={handleRegisterSeller} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Store / Brand Name</label>
              <input
                type="text"
                value={storeNameInput}
                onChange={e => setStoreNameInput(e.target.value)}
                placeholder="e.g. Apex Electronics & Gear"
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Contact Email</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full bg-slate-100 border border-slate-300 rounded-lg p-2.5 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Business Phone</label>
              <input
                type="text"
                value={phoneInput}
                onChange={e => setPhoneInput(e.target.value)}
                placeholder="+1 (555) 392-1093"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={isRegistering || !storeNameInput.trim()}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-extrabold py-3 rounded-xl transition-colors cursor-pointer text-xs"
            >
              {isRegistering ? 'Registering Store...' : 'Complete Vendor Registration'}
            </button>
          </form>

          <button
            onClick={() => setActiveView('store')}
            className="w-full text-center text-xs text-slate-500 hover:text-slate-900 font-semibold cursor-pointer"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16">
      {/* Top Header */}
      <div className="bg-[#0A192F] text-white border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-orange-400 font-semibold mb-1">
              <span>SHOPNEX Multi-Vendor Portal</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">{sellerProfile.storeName}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">Seller Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('store')}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>

      {/* Subnav */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'overview' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Store Performance</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'products' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Product Catalog ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Fulfillment Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('new-product')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'new-product' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>List New Product</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Store Gross Sales</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    ${totalRevenue.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-bold block mt-1">Verified Razorpay Payouts</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Active Catalog Items</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    {products.length}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">Live in marketplace</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Vendor Commission Rate</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    {sellerProfile.commissionRate}%
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">Standard tier</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Store Product Catalog</h3>
                <p className="text-xs text-slate-500">Manage pricing and inventory counts.</p>
              </div>
              <button
                onClick={() => setActiveTab('new-product')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Department</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Stock</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {products.map(prod => (
                    <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          <img src={prod.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <div className="truncate max-w-xs">
                          <h4 className="font-bold text-slate-900 truncate">{prod.title}</h4>
                          <span className="text-[11px] text-slate-400 font-mono">SKU: {prod.id}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">{prod.category}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 tabular-nums">${prod.price}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 tabular-nums">{prod.inventoryCount} units</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => setActiveTab('new-product')}
                          className="text-orange-600 hover:text-orange-700 font-bold text-xs cursor-pointer"
                        >
                          Edit Item
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Customer Purchase Orders</h3>
              <p className="text-xs text-slate-500">Fulfilled by {sellerProfile.storeName}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Order Code</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold">#{order.id}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold block">{order.customerName}</span>
                        <span className="text-[11px] text-slate-500">{order.customerEmail}</span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-orange-600 tabular-nums">${order.total.toFixed(2)}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800">
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* NEW PRODUCT TAB */}
        {activeTab === 'new-product' && (
          <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-base font-black text-slate-900 mb-1">List New Product as {sellerProfile.storeName}</h3>
            <p className="text-xs text-slate-500 mb-6">Publish items directly to the SHOPNEX marketplace.</p>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Product Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Apex Mechanical Keyboard"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Department</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Beauty">Beauty</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Initial Stock</label>
                  <input
                    type="number"
                    min="1"
                    value={stock}
                    onChange={e => setStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Selling Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={e => setPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">MSRP / Original ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={originalPrice}
                    onChange={e => setOriginalPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Image URL / Asset Path</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Craftsmanship, materials, specs..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-extrabold py-3 rounded-xl transition-colors cursor-pointer text-xs"
              >
                {isSubmitting ? 'Publishing...' : 'Publish Item to Marketplace'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
