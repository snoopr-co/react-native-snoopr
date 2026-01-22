import React, { createContext, useContext, ReactNode } from 'react';
import { STATIC_CAROUSELS } from '../data/staticCarousels';
import type { Carousel } from '../types/carousel';

interface ConfigContextValue {
  getCarousel: (id: string) => Carousel | undefined;
  hasCarousel: (id: string) => boolean;
}

const ConfigContext = createContext<ConfigContextValue | undefined>(undefined);

/**
 * Hook to access carousel configuration
 *
 * @throws Error if used outside ConfigProvider
 */
export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within ConfigProvider');
  }
  return context;
}

interface ConfigProviderProps {
  children: ReactNode;
}

/**
 * ConfigProvider - Provides access to carousel configuration data
 *
 * In Phase 1, loads from static data.
 * In Phase 2, will load from Firestore.
 *
 * @param children - React children to wrap
 */
export function ConfigProvider({ children }: ConfigProviderProps) {
  const getCarousel = (id: string): Carousel | undefined => {
    return STATIC_CAROUSELS[id];
  };

  const hasCarousel = (id: string): boolean => {
    return id in STATIC_CAROUSELS;
  };

  const value: ConfigContextValue = {
    getCarousel,
    hasCarousel,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}
