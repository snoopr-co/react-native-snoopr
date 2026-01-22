import React from 'react';
import { View, StyleSheet } from 'react-native';

interface ProgressIndicatorProps {
  total: number;
  current: number;
}

/**
 * ProgressIndicator - Shows carousel progress with dots
 *
 * Displays a row of dots at the bottom of the screen:
 * - Active dot (current screen) is black
 * - Inactive dots are light gray
 * - Positioned absolutely at bottom center
 *
 * @param total - Total number of screens in carousel
 * @param current - Current screen index (0-based)
 */
export function ProgressIndicator({ total, current }: ProgressIndicatorProps) {
  if (total <= 1) {
    // Don't show indicator for single screen
    return null;
  }

  return (
    <View style={styles.container} testID="progress-indicator">
      {Array.from({ length: total }).map((_, index) => (
        <View
          key={index}
          testID={`progress-dot-${index}`}
          style={[
            styles.dot,
            index === current ? styles.dotActive : styles.dotInactive,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: '#000000',
  },
  dotInactive: {
    backgroundColor: '#D1D5DB',
  },
});
