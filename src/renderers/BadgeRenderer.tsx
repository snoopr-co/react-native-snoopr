import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { BadgeElement } from '../types/elements';

interface BadgeRendererProps {
  element: BadgeElement;
}

/**
 * BadgeRenderer - Renders a pill-shaped badge with text
 *
 * Supports:
 * - Customizable background and text colors
 * - Font size and weight
 * - Padding and border radius
 */
export function BadgeRenderer({ element }: BadgeRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const fontSize = element.fontSize * scaleFactor;
  const paddingX = element.paddingX * scaleFactor;
  const paddingY = element.paddingY * scaleFactor;
  const borderRadius = element.borderRadius * scaleFactor;

  const { resolveColor, resolveBackgroundColor } = usePropertyResolver();
  const backgroundColor = resolveBackgroundColor(element, element.backgroundColor);
  const textColor = resolveColor(element, 'textColor', element.textColor);

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    minWidth: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    backgroundColor: backgroundColor,
    borderRadius,
    paddingHorizontal: paddingX,
    paddingVertical: paddingY,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  };

  const textStyle: TextStyle = {
    fontSize,
    fontWeight: String(element.fontWeight) as TextStyle['fontWeight'],
    color: textColor,
  };

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>{element.text}</Text>
    </View>
  );
}
