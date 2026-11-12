import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const { setSelectedCategory, openProductDetail } = useShop();

  return (
    <div className="relative bg-slate-900 border-b border-slate-800 overflow-hidden">
      {/* Background Hero Image with measured scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src="/src/assets/images/hero_marketplace_summer_sale_1794497788955.jpg"
          alt="SHOPNEX Marketplace Premium Collection"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-40 scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 lg:py-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Autumn Flagship Showcase</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight sm:leading-none balance">
            Discover Exceptional Craftsmanship & High-Performance Living.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            Browse our multi-category flagship marketplace. Engineered audio acoustics, technical apparel, minimalist stoneware, and restorative clean skincare.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => setSelectedCategory('Electronics')}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-lg text-sm transition-all shadow-lg shadow-orange-500/25 flex items-center gap-2 cursor-pointer hover:translate-y-[-1px]"
            >
              <span>Explore Electronics</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => openProductDetail('prod-001')}
              className="bg-slate-800/80 hover:bg-slate-700/80 text-white font-semibold px-6 py-3 rounded-lg text-sm border border-slate-700 transition-colors cursor-pointer"
            >
              View Best Seller: Aura Pro ANC
            </button>
          </div>

          {/* Trust Value Props Strip */}
          <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 text-orange-400">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Free Express Delivery</h4>
                <p className="text-[11px] text-slate-400">On all orders over $50</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 text-orange-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Razorpay Test Protection</h4>
                <p className="text-[11px] text-slate-400">Zero-risk simulated checkout</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 text-orange-400">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">30-Day Guaranteed Returns</h4>
                <p className="text-[11px] text-slate-400">Instant customer replacement</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
