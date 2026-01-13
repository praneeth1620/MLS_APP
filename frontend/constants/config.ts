/**
 * Application configuration constants
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getLocalBaseUrl = () => {
  // If we have a hostUri (device/LAN), use its IP with port 3000
  if (Constants.expoConfig?.hostUri) {
    const host = Constants.expoConfig.hostUri.split(':')[0];
    return `http://${host}:3000/api`;
  }
  // Fallback for emulator/simulator
  return Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/api'
    : 'http://localhost:3000/api';
};

export const API_BASE_URL = __DEV__
  ? getLocalBaseUrl()
  : 'https://api.mlsapp.com/api';

console.log('API_BASE_URL configured as:', API_BASE_URL);

export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

// Debug: expose which Firebase env vars were loaded (do not print values)
const _check = () => {
  const vars = {
    apiKey: !!process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: !!process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: !!process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: !!process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: !!process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: !!process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  };
  // Only log in development
  if (typeof __DEV__ !== 'undefined' && __DEV__) {

    console.debug('FIREBASE_CONFIG presence:', vars);
  }
};

_check();

export const SIGNALING_SERVER_URL = __DEV__
  ? 'ws://localhost:8080'
  : 'wss://signaling.mlsapp.com';

export const APP_CONFIG = {
  name: 'MLS App',
  version: '1.0.0',
  supportEmail: 'support@mlsapp.com',
  maxFileUploadSize: 10 * 1024 * 1024, // 10MB
  maxMessageLength: 5000,
  maxGroupMembers: 50,
};

// Feature flags
export const USE_CLOUD_FUNCTION = process.env.EXPO_PUBLIC_USE_CLOUD_FUNCTION === 'true';

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@mls_app:auth_token',
  USER_DATA: '@mls_app:user_data',
  THEME_MODE: '@mls_app:theme_mode',
  LANGUAGE: '@mls_app:language',
};
