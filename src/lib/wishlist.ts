import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

/**
 * Subscribe in real-time to an authenticated user's wishlist items in Firestore (/users/{userId}/wishlist).
 */
export function subscribeToUserWishlist(
  userId: string,
  onUpdate: (productIds: string[]) => void
): () => void {
  const path = `users/${userId}/wishlist`;
  const wishlistCollectionRef = collection(db, 'users', userId, 'wishlist');

  const unsubscribe = onSnapshot(
    wishlistCollectionRef,
    snapshot => {
      const productIds = snapshot.docs.map(d => d.id);
      onUpdate(productIds);
    },
    error => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );

  return unsubscribe;
}

export async function addToFirestoreWishlist(userId: string, productId: string): Promise<void> {
  const path = `users/${userId}/wishlist/${productId}`;
  try {
    const docRef = doc(db, 'users', userId, 'wishlist', productId);
    await setDoc(docRef, {
      productId,
      userId,
      addedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeFromFirestoreWishlist(userId: string, productId: string): Promise<void> {
  const path = `users/${userId}/wishlist/${productId}`;
  try {
    const docRef = doc(db, 'users', userId, 'wishlist', productId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
