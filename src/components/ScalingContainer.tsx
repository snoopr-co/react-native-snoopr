/**
 * ScalingContainer Component
 *
 * Calculates and provides scaling context for canvas rendering.
 * Ensures stories designed at 280x606px render correctly on any device size.
 *
 * Responsibilities:
 * - Measure available screen space (accounting for safe areas)
 * - Calculate appropriate scale factor
 * - Provide scaling context to child components
 * - Center canvas content on screen
 */

import React, { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScalingProvider } from '../contexts/ScalingContext';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  getScaledDimensions,
} from '../constants/canvas';

import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { Screen } from '../types/story';

interface ScalingContainerProps {
  children: React.ReactNode;
  screen: Screen;
}

/**
 * Container that handles responsive scaling of canvas content
 *
 * @param children - Canvas content (screens and elements)
 * @param screen - Screen configuration for background resolution
 */
export function ScalingContainer({
  children,
  screen,
}: ScalingContainerProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { resolve } = usePropertyResolver();

  // Resolve background color (theme aware)
  const backgroundColor = resolve(
    screen.canvas,
    'backgroundColor',
    '#FFFFFF' // Default to white if not set
  );

  // Calculate available space within safe areas
  const availableWidth = windowWidth - insets.left - insets.right;
  const availableHeight = windowHeight - insets.top - insets.bottom;

  // Calculate scale factor and dimensions (memoized for performance)
  const scalingInfo = useMemo(() => {
    const { width, height, scale } = getScaledDimensions(
      availableWidth,
      availableHeight
    );

    return {
      scale,
      canvasWidth: CANVAS_WIDTH,
      canvasHeight: CANVAS_HEIGHT,
      renderedWidth: width,
      renderedHeight: height,
    };
  }, [availableWidth, availableHeight]);

  return (
    <ScalingProvider value={scalingInfo}>
      <View style={[styles.container, { backgroundColor }]}>
        {/* Canvas content container - centered with calculated dimensions */}
        <View
          style={{
            width: scalingInfo.renderedWidth,
            height: scalingInfo.renderedHeight,
            position: 'relative',
          }}
        >
          {children}
        </View>
      </View>
    </ScalingProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
