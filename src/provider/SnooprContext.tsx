import { createContext, useContext } from 'react';
import type { ShowScreenOptions } from '../types';

export interface SnooprContextValue {
  showScreen: (carouselId: string, options?: ShowScreenOptions) => void;
  dismissScreen: () => void;
  hasSeenScreen: (carouselId: string) => Promise<boolean>;
  markScreenAsSeen: (carouselId: string) => Promise<void>;
}

export const SnooprContext = createContext<SnooprContextValue | null>(null);

export function useSnooprContext(): SnooprContextValue {
  const context = useContext(SnooprContext);
  if (!context) {
    throw new Error('useSnooprContext must be used within SnooprProvider');
  }
  return context;
}
