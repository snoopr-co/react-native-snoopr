import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ShapeElement } from '../types/elements';

interface ShapeRendererProps {
  element: ShapeElement;
}

/**
 * ShapeRenderer - Renders shape elements (rectangles and ellipses)
 *
 * Supports:
 * - Responsive scaling (position, size, border radius, and stroke width scale with screen size)
 * - Precise positioning (x, y, width, height)
 * - Shape types (rectangle, ellipse)
 * - Fill color
 * - Stroke (border) with width and color
 * - Border radius for rectangles
 * - Opacity
 * - Hidden state
 *
 * Note: Ellipses are created by using large border radius on a View
 */
export function ShapeRenderer({ element }: ShapeRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  // Calculate border radius based on shape type
  // Use scaled dimensions for ellipse calculation
  let borderRadius: number;
  if (element.shape === 'ellipse') {
    // For ellipse, use half of the larger dimension to create rounded effect
    borderRadius = Math.max(scaled.width, scaled.height) / 2;
  } else {
    // For rectangle, use scaled borderRadius or default to 0
    borderRadius = scaled.borderRadius ?? 0;
  }

  const { resolveColor } = usePropertyResolver();
  const strokeColor = resolveColor(element, 'strokeColor', element.strokeColor);

  const style: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    backgroundColor: element.fill,
    borderWidth: scaled.strokeWidth,
    borderColor: strokeColor,
    borderRadius,
  };

  return <View testID={`shape-renderer-${element.id}`} style={style} />;
}
