import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ButtonElement, ButtonAction } from '../types/elements';

interface ButtonRendererProps {
  element: ButtonElement;
  onPress: (action: ButtonAction) => void;
}

/**
 * ButtonRenderer - Renders interactive button elements
 *
 * Supports:
 * - Responsive scaling (position, size, font size, and border radius scale with screen size)
 * - Precise positioning (x, y, width, height)
 * - Background color and border radius
 * - Text color and font size
 * - Opacity and active opacity
 * - Action types (next, dismiss)
 * - Hidden state
 */
export function ButtonRenderer({ element, onPress }: ButtonRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  // Resolve colors
  const { resolveColor, resolveBackgroundColor } = usePropertyResolver();
  const backgroundColor = resolveBackgroundColor(element, element.backgroundColor || 'transparent');
  const textColor = resolveColor(element, 'textColor', element.textColor || '#FFFFFF');

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    backgroundColor: backgroundColor,
    borderRadius: scaled.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
  };

  const textStyle: TextStyle = {
    fontSize: scaled.fontSize,
    color: textColor,
    fontWeight: '600',
  };

  return (
    <TouchableOpacity
      testID={`button-renderer-${element.id}`}
      style={containerStyle}
      onPress={() => onPress(element.action)}
      activeOpacity={0.7}
    >
      <Text style={textStyle}>{element.label}</Text>
    </TouchableOpacity>
  );
}
