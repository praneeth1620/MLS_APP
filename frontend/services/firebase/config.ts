/**
 * Firebase configuration and initialization
 */

import { FIREBASE_CONFIG } from '@/constants/config';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';

// Enhanced validation: detect obvious placeholder values so invalid configs
// (e.g. "your-api-key-here" or sample strings) won't initialize Firebase.
const isLikelyPlaceholder = (v?: string) => {
  if (!v) return true;
  const s = String(v).trim().toLowerCase();
  // common placeholder patterns
  return (
    s === '' ||
    s.includes('your') ||
    s.includes('replace') ||
    s.includes('example') ||
    s.includes('api_key') ||
    s.includes('xxxxxxxx') ||
    /12345{2,}/.test(s) ||
    s === 'your_api_key_here'
  );
};

const hasValidConfig =
  FIREBASE_CONFIG &&
  typeof FIREBASE_CONFIG.apiKey === 'string' &&
  !isLikelyPlaceholder(FIREBASE_CONFIG.apiKey) &&
  typeof FIREBASE_CONFIG.projectId === 'string' &&
  !isLikelyPlaceholder(FIREBASE_CONFIG.projectId);

let app: FirebaseApp | null = null;

if (hasValidConfig) {
  // Initialize or reuse existing app when config appears valid
  try {
    if (getApps().length === 0) {
      app = initializeApp(FIREBASE_CONFIG);
    } else {
      app = getApps()[0];
    }
  } catch (e) {
    console.warn('Firebase initialization failed:', e);
    app = null;
  }
} else {
  // Invalid or placeholder config — warn and run in mock mode
  const message =
    'Missing or placeholder Firebase configuration detected.\n' +
    'Copy `env.template` to `.env` and set the EXPO_PUBLIC_FIREBASE_... variables.\n' +
    'Running without Firebase (mock mode). Some features will be disabled.';
  console.warn(message);
  app = null;
}

export default app;
