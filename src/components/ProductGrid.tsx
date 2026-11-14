import React, { useState, useEffect, useMemo } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { RecentlyViewedShelf } from './RecentlyViewedShelf';
import { fetchProducts } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { SlidersHorizontal, RotateCcw, Search, Star, Check } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const { selectedCategory, setSelectedCategory, searchQuery, setSearchQuery, getProductRating } = useShop();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'discount'>('recommended');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    let isSubscribed = true;
    setLoading(true);

    const apiSort = sortBy === 'recommended' || sortBy === 'rating' ? undefined : sortBy;

    fetchProducts({
      category: selectedCategory,
      search: searchQuery,
      maxPrice,
      sort: apiSort,
      inStock: inStockOnly
    })
      .then(data => {
        if (isSubscribed) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error(err);
        if (isSubscribed) setLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [selectedCategory, searchQuery, maxPrice, inStockOnly, sortBy]);

  const displayedProducts = useMemo(() => {
    let list = products;
    if (minRating > 0) {
      list = list.filter(p => getProductRating(p).rating >= minRating);
    }
    if (sortBy === 'rating') {
      list = [...list].sort((a, b) => getProductRating(b).rating - getProductRating(a).rating);
    }
    return list;
  }, [products, minRating, sortBy, getProductRating]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setMaxPrice(2000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('recommended');
  };

  const departments = ['All', 'Electronics', 'Fashion', 'Home', 'Beauty'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Search & Active Category Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Marketplace Catalog</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-900 font-semibold">{selectedCategory}</span>
            {searchQuery && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-orange-600 font-medium">Search: "{searchQuery}"</span>
              </>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 mt-1">
            {selectedCategory === 'All' ? 'All Marketplace Products' : `${selectedCategory} Collection`}
          </h2>
        </div>

        {/* Sorting & Filter Trigger Bar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-orange-500" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium hidden sm:inline">Sort by:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="recommended">Featured & Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="discount">Biggest Savings (%)</option>
            </select>
          </div>

          <span className="text-xs font-semibold text-slate-500 tabular-nums bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200">
            {displayedProducts.length} {displayedProducts.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>
      </div>

      {/* Main Layout: Sidebar Filters + Products Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <aside className={`lg:block ${isMobileFilterOpen ? 'block' : 'hidden'} space-y-6 bg-white p-5 rounded-xl border border-slate-200 h-fit`}>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-orange-500" />
              <span>Filters</span>
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Department Selection */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
              Department
            </h4>
            <div className="space-y-1">
              {departments.map(dept => (
                <button
                  key={dept}
                  onClick={() => setSelectedCategory(dept)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    selectedCategory === dept
                      ? 'bg-orange-50 text-orange-700 font-bold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{dept === 'All' ? 'All Departments' : dept}</span>
                  {selectedCategory === dept && <Check className="w-3.5 h-3.5 text-orange-600" />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Max Price
              </h4>
              <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                ${maxPrice}
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="2000"
              step="50"
              value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="w-full accent-orange-500 cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
              <span>$50</span>
              <span>$1,000</span>
              <span>$2,000</span>
            </div>
          </div>

          {/* Customer Rating Filter */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
              Customer Rating
            </h4>
            <div className="space-y-1">
              {[4, 3, 0].map(stars => (
                <button
                  key={stars}
                  onClick={() => setMinRating(stars)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer ${
                    minRating === stars
                      ? 'bg-orange-50 text-orange-700 font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {stars > 0 ? (
                    <div className="flex items-center gap-1">
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                          />
                        ))}
                      </div>
                      <span className="text-slate-700">& Up</span>
                    </div>
                  ) : (
                    <span>All Ratings</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* In-Stock Toggle */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-slate-900">In Stock Only</h4>
              <p className="text-[11px] text-slate-400">Exclude backorders</p>
            </div>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={e => setInStockOnly(e.target.checked)}
              className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 cursor-pointer"
            />
          </div>
        </aside>

        {/* Product Cards Grid Area */}
        <main className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 h-80 animate-pulse flex flex-col justify-between">
                  <div className="aspect-4/3 bg-slate-200 rounded-lg mb-4" />
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : displayedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No matching products found</h3>
              <p className="text-sm text-slate-500 max-w-md mt-1">
                We couldn't find any products matching your current filters. Try resetting your search or expanding the price range.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-6 bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Recently Viewed Products Horizontal Shelf */}
      <RecentlyViewedShelf />
    </div>
  );
};
