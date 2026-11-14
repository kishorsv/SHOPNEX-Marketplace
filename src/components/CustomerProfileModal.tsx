import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { Order, Product } from '../types';
import { fetchOrders, fetchProducts } from '../lib/api';
import { X, User, MapPin, Package, Heart, ShieldCheck, ArrowRight, Truck, LogIn, LogOut } from 'lucide-react';

export const CustomerProfileModal: React.FC = () => {
  const {
    user,
    isAuthenticated,
    signIn,
    signOut,
    isProfileOpen,
    closeProfile,
    openTracking,
    wishlist,
    addToCart,
    toggleWishlist,
    openProductDetail
  } = useShop();

  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'wishlist'>('orders');

  useEffect(() => {
    if (isProfileOpen) {
      fetchOrders(user?.id).then(setOrders);
      fetchProducts().then(prods => {
        setWishlistProducts(prods.filter(p => wishlist.includes(p.id)));
      });
    }
  }, [isProfileOpen, user, wishlist]);

  if (!isProfileOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-300"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-900 text-orange-400 font-bold flex items-center justify-center border border-slate-800">
                <User className="w-5 h-5" />
              </div>
            )}
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {isAuthenticated && user ? user.displayName : 'Guest Account'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {isAuthenticated && user ? (
                  <>
                    <span>{user.email}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{user.role === 'admin' ? 'Verified Merchant Admin' : 'Verified Google Member'}</span>
                    </span>
                  </>
                ) : (
                  <span>Sign in with Google to manage orders, reviews, and saved addresses</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => signOut()}
                className="text-xs font-semibold text-slate-600 hover:text-rose-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-200/70 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => signIn()}
                className="text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
            <button
              onClick={closeProfile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 flex items-center gap-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'orders' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Order History ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'wishlist' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>My Wishlist ({wishlistProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`py-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'addresses' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Saved Address Book</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  You haven't placed any orders yet.
                </div>
              ) : (
                orders.map(order => (
                  <div key={order.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-slate-900">#{order.id}</span>
                          <span className="text-[11px] text-slate-500">
                            Placed on {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {order.items.length} item{order.items.length > 1 ? 's' : ''} · Total: <strong className="text-orange-600 tabular-nums">${order.total.toFixed(2)}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                        <button
                          onClick={() => {
                            closeProfile();
                            openTracking(order.id);
                          }}
                          className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Track Package</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs">
                          <div className="w-10 h-10 rounded-md bg-slate-200 overflow-hidden shrink-0">
                            <img src={item.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 truncate">
                            <h4 className="font-semibold text-slate-900 truncate">{item.title}</h4>
                            <span className="text-slate-500 text-[11px]">Qty: {item.quantity} · ${item.price} each</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="space-y-3">
              {wishlistProducts.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 space-y-1">
                  <p>Your wishlist is empty.</p>
                  <p className="text-[11px] text-slate-400">Click the heart icon on any product to save it to your Firestore wishlist.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map(prod => (
                    <div key={prod.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex gap-3 items-center">
                      <div
                        onClick={() => {
                          closeProfile();
                          openProductDetail(prod.id);
                        }}
                        className="w-16 h-16 rounded-lg bg-slate-200 overflow-hidden shrink-0 cursor-pointer"
                      >
                        <img src={prod.imageUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          onClick={() => {
                            closeProfile();
                            openProductDetail(prod.id);
                          }}
                          className="text-xs font-bold text-slate-900 truncate cursor-pointer hover:text-orange-600"
                        >
                          {prod.title}
                        </h4>
                        <div className="text-xs font-extrabold text-slate-900 tabular-nums mt-0.5">
                          ${prod.price}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <button
                            onClick={() => addToCart(prod, 1)}
                            className="text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                          >
                            <span>Move to Bag</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => toggleWishlist(prod.id)}
                            className="text-[11px] font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              {!isAuthenticated || !user ? (
                <div className="py-10 text-center space-y-3 bg-slate-50 rounded-xl border border-slate-200 p-6">
                  <p className="text-xs text-slate-600">Sign in with Google to view or save shipping addresses.</p>
                  <button
                    onClick={() => signIn()}
                    className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign in with Google</span>
                  </button>
                </div>
              ) : user.defaultAddress ? (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      <span>Default Shipping Address</span>
                    </span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                      Primary
                    </span>
                  </div>
                  <p className="font-bold text-slate-800 text-sm">{user.defaultAddress.fullName}</p>
                  <p className="text-slate-600">{user.defaultAddress.street}</p>
                  <p className="text-slate-600">
                    {user.defaultAddress.city}, {user.defaultAddress.state} {user.defaultAddress.postalCode}
                  </p>
                  <p className="text-slate-600">{user.defaultAddress.country}</p>
                  <p className="text-slate-500 mt-2">Phone: {user.defaultAddress.phone}</p>
                </div>
              ) : (
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 mb-1">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    <span>No Saved Address Yet</span>
                  </div>
                  <p className="text-slate-600">
                    Your shipping details entered during express checkout will appear here for faster future orders.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
