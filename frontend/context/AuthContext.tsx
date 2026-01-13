/**
 * Authentication Context Provider
 */

import { authService } from '@/services/firebase/auth';
import { firestoreService } from '@/services/firebase/firestore';
import { User } from 'firebase/auth';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface SignUpResult {
  employeeId: string;
  emailSent: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<SignUpResult | void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendVerificationEmail?: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const user = await authService.signIn(email, password);
      setUser(user);
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    try {
      const user = await authService.signUp(email, password, displayName);
      setUser(user);
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  };

  // Enhanced signUp that also creates a user profile and sends employee id email
  const signUpWithEmployee = async (email: string, password: string, displayName?: string): Promise<SignUpResult | void> => {
    try {
      const user = await authService.signUp(email, password, displayName);
      setUser(user);

      // Generate a simple employee id (can be replaced with better scheme)
      // Generate a 6-digit numeric employee ID
      const employeeId = Math.floor(100000 + Math.random() * 900000).toString();

      // Create initial profile in Firestore
      const profileData = {
        email: user?.email || email,
        displayName: displayName || user?.displayName || '',
        role: 'staff',
        employeeId,
      } as any;

      try {
        await firestoreService.create('users', user!.uid, profileData);
      } catch (e) {
        console.warn('Failed to create user profile after signup', e);
      }

      // Email sending has been removed; return the generated employeeId and indicate email not sent.
      return { employeeId, emailSent: false };
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    await authService.resetPassword(email);
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn,
    signUp: signUpWithEmployee,
    signOut,
    resetPassword,
    sendVerificationEmail: async () => {
      try {
        await authService.sendVerificationEmail();
      } catch (e) {
        console.warn('sendVerificationEmail failed', e);
        throw e;
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};



