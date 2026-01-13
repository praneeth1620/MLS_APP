/**
 * Theme Context Provider
 */

import { Colors } from '@/constants/colors';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

type ThemeMode = 'light' | 'dark' | 'auto';

interface ThemeContextType {
  theme: 'light' | 'dark';
  themeMode: ThemeMode;
  colors: typeof Colors.light;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('auto');

  const theme: 'light' | 'dark' =
    themeMode === 'auto' ? (systemColorScheme || 'light') : themeMode;

  useEffect(() => {
    loadThemeMode();
  }, []);

  const loadThemeMode = () => {
    // Load from storage if needed (requires @react-native-async-storage/async-storage)
    // For now, using in-memory state only
  };

  const setThemeMode = (mode: ThemeMode) => {
    // Save to storage if needed (requires @react-native-async-storage/async-storage)
    setThemeModeState(mode);
  };

  const toggleTheme = () => {
    const newMode = theme === 'light' ? 'dark' : 'light';
    setThemeMode(newMode);
  };

  const value: ThemeContextType = {
    theme,
    themeMode,
    colors: Colors[theme],
    setThemeMode,
    toggleTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useThemeContext = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    // During route preloading or module-level usage the provider may not be mounted yet.
    // Return a safe fallback to avoid crashing the app; components can still render
    // with default light theme until the provider mounts.
    const fallback: ThemeContextType = {
      theme: 'light',
      themeMode: 'auto',
      colors: Colors.light,
      setThemeMode: () => {},
      toggleTheme: () => {},
    };
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn('useThemeContext used outside ThemeProvider — using fallback theme');
    }
    return fallback;
  }
  return context;
};

