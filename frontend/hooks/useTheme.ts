/**
 * Custom hook for theme
 */

import { useThemeContext } from '@/context/ThemeContext';

export const useTheme = () => {
  return useThemeContext();
};



