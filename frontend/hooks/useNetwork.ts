/**
 * Custom hook for network status
 * Note: This is a basic implementation. For full network monitoring,
 * install @react-native-community/netinfo package.
 */

import { useState, useEffect } from 'react';

export const useNetwork = () => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [networkType, setNetworkType] = useState<string | null>(null);

  useEffect(() => {
    // Basic implementation - assumes connected
    // For production, integrate with @react-native-community/netinfo
    // or expo-network for Expo projects
    setIsConnected(true);
    setNetworkType(null);
  }, []);

  return {
    isConnected,
    networkType,
    isWifi: networkType === 'wifi',
    isCellular: networkType === 'cellular',
  };
};

