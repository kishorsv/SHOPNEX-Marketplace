import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { ProductReview, ProductRatingAggregate, UserProfile } from '../types';
import { INITIAL_REVIEWS, computeReviewAggregate } from './seedData';

function toIsoTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function mapDocToReview(data: Record<string, any>, docId: string): ProductReview {
  return {
    id: String(data.id || docId),
    productId: String(data.productId || ''),
    userId: String(data.userId || ''),
    userName: String(data.userName || 'Verified Shopper'),
    userPhotoUrl: data.userPhotoUrl ? String(data.userPhotoUrl) : undefined,
    rating: Number(data.rating) || 5,
    title: data.title ? String(data.title) : '',
    comment: String(data.comment || ''),
    verifiedPurchase: Boolean(data.verifiedPurchase),
    createdAt: toIsoTimestamp(data.createdAt),
    updatedAt: data.updatedAt ? toIsoTimestamp(data.updatedAt) : undefined,
  };
}

export function mergeProductReviews(productId: string, firestoreReviews: ProductReview[]): ProductReview[] {
  const seedForProduct = INITIAL_REVIEWS.filter(r => r.productId === productId);
  const byId = new Map<string, ProductReview>();

  for (const r of seedForProduct) {
    byId.set(r.id, r);
  }
  for (const r of firestoreReviews) {
    byId.set(r.id, r);
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Subscribe in real time to all reviews for a given product from Firestore,
 * merging with seed baseline reviews and returning the computed aggregate.
 */
export function subscribeToProductReviews(
  productId: string,
  onUpdate: (reviews: ProductReview[], aggregate: ProductRatingAggregate) => void
): () => void {
  const path = 'reviews';
  const q = query(collection(db, path), where('productId', '==', productId));

  // Immediately emit baseline seed data while Firestore connects
  const initialMerged = mergeProductReviews(productId, []);
  onUpdate(initialMerged, computeReviewAggregate(productId, initialMerged));

  const unsubscribe = onSnapshot(
    q,
    snapshot => {
      const fsReviews = snapshot.docs.map(d => mapDocToReview(d.data(), d.id));
      const merged = mergeProductReviews(productId, fsReviews);
      const aggregate = computeReviewAggregate(productId, merged);
      onUpdate(merged, aggregate);
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
}

/**
 * Subscribe in real time to pre-computed product rating aggregates in Firestore
 * so storefront cards & filters update live whenever any review is posted, edited, or deleted.
 */
export function subscribeToAllAggregates(
  onUpdate: (aggregates: Record<string, ProductRatingAggregate>) => void
): () => void {
  const path = 'productAggregates';

  const unsubscribe = onSnapshot(
    collection(db, path),
    snapshot => {
      const map: Record<string, ProductRatingAggregate> = {};
      for (const docSnap of snapshot.docs) {
        const d = docSnap.data();
        const pid = String(d.productId || docSnap.id);
        map[pid] = {
          productId: pid,
          averageRating: Number(d.averageRating) || 0,
          reviewCount: Number(d.reviewCount) || 0,
          distribution: {
            5: Number(d.star5) || 0,
            4: Number(d.star4) || 0,
            3: Number(d.star3) || 0,
            2: Number(d.star2) || 0,
            1: Number(d.star1) || 0,
          },
        };
      }
      onUpdate(map);
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
}

function buildAggregatePayload(aggregate: ProductRatingAggregate) {
  return {
    productId: aggregate.productId,
    averageRating: aggregate.averageRating,
    reviewCount: aggregate.reviewCount,
    star1: aggregate.distribution[1],
    star2: aggregate.distribution[2],
    star3: aggregate.distribution[3],
    star4: aggregate.distribution[4],
    star5: aggregate.distribution[5],
    updatedAt: serverTimestamp(),
  };
}

export async function createFirestoreReview(params: {
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  user: UserProfile;
  currentReviews: ProductReview[];
}): Promise<{ review: ProductReview; aggregate: ProductRatingAggregate }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required: Please sign in with Google to submit a review.');
  }

  const sanitizedRating = Math.min(5, Math.max(1, Math.round(params.rating)));
  const sanitizedTitle = (params.title || '').trim().slice(0, 150);
  const sanitizedComment = params.comment.trim().slice(0, 2000);
  const sanitizedUserName = (params.user.displayName || currentUser.displayName || currentUser.email?.split('@')[0] || 'Verified Shopper').slice(0, 100);

  if (!sanitizedComment) {
    throw new Error('Review comment cannot be empty.');
  }

  const cleanUidPrefix = currentUser.uid.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 10) || 'user';
  const reviewId = `rev-${Date.now()}-${cleanUidPrefix}`;

  const firestorePayload: Record<string, unknown> = {
    id: reviewId,
    productId: params.productId,
    userId: currentUser.uid,
    userName: sanitizedUserName,
    rating: sanitizedRating,
    comment: sanitizedComment,
    verifiedPurchase: true,
    createdAt: serverTimestamp(),
  };

  if (sanitizedTitle) {
    firestorePayload.title = sanitizedTitle;
  }
  if (currentUser.photoURL) {
    firestorePayload.userPhotoUrl = currentUser.photoURL.slice(0, 500);
  }

  const optimisticReview: ProductReview = {
    id: reviewId,
    productId: params.productId,
    userId: currentUser.uid,
    userName: sanitizedUserName,
    userPhotoUrl: currentUser.photoURL || undefined,
    rating: sanitizedRating,
    title: sanitizedTitle,
    comment: sanitizedComment,
    verifiedPurchase: true,
    createdAt: new Date().toISOString(),
  };

  const nextReviews = mergeProductReviews(params.productId, [
    optimisticReview,
    ...params.currentReviews.filter(r => r.id !== reviewId),
  ]);
  const nextAggregate = computeReviewAggregate(params.productId, nextReviews);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'reviews', reviewId), firestorePayload);
    batch.set(doc(db, 'productAggregates', params.productId), buildAggregatePayload(nextAggregate));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
  }

  // Sync best-effort with Express backend for server-side filtering & AI context
  fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(optimisticReview),
  }).catch(() => {});

  return { review: optimisticReview, aggregate: nextAggregate };
}

