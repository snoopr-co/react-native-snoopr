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

interface ScalingContainerProps {
  children: React.ReactNode;
  backgroundColor?: string;
}

/**
 * Container that handles responsive scaling of canvas content
 *
 * @param children - Canvas content (screens and elements)
 * @param backgroundColor - Background color for the container
 */
export function ScalingContainer({
  children,
  backgroundColor = '#000000',
}: ScalingContainerProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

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
