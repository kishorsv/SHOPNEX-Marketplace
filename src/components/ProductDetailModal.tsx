import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, ProductReview, ProductRatingAggregate } from '../types';
import { fetchProductById } from '../lib/api';
import { computeReviewAggregate } from '../lib/seedData';
import {
  subscribeToProductReviews,
  createFirestoreReview,
  updateFirestoreReview,
  deleteFirestoreReview,
} from '../lib/reviews';
import { useShop } from '../context/ShopContext';
import {
  X,
  Star,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  RefreshCw,
  CheckCircle2,
  Heart,
  LogIn,
  Pencil,
  Trash2,
  MessageSquare,
} from 'lucide-react';

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

type ReviewSortOption = 'newest' | 'highest' | 'lowest';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductId,
    isProductDetailOpen,
    closeProductDetail,
    addToCart,
    buyNow,
    isInWishlist,
    toggleWishlist,
    addToast,
    user,
    isAuthenticated,
    signIn,
    updateProductAggregate,
    addToRecentlyViewed,
  } = useShop();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [aggregate, setAggregate] = useState<ProductRatingAggregate | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const [loading, setLoading] = useState(false);

  // Review Filter & Sort State
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [reviewSort, setReviewSort] = useState<ReviewSortOption>('newest');

  // New Review Form State
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Inline Edit & Delete Confirmation State
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editTitle, setEditTitle] = useState('');
  const [editComment, setEditComment] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const reviewsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedProductId || !isProductDetailOpen) {
      return;
    }

    setLoading(true);
    setQuantity(1);
    setStarFilter(null);
    setEditingReviewId(null);
    setConfirmDeleteId(null);

    fetchProductById(selectedProductId)
      .then(data => {
        setProduct(data);
        if (data) {
          setSelectedImage(data.imageUrl);
          setSelectedColor(data.colors?.[0] || '');
          setSelectedSize(data.sizes?.[0] || '');
          addToRecentlyViewed(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const unsubscribe = subscribeToProductReviews(selectedProductId, (mergedReviews, computedAgg) => {
      setReviews(mergedReviews);
      setAggregate(computedAgg);
      updateProductAggregate(selectedProductId, computedAgg);
    });

    return () => {
      unsubscribe();
    };
  }, [selectedProductId, isProductDetailOpen]);

  const displayAggregate = useMemo(() => {
    if (aggregate) return aggregate;
    if (!product) return null;
    return computeReviewAggregate(product.id, reviews);
  }, [aggregate, product, reviews]);

  const filteredAndSortedReviews = useMemo(() => {
    let list = [...reviews];
    if (starFilter !== null) {
      list = list.filter(r => Math.round(r.rating) === starFilter);
    }
    if (reviewSort === 'highest') {
      list.sort((a, b) => b.rating - a.rating || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (reviewSort === 'lowest') {
      list.sort((a, b) => a.rating - b.rating || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [reviews, starFilter, reviewSort]);

  if (!isProductDetailOpen || !product) return null;

  const isFavorited = isInWishlist(product.id);
  const avgRating = displayAggregate?.averageRating ?? product.rating;
  const totalReviewsCount = displayAggregate?.reviewCount ?? product.reviewCount;
  const distribution = displayAggregate?.distribution ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  const handleJumpToReviews = () => {
    setActiveTab('reviews');
    requestAnimationFrame(() => {
      reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !user) {
      addToast('Sign In Required', 'Please sign in with Google to submit a review.', 'info');
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const { review: created, aggregate: nextAgg } = await createFirestoreReview({
        productId: product.id,
        rating: newRating,
        title: newTitle,
        comment: newComment,
        user,
        currentReviews: reviews,
      });

      setReviews(prev => [created, ...prev.filter(r => r.id !== created.id)]);
      setAggregate(nextAgg);
      updateProductAggregate(product.id, nextAgg);
      setNewRating(5);
      setNewTitle('');
      setNewComment('');
      setStarFilter(null);
      addToast('Review Published', 'Your rating and comment are now live on SHOPNEX.');
    } catch (err: any) {
      addToast('Submission Error', err?.message || 'Failed to publish your review.', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const startEditReview = (rev: ProductReview) => {
    setEditingReviewId(rev.id);
    setEditRating(rev.rating);
    setEditTitle(rev.title || '');
    setEditComment(rev.comment);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (reviewId: string) => {
    if (!editComment.trim()) return;
    setIsSavingEdit(true);
    try {
      const nextAgg = await updateFirestoreReview({
        reviewId,
        productId: product.id,
        rating: editRating,
        title: editTitle,
        comment: editComment,
        currentReviews: reviews,
      });
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId
            ? {
                ...r,
                rating: editRating,
                title: editTitle.trim(),
                comment: editComment.trim(),
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
      setAggregate(nextAgg);
      updateProductAggregate(product.id, nextAgg);
      setEditingReviewId(null);
      addToast('Review Updated', 'Your changes have been saved.');
    } catch (err: any) {
      addToast('Update Error', err?.message || 'Could not update your review.', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setIsDeletingId(reviewId);
    try {
      const nextAgg = await deleteFirestoreReview({
        reviewId,
        productId: product.id,
        currentReviews: reviews,
      });
      setReviews(prev => prev.filter(r => r.id !== reviewId));
      setAggregate(nextAgg);
      updateProductAggregate(product.id, nextAgg);
      setConfirmDeleteId(null);
      addToast('Review Deleted', 'Your review has been removed.', 'info');
    } catch (err: any) {
      addToast('Delete Error', err?.message || 'Could not delete review.', 'error');
    } finally {
      setIsDeletingId(null);
    }
  };

  const activeStarPreview = hoverRating ?? newRating;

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
          {loading && !product ? (
            <div className="py-16 text-center text-xs text-slate-500">Loading product specifications...</div>
          ) : (
            <>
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
                      <span className="absolute top-4 left-4 bg-orange-600 text-white text-xs font-black px-2.5 py-1 rounded shadow-md tabular-nums">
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
                          selectedImage === img
                            ? 'border-orange-500 scale-105 shadow-sm'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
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

                    {/* Live Rating & Reviews Bar */}
                    <button
                      type="button"
                      onClick={handleJumpToReviews}
                      className="mt-2.5 flex items-center gap-2.5 group cursor-pointer text-left"
                    >
                      <div className="flex items-center text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {avgRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-500 group-hover:text-orange-600 transition-colors tabular-nums underline-offset-2 group-hover:underline">
                        ({totalReviewsCount} {totalReviewsCount === 1 ? 'verified review' : 'verified reviews'})
                      </span>
                    </button>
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
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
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
                      <div className="flex items-center gap-2 flex-wrap">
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
                      <span className="text-[11px] text-emerald-600 font-medium tabular-nums">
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
              <div ref={reviewsSectionRef} className="pt-8 border-t border-slate-200">
                <div className="flex items-center gap-6 border-b border-slate-200 mb-6">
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
                    className={`pb-3 text-sm font-bold transition-colors cursor-pointer border-b-2 flex items-center gap-2 ${
                      activeTab === 'reviews'
                        ? 'border-orange-500 text-orange-600'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <span>Customer Reviews</span>
                    <span className="text-xs text-slate-500 font-semibold tabular-nums">
                      ({totalReviewsCount})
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

                {/* Tab 2: Reviews & Rating Aggregates */}
                {activeTab === 'reviews' && (
                  <div className="space-y-8">
                    {/* Aggregate Rating & Distribution Breakdown Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-50 rounded-xl p-6 border border-slate-200">
                      <div className="md:col-span-4 flex flex-col justify-center items-start md:border-r md:border-slate-200 md:pr-6">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Overall Rating
                        </span>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-4xl font-black text-slate-900 tabular-nums">
                            {avgRating.toFixed(1)}
                          </span>
                          <span className="text-sm font-semibold text-slate-400 tabular-nums">/ 5.0</span>
                        </div>
                        <div className="mt-2 flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-4 h-4 ${
                                idx < Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-2 text-xs text-slate-600 tabular-nums">
                          Based on <strong className="text-slate-900">{totalReviewsCount}</strong> verified{' '}
                          {totalReviewsCount === 1 ? 'review' : 'reviews'}
                        </p>
                      </div>

                      <div className="md:col-span-8 space-y-2">
                        {([5, 4, 3, 2, 1] as const).map(star => {
                          const count = distribution[star] || 0;
                          const pct = totalReviewsCount > 0 ? Math.round((count / totalReviewsCount) * 100) : 0;
                          const isSelected = starFilter === star;

                          return (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setStarFilter(isSelected ? null : star)}
                              className={`w-full flex items-center gap-3 px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                                isSelected ? 'bg-orange-50 ring-1 ring-orange-400' : 'hover:bg-slate-100'
                              }`}
                              title={`Filter by ${star}-star reviews`}
                            >
                              <span className="w-12 text-left font-bold text-slate-700 tabular-nums shrink-0 flex items-center gap-1">
                                <span>{star}</span>
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              </span>

                              <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-orange-500 rounded-full transition-all duration-300"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>

                              <span className="w-10 text-right font-semibold text-slate-700 tabular-nums shrink-0">
                                {pct}%
                              </span>
                              <span className="w-8 text-right text-slate-400 tabular-nums shrink-0">
                                ({count})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Write a Review (Auth-Gated) */}
                    {!isAuthenticated || !user ? (
                      <div className="bg-[#0A192F] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-orange-400" />
                            <span>Share your experience with this product</span>
                          </h4>
                          <p className="text-xs text-slate-300">
                            Sign in with your Google account to submit a verified star rating and review.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => signIn()}
                          className="shrink-0 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>Sign in with Google to Review</span>
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleReviewSubmit}
                        className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900">Write a Customer Review</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            {user.photoURL && (
                              <img
                                src={user.photoURL}
                                alt={user.displayName}
                                referrerPolicy="no-referrer"
                                className="w-5 h-5 rounded-full object-cover"
                              />
                            )}
                            <span>
                              Posting as <strong className="text-slate-900">{user.displayName}</strong>
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                            Your Rating
                          </label>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex items-center gap-1"
                              onMouseLeave={() => setHoverRating(null)}
                            >
                              {[1, 2, 3, 4, 5].map(star => (
                                <button
                                  type="button"
                                  key={star}
                                  onClick={() => setNewRating(star)}
                                  onMouseEnter={() => setHoverRating(star)}
                                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                                  aria-label={`Rate ${star} out of 5 stars`}
                                >
                                  <Star
                                    className={`w-6 h-6 ${
                                      star <= activeStarPreview
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <span className="text-xs font-bold text-slate-700 tabular-nums">
                              {activeStarPreview} / 5 · {RATING_LABELS[activeStarPreview]}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">
                            Review Headline <span className="text-slate-400 font-normal">(optional)</span>
                          </label>
                          <input
                            type="text"
                            maxLength={150}
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                            placeholder="Summarize your experience (e.g., Exceptional build quality)"
                            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-700">Your Review</label>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              {newComment.length}/2000
                            </span>
                          </div>
                          <textarea
                            rows={3}
                            maxLength={2000}
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="What stood out to you about performance, fit, or quality?"
                            required
                            className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmittingReview || !newComment.trim()}
                          className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {isSubmittingReview ? 'Publishing Review...' : 'Post Verified Review'}
                        </button>
                      </form>
                    )}

                    {/* Filter & Sort Controls */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-900 tabular-nums">
                          Showing {filteredAndSortedReviews.length} of {reviews.length} reviews
                        </span>
                        {starFilter !== null && (
                          <button
                            type="button"
                            onClick={() => setStarFilter(null)}
                            className="text-orange-600 hover:text-orange-700 font-semibold cursor-pointer"
                          >
                            Clear {starFilter}★ filter
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <label htmlFor="review-sort" className="text-slate-500 font-medium">
                          Sort by:
                        </label>
                        <select
                          id="review-sort"
                          value={reviewSort}
                          onChange={e => setReviewSort(e.target.value as ReviewSortOption)}
                          className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                        >
                          <option value="newest">Newest First</option>
                          <option value="highest">Highest Rated</option>
                          <option value="lowest">Lowest Rated</option>
                        </select>
                      </div>
                    </div>

                    {/* Reviews List */}
                    <div className="space-y-4">
                      {filteredAndSortedReviews.length === 0 ? (
                        <div className="py-10 text-center bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                          <p className="text-xs font-semibold text-slate-700">
                            {starFilter !== null
                              ? `No ${starFilter}-star reviews for this product yet.`
                              : 'No customer reviews yet. Be the first to review!'}
                          </p>
                          {starFilter !== null && (
                            <button
                              type="button"
                              onClick={() => setStarFilter(null)}
                              className="text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                            >
                              Show all ratings
                            </button>
                          )}
                        </div>
                      ) : (
                        filteredAndSortedReviews.map(rev => {
                          const isOwner = Boolean(user && rev.userId === user.id);
                          const isEditing = editingReviewId === rev.id;
                          const isConfirmingDelete = confirmDeleteId === rev.id;

                          return (
                            <div key={rev.id} className="p-5 bg-white rounded-xl border border-slate-200 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 text-xs">
                                  {rev.userPhotoUrl ? (
                                    <img
                                      src={rev.userPhotoUrl}
                                      alt={rev.userName}
                                      referrerPolicy="no-referrer"
                                      className="w-7 h-7 rounded-full object-cover border border-slate-200"
                                    />
                                  ) : (
                                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                                      {rev.userName.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <span className="font-bold text-slate-900">{rev.userName}</span>
                                  {rev.verifiedPurchase && (
                                    <>
                                      <span aria-hidden="true" className="text-slate-300">·</span>
                                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Verified Purchase</span>
                                      </span>
                                    </>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                                  <span className="tabular-nums">
                                    {new Date(rev.createdAt).toLocaleDateString()}
                                    {rev.updatedAt ? ' (edited)' : ''}
                                  </span>

                                  {isOwner && !isEditing && (
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => startEditReview(rev)}
                                        className="text-slate-500 hover:text-orange-600 font-semibold flex items-center gap-1 cursor-pointer"
                                      >
                                        <Pencil className="w-3 h-3" />
                                        <span>Edit</span>
                                      </button>
                                      {isConfirmingDelete ? (
                                        <span className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={isDeletingId === rev.id}
                                            onClick={() => handleDeleteReview(rev.id)}
                                            className="text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
                                          >
                                            {isDeletingId === rev.id ? 'Deleting...' : 'Confirm'}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteId(null)}
                                            className="text-slate-500 hover:text-slate-700 cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteId(rev.id)}
                                          className="text-slate-500 hover:text-rose-600 font-semibold flex items-center gap-1 cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                          <span>Delete</span>
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {isEditing ? (
                                <div className="pt-2 space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                      <button
                                        type="button"
                                        key={star}
                                        onClick={() => setEditRating(star)}
                                        className="p-0.5 cursor-pointer"
                                      >
                                        <Star
                                          className={`w-5 h-5 ${
                                            star <= editRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                    <span className="ml-2 text-xs font-semibold text-slate-600 tabular-nums">
                                      {editRating} / 5
                                    </span>
                                  </div>

                                  <input
                                    type="text"
                                    maxLength={150}
                                    value={editTitle}
                                    onChange={e => setEditTitle(e.target.value)}
                                    placeholder="Review headline"
                                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />

                                  <textarea
                                    rows={3}
                                    maxLength={2000}
                                    value={editComment}
                                    onChange={e => setEditComment(e.target.value)}
                                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                                  />

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isSavingEdit || !editComment.trim()}
                                      onClick={() => handleSaveEdit(rev.id)}
                                      className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-1.5 rounded-lg cursor-pointer"
                                    >
                                      {isSavingEdit ? 'Saving...' : 'Save Changes'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingReviewId(null)}
                                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center gap-1 text-amber-400">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${
                                          i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                                        }`}
                                      />
                                    ))}
                                  </div>

                                  {rev.title && (
                                    <h5 className="text-xs font-bold text-slate-900">{rev.title}</h5>
                                  )}
                                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                                    {rev.comment}
                                  </p>
                                </>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
