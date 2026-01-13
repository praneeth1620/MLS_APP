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

      // 1. Try to fetch full profile from backend if possible
      if (user.employeeId) {
        try {
          const resp = await fetch(`${API_BASE_URL}/auth/user/${user.employeeId}`);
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
              // Preserve extra fields if we had them locally or from firestore previously
              // For now, simple mapping
            };
            setProfile(profileData);
            return;
          }
        } catch (be) {
          console.warn('Failed to load profile from backend', be);
          // Fallthrough to basic user info construction
        }
      }

      // 2. Construct basic profile from Auth User object (offline or backend fail)
      const basicProfile: UserProfile = {
        id: user.id,
        email: user.email || '',
        displayName: user.name || 'User',
        role: user.role || 'staff',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setProfile(basicProfile);

      // Optional: Try to fetch extended profile from Firestore if we still usage it for bio/phone
      try {
        const fsProfile = await firestoreService.getById<UserProfile>('users', user.id);
        if (fsProfile) {
          setProfile(prev => ({ ...prev!, ...fsProfile }));
        }
      } catch (e) {
        // ignore firestore error
      }

    } catch (error: any) {
      console.error('Error loading user profile:', error);
      setError('Failed to load user profile.');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;

    try {
      setError(null);
      // We can only update Firestore extra fields for now since backend doesn't have update profile endpoint exposed yet
      await firestoreService.update('users', user.id, updates);
      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile.');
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
