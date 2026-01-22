import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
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
 * - Multiple action types (next, previous, dismiss, url, deeplink)
 * - Hidden state
 */
export function ButtonRenderer({ element, onPress }: ButtonRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    backgroundColor: element.backgroundColor,
    borderRadius: scaled.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
  };

  const textStyle: TextStyle = {
    fontSize: scaled.fontSize,
    color: element.textColor,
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
