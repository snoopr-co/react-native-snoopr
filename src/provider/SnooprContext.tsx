import { createContext, useContext } from 'react';
import type { ShowScreenOptions, ShowStoryOptions, StoryResponse, UserProperties } from '../types';

export interface SnooprContextValue {
  // Existing methods
  showScreen: (storyId: string, options?: ShowScreenOptions) => void;
  dismissScreen: () => void;
  hasSeenScreen: (storyId: string) => Promise<boolean>;
  markScreenAsSeen: (storyId: string) => Promise<void>;

  // New Phase 1 methods
  showStory: (options?: ShowStoryOptions) => Promise<StoryResponse>;
  hasCompleted: (contentId: string) => Promise<boolean>;
  resetCompleted: (contentId?: string) => Promise<void>;
  identify: (userId: string, properties?: UserProperties) => void;
  setUserProperties: (properties: UserProperties) => void;
  resetUser: () => Promise<void>;
}

export const SnooprContext = createContext<SnooprContextValue | null>(null);

export function useSnooprContext(): SnooprContextValue {
  const context = useContext(SnooprContext);
  if (!context) {
    throw new Error('useSnooprContext must be used within SnooprProvider');
  }
  return context;
}
