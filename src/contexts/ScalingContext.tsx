/**
 * Scaling Context
 *
 * Provides scale factor and canvas dimensions to all renderer components.
 * This allows efficient scaling without prop drilling.
 */

import { createContext, useContext } from 'react';

export interface ScalingContextValue {
  /**
   * Scale factor to apply to all canvas measurements (position, size, fonts, etc.)
   */
  scale: number;

  /**
   * Original canvas dimensions (canonical design size)
   */
  canvasWidth: number;
  canvasHeight: number;

  /**
   * Actual rendered dimensions on screen (after scaling)
   */
  renderedWidth: number;
  renderedHeight: number;
}

const ScalingContext = createContext<ScalingContextValue | undefined>(undefined);

/**
 * Hook to access scaling information
 *
 * @throws Error if used outside of ScalingProvider
 * @returns Scaling context value with scale factor and dimensions
 */
export function useScaling(): ScalingContextValue {
  const context = useContext(ScalingContext);

  if (!context) {
    throw new Error('useScaling must be used within ScalingProvider');
  }

  return context;
}

export const ScalingProvider = ScalingContext.Provider;
