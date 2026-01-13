/**
 * User Context Provider
 */

import { API_BASE_URL } from '@/constants/config';
import { firestoreService } from '@/services/firebase/firestore';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useAuthContext } from './AuthContext';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: string;
  phoneNumber?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

interface UserContextType {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuthContext();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadProfile();
    } else {
      setProfile(null);
      setLoading(false);
      setError(null);
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      // If the signed-in user is a local/backend user, fetch profile from backend instead
      const asAny = user as any;
      if (asAny && (asAny.isLocal || asAny.employeeId)) {
        try {
          const empId = asAny.employeeId || asAny.uid;
          const resp = await fetch(`${API_BASE_URL}/auth/user/${empId}`);
          if (resp.ok) {
            const json = await resp.json();
            const u = json.user;
            const profileData: UserProfile = {
              id: u.id,
              email: u.email || '',
              displayName: u.name || '',
              role: u.role || 'staff',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            setProfile(profileData);
            return;
          }
        } catch (be: any) {
          console.warn('Failed to load profile from backend', be);
          const tempProfile: UserProfile = {
            id: asAny.uid,
            email: asAny.email || '',
            displayName: asAny.displayName || 'User',
            role: asAny.role || 'staff',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          setProfile(tempProfile);
          setError('You are offline or backend unreachable. Some features may be limited.');
          return;
        }
      }

      const userProfile = await firestoreService.getById<UserProfile>('users', user.uid);
      if (userProfile) {
        setProfile(userProfile);
      } else {
        // Create profile if it doesn't exist
        const newProfile: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'> = {
          email: user.email || '',
          displayName: user.displayName || '',
          photoURL: user.photoURL || undefined,
          role: 'client',
        };
        try {
          await firestoreService.create('users', user.uid, newProfile);
          const createdProfile = await firestoreService.getById<UserProfile>('users', user.uid);
          if (createdProfile) {
            setProfile(createdProfile);
          }
        } catch (createError: any) {
          // If we can't create the profile (offline), use a temporary profile
          if (createError.message?.includes('Network error') || createError.message?.includes('offline')) {
            const tempProfile: UserProfile = {
              id: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'User',
              photoURL: user.photoURL || undefined,
              role: 'client',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            setProfile(tempProfile);
            setError('You are offline. Some features may be limited.');
          } else {
            throw createError;
          }
        }
      }
    } catch (error: any) {
      console.error('Error loading user profile:', error);
      if (error.message?.includes('Network error') || error.message?.includes('offline')) {
        setError('Network error. Please check your internet connection.');
      } else {
        setError('Failed to load user profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;

    try {
      setError(null);
      await firestoreService.update('users', user.uid, updates);
      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error.message?.includes('Network error') || error.message?.includes('offline')) {
        setError('Network error. Your changes will sync when you go online.');
      } else {
        setError('Failed to update profile. Please try again.');
      }
      throw error;
    }
  };

  const refreshProfile = async () => {
    await loadProfile();
  };

  const value: UserContextType = {
    profile,
    loading,
    error,
    updateProfile,
    refreshProfile,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUserContext = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return context;
};