export async function updateFirestoreReview(params: {
  reviewId: string;
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  currentReviews: ProductReview[];
}): Promise<ProductRatingAggregate> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required to edit a review.');
  }

  const sanitizedRating = Math.min(5, Math.max(1, Math.round(params.rating)));
  const sanitizedTitle = (params.title || '').trim().slice(0, 150);
  const sanitizedComment = params.comment.trim().slice(0, 2000);

  if (!sanitizedComment) {
    throw new Error('Review comment cannot be empty.');
  }

  const updatedList = params.currentReviews.map(r =>
    r.id === params.reviewId
      ? {
          ...r,
          rating: sanitizedRating,
          title: sanitizedTitle,
          comment: sanitizedComment,
          updatedAt: new Date().toISOString(),
        }
      : r
  );
  const nextAggregate = computeReviewAggregate(params.productId, updatedList);

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'reviews', params.reviewId), {
      rating: sanitizedRating,
      title: sanitizedTitle,
      comment: sanitizedComment,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'productAggregates', params.productId), buildAggregatePayload(nextAggregate));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${params.reviewId}`);
  }

  fetch(`/api/reviews/${params.reviewId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating: sanitizedRating, title: sanitizedTitle, comment: sanitizedComment }),
  }).catch(() => {});

  return nextAggregate;
}

export async function deleteFirestoreReview(params: {
  reviewId: string;
  productId: string;
  currentReviews: ProductReview[];
}): Promise<ProductRatingAggregate> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required to delete a review.');
  }

  const remaining = params.currentReviews.filter(r => r.id !== params.reviewId);
  const nextAggregate = computeReviewAggregate(params.productId, remaining);

  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'reviews', params.reviewId));
    batch.set(doc(db, 'productAggregates', params.productId), buildAggregatePayload(nextAggregate));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${params.reviewId}`);
  }

  fetch(`/api/reviews/${params.reviewId}`, {
    method: 'DELETE',
  }).catch(() => {});

  return nextAggregate;
}
