import React from 'react';
import { useShop } from '../context/ShopContext';
import { ShieldCheck, ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setSelectedCategory, setActiveView, openTracking } = useShop();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0A192F] text-slate-400 text-xs border-t border-slate-800">
      {/* Back to top row */}
      <button
        onClick={scrollToTop}
        className="w-full py-3 bg-[#071324] text-slate-300 hover:text-white hover:bg-slate-900 transition-colors flex items-center justify-center gap-1.5 font-semibold text-xs border-b border-slate-800 cursor-pointer"
      >
        <ArrowUp className="w-3.5 h-3.5 text-orange-400" />
        <span>Back to Top</span>
      </button>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-500 text-white font-extrabold flex items-center justify-center text-sm shadow-md">
                N
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                SHOP<span className="text-orange-500">NEX</span>
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              A modern multi-category digital marketplace engineered with React, Express, Firebase Firestore, and Razorpay test payment integration.
            </p>
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px] pt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Razorpay Verified Sandbox Environment</span>
            </div>
          </div>

          {/* Departments Col */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Departments</h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  onClick={() => {
                    setSelectedCategory('Electronics');
                    setActiveView('store');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Consumer Electronics & Audio
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setSelectedCategory('Fashion');
                    setActiveView('store');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fashion & Technical Apparel
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setSelectedCategory('Home');
                    setActiveView('store');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home & Living Essentials
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setSelectedCategory('Beauty');
                    setActiveView('store');
                    scrollToTop();
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Beauty & Clean Skincare
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Service Col */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Customer Experience</h4>
            <ul className="space-y-1.5">
              <li>
                <button onClick={() => openTracking('NX-8492')} className="hover:text-white transition-colors cursor-pointer">
                  Track Existing Order
                </button>
              </li>
              <li>
                <span className="text-slate-400">Free 2-Day Shipping over $50</span>
              </li>
              <li>
                <span className="text-slate-400">30-Day Hassle-Free Returns</span>
              </li>
              <li>
                <span className="text-slate-400">Razorpay Test Gateway Cards & UPI</span>
              </li>
            </ul>
          </div>

          {/* Merchant Operations Col */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Management</h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  onClick={() => {
                    setActiveView('admin');
                    scrollToTop();
                  }}
                  className="text-orange-400 hover:text-orange-300 font-semibold cursor-pointer"
                >
                  Merchant Admin Dashboard
                </button>
              </li>
              <li>
                <span className="text-slate-400">Firebase Firestore Schema V2</span>
              </li>
              <li>
                <span className="text-slate-400">Gemini 3.8 Flash Concierge</span>
              </li>
              <li>
                <span className="text-slate-400">Role-Based Access Control</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 SHOPNEX Marketplace Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>·</span>
            <span>Terms of Service</span>
            <span>·</span>
            <span>Security Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
