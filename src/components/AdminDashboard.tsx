import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Product, Order, AdminMetrics, ProductCategory, OrderStatus } from '../types';
import { fetchAdminMetrics, fetchProducts, updateProduct, createProduct, updateOrderStatus } from '../lib/api';
import {
  DollarSign,
  ShoppingBag,
  Users,
  AlertTriangle,
  Plus,
  RefreshCw,
  Edit2,
  CheckCircle,
  Truck,
  ArrowUpRight,
  TrendingUp,
  Package,
  ShieldAlert,
  LogIn,
  LogOut
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { setActiveView, addToast, user, isAuthLoading, signIn, signOut } = useShop();

  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'orders' | 'new-product'>('overview');
  const [loading, setLoading] = useState(true);

  // New Product Form State
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('SHOPNEX Select');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Electronics');
  const [newPrice, setNewPrice] = useState(99);
  const [newOriginalPrice, setNewOriginalPrice] = useState(129);
  const [newStock, setNewStock] = useState(25);
  const [newDesc, setNewDesc] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('/src/assets/images/product_smart_headphones_1794497790791.jpg');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Inline Edit Stock State
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<number>(0);

  const isAdmin = Boolean(user && user.role === 'admin');

  const loadData = () => {
    setLoading(true);
    Promise.all([fetchAdminMetrics(), fetchProducts()])
      .then(([m, p]) => {
        setMetrics(m);
        setProducts(p);
        setOrders(m.recentOrders || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
          <RefreshCw className="w-6 h-6 text-orange-500 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600">Verifying merchant credentials...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-200">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-black text-slate-900">
              {user ? 'Merchant Admin Access Required' : 'Admin Sign-In Required'}
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {user
                ? `Signed in as ${user.email}. This management portal is restricted to verified SHOPNEX merchant administrators.`
                : 'Sign in with an authorized SHOPNEX merchant Google account to manage inventory, orders, and analytics.'}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            {!user ? (
              <button
                onClick={() => signIn()}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign in with Google</span>
              </button>
            ) : (
              <button
                onClick={async () => {
                  await signOut();
                  await signIn();
                }}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Switch Google Account</span>
              </button>
            )}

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

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      const created = await createProduct({
        title: newTitle,
        brand: newBrand,
        category: newCategory,
        price: Number(newPrice),
        originalPrice: Number(newOriginalPrice),
        discountPercent: Math.round(((newOriginalPrice - newPrice) / newOriginalPrice) * 100),
        inventoryCount: Number(newStock),
        inStock: Number(newStock) > 0,
        description: newDesc || 'High quality product available at SHOPNEX marketplace.',
        imageUrl: newImageUrl,
        galleryImages: [newImageUrl]
      });

      setProducts(prev => [created, ...prev]);
      addToast('Product Added', `"${created.title}" successfully added to the catalog.`);
      setActiveTab('inventory');
      setNewTitle('');
      setNewDesc('');
    } catch {
      addToast('Error', 'Failed to create product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStock = async (productId: string) => {
    try {
      const updated = await updateProduct(productId, {
        inventoryCount: tempStockValue,
        inStock: tempStockValue > 0
      });
      setProducts(prev => prev.map(p => (p.id === productId ? updated : p)));
      setEditingStockId(null);
      addToast('Inventory Updated', `Stock for ${updated.title} set to ${tempStockValue} units.`);
    } catch {
      addToast('Error', 'Could not update stock', 'error');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, status, `Admin updated status to ${status.replace(/_/g, ' ')}`);
      setOrders(prev => prev.map(o => (o.id === orderId ? updated : o)));
      addToast('Order Status Updated', `Order #${orderId} is now ${status.replace(/_/g, ' ')}`);
    } catch {
      addToast('Error', 'Could not update order status', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16">
      {/* Admin Top Header */}
      <div className="bg-[#0A192F] text-white border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-orange-400 font-semibold mb-1">
              <span>SHOPNEX Management Center</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">Authenticated Admin: {user?.email}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">Merchant & Operations Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              className="bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Metrics</span>
            </button>

            <button
              onClick={() => setActiveView('store')}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </div>

      {/* Admin Subnav */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'overview' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Sales & Analytics Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'inventory' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Product & Stock Management ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Order Fulfillment ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('new-product')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'new-product' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Gross Sales Revenue</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    ${metrics ? metrics.totalRevenue.toFixed(2) : '3,280.00'}
                  </span>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-bold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>+18.4% vs last week</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Total Orders</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    {metrics ? metrics.totalOrders : '12'}
                  </span>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-bold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>100% Razorpay verified</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Active Customers</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums">
                    {metrics ? metrics.totalCustomers : '84'}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">Across 14 countries</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Low Inventory Alerts</span>
                  <span className="text-2xl font-black text-amber-600 tabular-nums">
                    {metrics ? metrics.lowStockItemsCount : '3'}
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-1">Stock &lt; 15 units</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Department Breakdown Bar */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Revenue Performance by Department</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {metrics?.salesByDepartment?.map(dept => (
                  <div key={dept.category} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-xs text-slate-500 font-semibold block">{dept.category}</span>
                    <span className="text-xl font-extrabold text-slate-900 tabular-nums">${dept.sales}</span>
                    <span className="text-[11px] text-slate-500 block mt-1">{dept.units} units sold</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INVENTORY & STOCK MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Warehouse Inventory Table</h3>
                <p className="text-xs text-slate-500">Edit live stock numbers and availability.</p>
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
                    <th className="px-5 py-3.5">Stock Level</th>
                    <th className="px-5 py-3.5">Status</th>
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

                      <td className="px-5 py-3.5">
                        {editingStockId === prod.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={tempStockValue}
                              onChange={e => setTempStockValue(Number(e.target.value))}
                              className="w-20 bg-white border border-slate-300 rounded p-1 text-xs font-bold tabular-nums"
                            />
                            <button
                              onClick={() => handleUpdateStock(prod.id)}
                              className="text-xs bg-emerald-600 text-white px-2 py-1 rounded font-bold cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingStockId(null)}
                              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 font-bold tabular-nums">
                            <span className={prod.inventoryCount < 15 ? 'text-amber-600' : 'text-slate-900'}>
                              {prod.inventoryCount} units
                            </span>
                            <button
                              onClick={() => {
                                setEditingStockId(prod.id);
                                setTempStockValue(prod.inventoryCount);
                              }}
                              className="text-slate-400 hover:text-orange-600 cursor-pointer p-0.5"
                              title="Edit Stock"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            prod.inventoryCount > 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {prod.inventoryCount > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => {
                            setEditingStockId(prod.id);
                            setTempStockValue(prod.inventoryCount);
                          }}
                          className="text-orange-600 hover:text-orange-700 font-bold text-xs cursor-pointer"
                        >
                          Manage Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDER FULFILLMENT */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Customer Purchase Orders</h3>
              <p className="text-xs text-slate-500">Inspect payments and advance shipping fulfillment status.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5">Order Code</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Razorpay Ref</th>
                    <th className="px-5 py-3.5">Fulfillment Status</th>
                    <th className="px-5 py-3.5 text-right">Advance Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-900">#{order.id}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-900 block">{order.customerName}</span>
                        <span className="text-[11px] text-slate-500 truncate block">{order.customerEmail}</span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-orange-600 tabular-nums">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-slate-500">
                        {order.paymentId}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-1">
                        {order.orderStatus === 'Ordered' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'Processing')}
                            className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                          >
                            Mark Processing
                          </button>
                        )}
                        {order.orderStatus === 'Processing' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'Shipped')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {order.orderStatus === 'Shipped' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'Out_For_Delivery')}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                          >
                            Out for Delivery
                          </button>
                        )}
                        {order.orderStatus === 'Out_For_Delivery' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'Delivered')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        )}
                        {order.orderStatus === 'Delivered' && (
                          <span className="text-emerald-600 font-bold text-[11px]">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ADD NEW PRODUCT FORM */}
        {activeTab === 'new-product' && (
          <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-base font-black text-slate-900 mb-1">List New Marketplace Item</h3>
            <p className="text-xs text-slate-500 mb-6">Create a verified product with images, pricing, and stock.</p>

            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Product Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Apex Titanium Wireless Mechanical Keyboard"
                  required
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={newBrand}
                    onChange={e => setNewBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Department</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Beauty">Beauty</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Selling Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={newPrice}
                    onChange={e => setNewPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">MSRP / Original ($)</label>
                  <input
                    type="number"
                    min="1"
                    value={newOriginalPrice}
                    onChange={e => setNewOriginalPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Initial Stock Count</label>
                  <input
                    type="number"
                    min="1"
                    value={newStock}
                    onChange={e => setNewStock(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Image URL / Asset Path</label>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={e => setNewImageUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Detailed Description</label>
                <textarea
                  rows={4}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Describe craftsmanship, materials, technical specifications, and key features..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-extrabold py-3 rounded-xl transition-colors cursor-pointer text-xs"
              >
                {isSubmitting ? 'Creating Product...' : 'Publish to SHOPNEX Marketplace'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
