import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, getDocFromServer, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// CRITICAL: Initialize Firestore with the provisioned firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test connection on boot
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore connection: Client is offline or database instance provisioning in progress.');
    }
    return false;
  }
}

// Sync authenticated user profile to /users/{uid}
export async function syncUserProfileToFirestore(firebaseUser: FirebaseUser): Promise<'buyer' | 'admin'> {
  const userPath = `users/${firebaseUser.uid}`;
  const isBootstrappedAdmin = firebaseUser.email === 'kishukishorsv123@gmail.com' && firebaseUser.emailVerified;
  const defaultRole: 'buyer' | 'admin' = isBootstrappedAdmin ? 'admin' : 'buyer';

  try {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const displayName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Shopper').slice(0, 120);
      const email = (firebaseUser.email || '').slice(0, 200);
      const payload: Record<string, unknown> = {
        id: firebaseUser.uid,
        email,
        displayName,
        role: defaultRole,
        createdAt: serverTimestamp(),
      };
      if (firebaseUser.photoURL) {
        payload.photoURL = firebaseUser.photoURL.slice(0, 500);
      }
      await setDoc(userRef, payload);
      return defaultRole;
    } else {
      const existingData = snap.data();
      const updatePayload: Record<string, unknown> = {
        displayName: (firebaseUser.displayName || existingData.displayName || 'Shopper').slice(0, 120),
        updatedAt: serverTimestamp(),
      };
      if (firebaseUser.photoURL) {
        updatePayload.photoURL = firebaseUser.photoURL.slice(0, 500);
      }
      await updateDoc(userRef, updatePayload);
      return (existingData.role === 'admin' || isBootstrappedAdmin) ? 'admin' : 'buyer';
    }
  } catch (error) {
    // Throw structured FirestoreErrorInfo as mandated by the Firebase skill
    if (error instanceof Error && (error.message.includes('permission') || error.message.includes('PERMISSION_DENIED'))) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
    console.warn('User profile sync fallback:', error);
    return defaultRole;
  }
}

// Safe Google Sign-In with popup
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.warn('Firebase popup login note:', error);
    throw error;
  }
}

export async function logoutUser() {
  await signOut(auth);
}
