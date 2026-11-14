import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Search, ShoppingBag, Heart, User, ShieldCheck, Truck, ChevronDown, LogIn, LogOut, Store } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    cartCount,
    wishlist,
    user,
    isAuthenticated,
    isAuthLoading,
    signIn,
    signOut,
    activeView,
    setActiveView,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    openCart,
    openProfile,
    openTracking
  } = useShop();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
    setActiveView('store');
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setActiveView('store');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A192F] text-white border-b border-slate-800 shadow-md">
      {/* Top Utility Bar */}
      <div className="hidden lg:flex items-center justify-between px-6 py-1.5 text-xs text-slate-300 border-b border-slate-800/60 bg-[#071324]">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5 text-slate-400">
            <Truck className="w-3.5 h-3.5 text-orange-400" />
            <span>Deliver to <strong>San Francisco 94107</strong></span>
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-orange-400 font-medium">Free 2-Day Express Shipping on orders over $50</span>
        </div>
        <div className="flex items-center gap-5">
          <button
            onClick={() => openTracking('NX-8492')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Track Order #NX-8492
          </button>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">Razorpay Verified Test Mode</span>
          <span className="text-slate-500">·</span>
          <button
            onClick={() => setActiveView(activeView === 'seller' ? 'store' : 'seller')}
            className="flex items-center gap-1 text-orange-400 hover:text-orange-300 font-medium cursor-pointer"
          >
            <Store className="w-3.5 h-3.5" />
            <span>{activeView === 'seller' ? 'Switch to Storefront' : 'Seller Portal'}</span>
          </button>
          <span className="text-slate-500">·</span>
          <button
            onClick={() => setActiveView(activeView === 'admin' ? 'store' : 'admin')}
            className="flex items-center gap-1 text-orange-400 hover:text-orange-300 font-medium cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{activeView === 'admin' ? 'Switch to Storefront' : 'Admin Portal'}</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Zone */}
        <div className="flex items-center gap-6 shrink-0">
          <button
            onClick={() => {
              setActiveView('store');
              setSelectedCategory('All');
              setSearchQuery('');
              setLocalSearch('');
            }}
            className="flex items-center gap-2 group text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-extrabold text-white text-xl shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
              N
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-white flex items-center">
                SHOP<span className="text-orange-500">NEX</span>
              </span>
              <span className="text-[10px] tracking-wider text-slate-400 font-medium -mt-1 uppercase">
                Marketplace
              </span>
            </div>
          </button>
        </div>

        {/* Central Search Zone */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl relative flex items-center">
          <div className="hidden sm:flex items-center shrink-0 bg-slate-800/90 text-slate-200 border-y border-l border-slate-700 rounded-l-lg px-2.5 py-2 text-xs font-medium focus-within:ring-2 focus-within:ring-orange-500">
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="All" className="bg-slate-900 text-white">All Departments</option>
              <option value="Electronics" className="bg-slate-900 text-white">Electronics</option>
              <option value="Fashion" className="bg-slate-900 text-white">Fashion & Apparel</option>
              <option value="Home" className="bg-slate-900 text-white">Home & Living</option>
              <option value="Beauty" className="bg-slate-900 text-white">Beauty & Wellness</option>
            </select>
          </div>

          <div className="relative flex-1">
            <input
              type="text"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Search 1,000+ premium electronics, fashion, home essentials..."
              className="w-full bg-slate-800 text-white placeholder-slate-400 px-4 py-2 text-sm border-y border-slate-700 sm:border-l-0 focus:outline-none focus:bg-slate-900 transition-colors"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setSearchQuery('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-r-lg font-medium flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-sm"
            aria-label="Search items"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Action Controls */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {/* Wishlist */}
          <button
            onClick={() => {
              setActiveView('store');
              openProfile();
            }}
            className="hidden sm:flex items-center gap-1.5 text-slate-300 hover:text-white text-xs font-medium p-1 transition-colors cursor-pointer relative"
            title="Wishlist"
          >
            <div className="relative">
              <Heart className="w-5 h-5 text-slate-300 hover:text-orange-400 transition-colors" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[10px] font-bold px-1 rounded-full min-w-[16px] text-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span className="hidden xl:inline">Wishlist</span>
          </button>

          {/* User Account / Auth Control */}
          {isAuthLoading ? (
            <div className="w-24 h-8 rounded-lg bg-slate-800 animate-pulse" />
          ) : !isAuthenticated || !user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => signIn()}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-orange-400" />
                <span>Sign In</span>
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 text-slate-200 hover:text-white text-xs font-medium p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-slate-600"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-orange-400 font-semibold border border-slate-600">
                    <User className="w-4 h-4" />
                  </div>
                )}
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 leading-none">
                    Hello, {user.displayName.split(' ')[0]}
                  </span>
                  <span className="font-semibold text-xs leading-tight flex items-center gap-0.5">
                    Account <ChevronDown className="w-3 h-3 text-slate-400" />
                  </span>
                </div>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-2 border-b border-slate-800 mb-2">
                    <p className="text-xs font-semibold text-white truncate">{user.displayName}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    <p className="mt-1 text-[10px] font-medium text-orange-400">
                      {user.role === 'admin' ? 'Verified Merchant Admin' : 'Verified Shopper'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 text-xs">
                    <button
                      onClick={() => {
                        openProfile();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Your Profile & Addresses
                    </button>
                    <button
                      onClick={() => {
                        openTracking('NX-8492');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Order History & Live Tracking
                    </button>
                    {user.role === 'admin' && (
                      <button
                        onClick={() => {
                          setActiveView('admin');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-orange-400 hover:bg-orange-950/40 font-medium transition-colors cursor-pointer"
                      >
                        Merchant Admin Dashboard
                      </button>
                    )}
                    <div className="my-1 border-t border-slate-800" />
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        signOut();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-950/40 font-medium transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Shopping Bag / Cart */}
          <button
            onClick={openCart}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all shadow-md shadow-orange-500/20 active:scale-95 cursor-pointer"
            aria-label="Open Shopping Bag"
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-slate-900 text-white text-[10px] font-black px-1 rounded-full min-w-[16px] text-center border border-orange-400">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline">Bag</span>
          </button>
        </div>
      </div>
    </header>
  );
};
