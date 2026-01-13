/**
 * Firestore database service
 */

import {
    DocumentData,
    Firestore,
    QueryConstraint,
    QuerySnapshot,
    Timestamp,
    collection,
    deleteDoc,
    doc,
    enableIndexedDbPersistence,
    getDoc,
    getDocs,
    getFirestore,
    limit,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from 'firebase/firestore';
import { Platform } from 'react-native';
import app from './config';

// Lazily ensure Firestore is available. If Firebase app is not initialized
// (app === null), throw a clear error so callers can handle it.
const ensureDb = (): Firestore => {
  if (!app) {
    throw new Error('Firestore is not initialized because Firebase app is not configured.');
  }
  return getFirestore(app as any);
};

// Enable offline persistence for web when Firestore is available
try {
  if (Platform.OS === 'web' && app) {
    const dbInstance = getFirestore(app as any);
    enableIndexedDbPersistence(dbInstance).catch((err) => {
      if (err.code === 'failed-precondition') {
        console.warn('Firestore persistence failed: multiple tabs open');
      } else if (err.code === 'unimplemented') {
        console.warn('Firestore persistence is not supported in this browser');
      } else {
        console.warn('Firestore persistence error:', err);
      }
    });
  }
} catch (e) {
  // Ignore persistence errors in environments without full IndexedDB support
}

export const firestoreService = {
  // Create a document
  create: async <T extends DocumentData>(collectionName: string, id: string, data: T) => {
    const db = ensureDb();
    const docRef = doc(db, collectionName, id);
    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  },

  // Get a document by ID (returns null when `id` is not provided)
  getById: async <T extends DocumentData>(collectionName: string, id?: string): Promise<T | null> => {
    if (!id) return null;
    try {
      const db = ensureDb();
      const docRef = doc(db, collectionName, id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return ({ id: docSnap.id, ...docSnap.data() } as unknown) as T;
      }
      return null;
    } catch (error: any) {
      if (error.code === 'failed-precondition' || error.message?.includes('offline')) {
        console.warn(`Firestore is offline - unable to fetch ${collectionName}/${id}`);
        throw new Error('Network error. Please check your internet connection and try again.');
      }
      throw error;
    }
  },

  // Update a document
  update: async <T extends DocumentData>(collectionName: string, id: string, data: Partial<T>) => {
    const db = ensureDb();
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },

  // Delete a document
  delete: async (collectionName: string, id: string) => {
    const db = ensureDb();
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  },

  // Query documents
  query: async <T extends DocumentData>(
    collectionName: string,
    constraints: QueryConstraint[] = []
  ): Promise<T[]> => {
    try {
      const db = ensureDb();
      const q = query(collection(db, collectionName), ...constraints);
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as unknown as T[];
    } catch (error: any) {
      if (error.code === 'failed-precondition' || error.message?.includes('offline')) {
        console.warn(`Firestore is offline - unable to query ${collectionName}`);
        throw new Error('Network error. Please check your internet connection and try again.');
      }
      throw error;
    }
  },

  // Listen to document changes
  subscribe: <T extends DocumentData>(
    collectionName: string,
    callback: (data: T[]) => void,
    constraints: QueryConstraint[] = []
  ) => {
    const db = ensureDb();
    const q = query(collection(db, collectionName), ...constraints);
    return onSnapshot(q, (snapshot: QuerySnapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as unknown as T[];
      callback(data);
    });
  },

  // Listen to a single document
  subscribeToDoc: <T extends DocumentData>(
    collectionName: string,
    id: string,
    callback: (data: T | null) => void
  ) => {
    const db = ensureDb();
    const docRef = doc(db, collectionName, id);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback({ id: docSnap.id, ...docSnap.data() } as unknown as T);
      } else {
        callback(null);
      }
    });
  },

  // Helper functions for common queries
  where: where,
  orderBy: orderBy,
  limit: limit,
};

export { Timestamp, serverTimestamp };



