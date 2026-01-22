import React from 'react';
import { Image, ImageStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import type { ImageElement } from '../types/elements';

interface ImageRendererProps {
  element: ImageElement;
}

/**
 * ImageRenderer - Renders image elements
 *
 * Supports:
 * - Responsive scaling (position, size, and border radius scale with screen size)
 * - Precise positioning (x, y, width, height)
 * - Image source (remote URLs)
 * - Object fit (cover, contain, fill)
 * - Border radius
 * - Opacity
 * - Accessibility (alt text)
 * - Hidden state
 */
export function ImageRenderer({ element }: ImageRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  // Convert CSS objectFit to React Native resizeMode
  const resizeMode = element.objectFit === 'fill' ? 'stretch' : element.objectFit;

  const style: ImageStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    borderRadius: scaled.borderRadius,
  };

  return (
    <Image
      testID={`image-renderer-${element.id}`}
      source={{ uri: element.src }}
      style={style}
      resizeMode={resizeMode}
      accessible={true}
      accessibilityLabel={element.alt}
    />
  );
}
