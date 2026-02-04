import React, { createContext, useContext, ReactNode } from 'react';
import { STATIC_STORIES } from '../data/staticStories';
import type { Story } from '../types/story';

interface ConfigContextValue {
  getStory: (id: string) => Story | undefined;
  hasStory: (id: string) => boolean;
}

const ConfigContext = createContext<ConfigContextValue | undefined>(undefined);

/**
 * Hook to access story configuration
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
 * ConfigProvider - Provides access to story configuration data
 *
 * In Phase 1, loads from static data.
 * In Phase 2, will load from Firestore.
 *
 * @param children - React children to wrap
 */
export function ConfigProvider({ children }: ConfigProviderProps) {
  const getStory = (id: string): Story | undefined => {
    return STATIC_STORIES[id];
  };

  const hasStory = (id: string): boolean => {
    return id in STATIC_STORIES;
  };

  const value: ConfigContextValue = {
    getStory,
    hasStory,
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}
