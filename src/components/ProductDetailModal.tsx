import React, { useState, useEffect } from 'react';
import { Product, ProductReview } from '../types';
import { fetchProductById, fetchReviews, submitReview } from '../lib/api';
import { useShop } from '../context/ShopContext';
import { X, Star, ShoppingBag, Zap, ShieldCheck, Truck, RefreshCw, CheckCircle2, Heart } from 'lucide-react';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductId,
    isProductDetailOpen,
    closeProductDetail,
    addToCart,
    buyNow,
    isInWishlist,
    toggleWishlist,
    addToast
  } = useShop();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const [loading, setLoading] = useState(false);

  // New Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (selectedProductId && isProductDetailOpen) {
      setLoading(true);
      fetchProductById(selectedProductId)
        .then(data => {
          setProduct(data);
          if (data) {
            setSelectedImage(data.imageUrl);
            if (data.colors?.length) setSelectedColor(data.colors[0]);
            if (data.sizes?.length) setSelectedSize(data.sizes[0]);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));

      fetchReviews(selectedProductId).then(setReviews);
    }
  }, [selectedProductId, isProductDetailOpen]);

  if (!isProductDetailOpen || !product) return null;

  const isFavorited = isInWishlist(product.id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const created = await submitReview({
        productId: product.id,
        rating: newRating,
        title: newTitle || 'Verified Experience',
        comment: newComment,
        userName: 'You (Verified Buyer)'
      });

      setReviews(prev => [created, ...prev]);
      setNewTitle('');
      setNewComment('');
      addToast('Review Submitted', 'Thank you for sharing your feedback with the SHOPNEX community!');
    } catch {
      addToast('Submission Error', 'Failed to submit review', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-400">SKU: {product.id}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleWishlist(product.id)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-slate-200 transition-colors cursor-pointer"
              title="Save to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              onClick={closeProductDetail}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-8">
          {/* Top Half: Contiguous Purchase Module */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Gallery Column */}
            <div className="space-y-4">
              <div className="aspect-4/3 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center relative">
                <img
                  src={selectedImage || product.imageUrl}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                {product.discountPercent > 0 && (
                  <span className="absolute top-4 left-4 bg-orange-600 text-white text-xs font-black px-2.5 py-1 rounded shadow-md">
                    SAVE {product.discountPercent}%
                  </span>
                )}
              </div>

              {/* Thumbnails Row */}
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {[product.imageUrl, ...(product.galleryImages || [])].map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImage === img ? 'border-orange-500 scale-105 shadow-sm' : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Shipping Trust Micro-Strip */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 grid grid-cols-3 gap-2 text-center">
                <div className="flex flex-col items-center">
                  <Truck className="w-4 h-4 text-orange-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-800">Free 2-Day</span>
                  <span className="text-[10px] text-slate-500">Over $50</span>
                </div>
                <div className="flex flex-col items-center">
                  <ShieldCheck className="w-4 h-4 text-orange-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-800">Razorpay Test</span>
                  <span className="text-[10px] text-slate-500">Safe Checkout</span>
                </div>
                <div className="flex flex-col items-center">
                  <RefreshCw className="w-4 h-4 text-orange-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-800">30-Day</span>
                  <span className="text-[10px] text-slate-500">Free Returns</span>
                </div>
              </div>
            </div>

            {/* Purchase Details Column */}
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 leading-tight">
                  {product.title}
                </h1>

                {/* Rating & Reviews Bar */}
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({product.reviewCount} verified ratings)
                  </span>
                </div>
              </div>

              {/* Pricing Box */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-slate-900 tabular-nums">
                    ${product.price}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-base text-slate-400 line-through tabular-nums">
                      ${product.originalPrice}
                    </span>
                  )}
                  {product.discountPercent > 0 && (
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Save ${(product.originalPrice - product.price).toFixed(0)} ({product.discountPercent}%)
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Taxes calculated at checkout. Ships via tracked express courier.
                </p>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <label className="text-xs font-bold text-slate-900 block mb-2">
                    Color: <span className="font-normal text-slate-600">{selectedColor}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                          selectedColor === color
                            ? 'border-orange-500 bg-orange-50 text-orange-900 font-bold ring-1 ring-orange-500'
                            : 'border-slate-300 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <label className="text-xs font-bold text-slate-900 block mb-2">
                    Size: <span className="font-normal text-slate-600">{selectedSize}</span>
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                          selectedSize === size
                            ? 'border-orange-500 bg-orange-50 text-orange-900 font-bold ring-1 ring-orange-500'
                            : 'border-slate-300 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status & Quantity Stepper */}
              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">Quantity</span>
                  <span className="text-[11px] text-emerald-600 font-medium">
                    {product.inStock ? `${product.inventoryCount} units available` : 'Out of stock'}
                  </span>
                </div>

                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-bold text-slate-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.inventoryCount, quantity + 1))}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 font-bold transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* CTA Action Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  onClick={() => addToCart(product, quantity, { color: selectedColor, size: selectedSize })}
                  disabled={!product.inStock}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-extrabold py-3.5 px-6 rounded-xl text-sm transition-all shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Shopping Bag</span>
                </button>

                <button
                  onClick={() => buyNow(product, quantity, { color: selectedColor, size: selectedSize })}
                  disabled={!product.inStock}
                  className="w-full bg-[#0A192F] hover:bg-slate-800 disabled:bg-slate-300 text-white font-extrabold py-3.5 px-6 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <Zap className="w-4 h-4 text-orange-400 fill-orange-400" />
                  <span>1-Click Buy Now with Razorpay</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Half: Tabs for Specifications & Verified Reviews */}
          <div className="pt-8 border-t border-slate-200">
            <div className="flex items-center gap-4 border-b border-slate-200 mb-6">
              <button
                onClick={() => setActiveTab('specs')}
                className={`pb-3 text-sm font-bold transition-colors cursor-pointer border-b-2 ${
                  activeTab === 'specs'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Specifications & Details
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-3 text-sm font-bold transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'reviews'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>Customer Reviews</span>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                  {reviews.length}
                </span>
              </button>
            </div>

            {/* Tab 1: Specs */}
            {activeTab === 'specs' && (
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 mb-4">Technical Details</h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                  {product.specs?.map((spec, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-slate-200/70">
                      <dt className="font-medium text-slate-500">{spec.name}</dt>
                      <dd className="font-semibold text-slate-900 text-right">{spec.value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between py-2 border-b border-slate-200/70">
                    <dt className="font-medium text-slate-500">Brand</dt>
                    <dd className="font-semibold text-slate-900 text-right">{product.brand}</dd>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-200/70">
                    <dt className="font-medium text-slate-500">Department</dt>
                    <dd className="font-semibold text-slate-900 text-right">{product.category}</dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Tab 2: Reviews */}
            {activeTab === 'reviews' && (
              <div className="space-y-8">
                {/* Submit New Review Form */}
                <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900 mb-3">Write a Customer Review</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Your Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewRating(star)}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        placeholder="Headline of your review (e.g., Exceptional acoustics and comfort)"
                        className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div>
                      <textarea
                        rows={3}
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        placeholder="What did you like or dislike about this product?"
                        required
                        className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-400 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Post Verified Review'}
                    </button>
                  </div>
                </form>

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.map(rev => (
                    <div key={rev.id} className="p-4 bg-white rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                          {rev.verifiedPurchase && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Verified Purchase</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 mb-1.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>

                      <h5 className="text-xs font-bold text-slate-900">{rev.title}</h5>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
