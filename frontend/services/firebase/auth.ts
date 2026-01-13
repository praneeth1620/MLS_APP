/**
 * Firebase Authentication service
 */

import { API_BASE_URL } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    Auth,
    createUserWithEmailAndPassword,
    EmailAuthProvider,
    updatePassword as firebaseUpdatePassword,
    getAuth,
    initializeAuth,
    onAuthStateChanged,
    reauthenticateWithCredential,
    sendEmailVerification,
    sendPasswordResetEmail,
    signOut,
    updateProfile,
    User
} from 'firebase/auth';
import { Platform } from 'react-native';
import app from './config';

let auth: Auth;

// Sanity-check the Firebase app configuration at runtime
try {
  // app may be null or a FirebaseApp; inspect safely
   
  if (app && (app as any).options) {
    const opts = (app as any).options;
    const masked = {
      apiKey: opts.apiKey ? `${opts.apiKey.slice(0, 8)}...${opts.apiKey.slice(-4)}` : null,
      projectId: opts.projectId || null,
      appId: opts.appId ? `${opts.appId.slice(0, 8)}...` : null,
    };
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.debug('Firebase app.options (masked):', masked);
  } else {
     
    console.error('Firebase app is not initialized or missing options.');
  }
} catch (e) {
  // ignore
}

    try {
      if (Platform.OS !== 'web') {
        try {
          // Load getReactNativePersistence at runtime from firebase auth to ensure RN AsyncStorage persistence
          const authModule = require('firebase/auth');
          const getReactNativePersistence = authModule.getReactNativePersistence;

          auth = initializeAuth(app as any, {
            persistence: getReactNativePersistence(AsyncStorage),
          });
        } catch (error: any) {
          // If auth is already initialized, get the existing instance
          if (error && (error.code === 'auth/already-initialized' || error.message?.includes('already'))) {
            auth = getAuth(app as any);
          } else {
            // Try regular getAuth as fallback
            auth = getAuth(app as any);
          }
        }
      } else {
        auth = getAuth(app as any);
      }
} catch (error: any) {
  console.warn('Firebase Auth initialization warning:', error.message);
  // If initialization fails completely, try getAuth as last resort
    try {
    auth = getAuth(app as any);
  } catch {
    // If everything fails, auth operations will throw errors when called
    // This is handled in the service methods
    throw new Error('Firebase Auth could not be initialized. Please check your Firebase configuration.');
  }
}

export const authService = {
  // Sign up with email and password
  signUp: async (email: string, password: string, displayName?: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName && userCredential.user) {
        await updateProfile(userCredential.user, { displayName });
      }
      // Attempt to send email verification when possible (non-fatal)
      try {
        if (userCredential.user) {
          await sendEmailVerification(userCredential.user);
        }
      } catch (evErr) {
        if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('sendEmailVerification failed', evErr);
      }
      return userCredential.user;
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        throw new Error('Firebase is not configured. Please set up your Firebase credentials in .env file.');
      }
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('This email address is already registered. Please login or use another email.');
      }
      if (error.code === 'auth/weak-password') {
        throw new Error('Password is too weak. Please use a stronger password (minimum 6 characters).');
      }
      if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address. Please check and try again.');
      }
      if (error.code === 'auth/network-request-failed') {
        throw new Error('Network error. Please check your internet connection.');
      }
      throw new Error(error.message || 'Failed to sign up. Please try again.');
    }
  },

  // Sign in with email and password
  signIn: async (employeeId: string, password: string) => {
    // Build a list of candidate backend URLs to try (helps emulator/device variations)
    let base = API_BASE_URL;
    const candidates: string[] = [];
    // Normal dev base (from config)
    candidates.push(base);

    // If using localhost in dev, add emulator-friendly and alternate-port variants
    if (typeof __DEV__ !== 'undefined' && __DEV__ && base.includes('localhost')) {
      // android emulator host
      if (Platform.OS === 'android') {
        candidates.push(base.replace('localhost', '10.0.2.2'));
      }
      // try alternate port 3001 variants
      if (base.includes(':3000')) {
        candidates.push(base.replace(':3000', ':3001'));
        if (Platform.OS === 'android') candidates.push(base.replace('localhost:3000', '10.0.2.2:3001'));
      }
    }

    // Ensure uniqueness and append `/auth/login` to each
    const uniq = Array.from(new Set(candidates));

    const tryPost = async (urlBase: string) => {
      const url = `${urlBase}/auth/login`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeId, password }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (!resp.ok) {
          const txt = await resp.text();
          throw new Error(txt || 'Login failed');
        }
        return await resp.json();
      } catch (err) {
        clearTimeout(timeout);
        throw err;
      }
    };

    let lastErr: any = null;
    for (const b of uniq) {
      try {
        const json = await tryPost(b);
        return {
          uid: json.user.id,
          email: json.user.email || null,
          displayName: json.user.name || null,
          employeeId: json.user.employeeId,
          role: json.user.role,
          isLocal: true,
        } as any;
      } catch (e: any) {
        lastErr = e;
        // try next candidate
      }
    }

    // If we reached here, none succeeded
    if (lastErr?.name === 'AbortError') {
      throw new Error('Network request timed out when contacting backend (all candidates)');
    }
    if (lastErr && (lastErr.message === 'Network request failed' || lastErr.message?.includes('Network request failed'))) {
      throw new Error('Network request failed. Is the backend running and reachable?');
    }
    throw new Error(lastErr?.message || 'Failed to sign in via backend');
  },

  // Sign out
  signOut: async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        console.warn('Firebase not configured - signOut skipped');
        return;
      }
      throw error;
    }
  },

  // Send password reset email
  resetPassword: async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        throw new Error('Firebase is not configured. Please set up your Firebase credentials in .env file.');
      }
      throw error;
    }
  },

  // Send a verification email to the currently signed in user
  sendVerificationEmail: async () => {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user logged in');
      await sendEmailVerification(user);
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        throw new Error('Firebase is not configured. Please set up your Firebase credentials in .env file.');
      }
      throw error;
    }
  },

  // Update password
  updatePassword: async (currentPassword: string, newPassword: string) => {
    try {
      const user = auth.currentUser;
      if (!user || !user.email) {
        throw new Error('No user logged in');
      }

      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await firebaseUpdatePassword(user, newPassword);
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        throw new Error('Firebase is not configured. Please set up your Firebase credentials in .env file.');
      }
      throw error;
    }
  },

  // Update user profile
  updateUserProfile: async (updates: { displayName?: string; photoURL?: string }) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No user logged in');
      }
      await updateProfile(user, updates);
    } catch (error: any) {
      if (error.code === 'auth/invalid-api-key') {
        throw new Error('Firebase is not configured. Please set up your Firebase credentials in .env file.');
      }
      throw error;
    }
  },

  // Get current user
  getCurrentUser: (): User | null => {
    try {
      return auth.currentUser;
    } catch {
      return null;
    }
  },

  // Listen to auth state changes
  onAuthStateChanged: (callback: (user: User | null) => void) => {
    try {
      return onAuthStateChanged(auth, callback);
    } catch (error) {
      // If auth fails, immediately call callback with null
      callback(null);
      return () => {}; // Return empty unsubscribe function
    }
  },
};

export { auth };

