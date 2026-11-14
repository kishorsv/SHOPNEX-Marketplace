import React from 'react';
import { useShop } from '../context/ShopContext';
import { Clock, Star, ArrowRight } from 'lucide-react';

export const RecentlyViewedShelf: React.FC = () => {
  const { recentlyViewed, openProductDetail, addToCart } = useShop();

  if (!recentlyViewed || recentlyViewed.length === 0) {
    return null;
  }

  return (
    <div className="mt-16 pt-10 border-t border-slate-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-black text-slate-900 tracking-tight">Recently Viewed Products</h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">Saved in local storage</span>
      </div>

      <div className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-thin">
        {recentlyViewed.map(product => (
          <div
            key={product.id}
            onClick={() => openProductDetail(product.id)}
            className="w-60 shrink-0 bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="relative aspect-4/3 bg-slate-100 overflow-hidden flex items-center justify-center">
              <img
                src={product.imageUrl}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {product.discountPercent > 0 && (
                <span className="absolute top-2 left-2 bg-orange-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded shadow-sm tabular-nums">
                  {product.discountPercent}% OFF
                </span>
              )}
            </div>

            <div className="p-3.5 flex flex-col justify-between flex-1">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
                  {product.brand}
                </span>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">
                  {product.title}
                </h4>
                <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-600">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span className="font-bold tabular-nums">{product.rating.toFixed(1)}</span>
                  <span className="text-slate-400">({product.reviewCount})</span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-black text-slate-900 tabular-nums">
                  ${product.price}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product, 1);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
