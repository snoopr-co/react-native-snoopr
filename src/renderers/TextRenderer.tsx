import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import type { TextElement } from '../types/elements';

interface TextRendererProps {
  element: TextElement;
}

/**
 * TextRenderer - Renders text elements with typography
 *
 * Supports:
 * - Responsive scaling (position, size, and fonts scale with screen size)
 * - Precise positioning (x, y, width, height)
 * - Typography (font family, size, weight, line height, letter spacing)
 * - Text alignment (left, center, right)
 * - Color and opacity
 * - Hidden state
 * - Expandable text (uses minHeight to allow text to grow if content is longer)
 */
export function TextRenderer({ element }: TextRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const fontSize = scaled.fontSize ?? 16;
  const lineHeight = element.lineHeight ?? 1.2;

  const style: TextStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    minHeight: scaled.height, // Allow text to expand vertically if needed
    opacity: element.opacity,
    fontSize,
    fontFamily: element.fontFamily,
    fontWeight: element.fontWeight ? String(element.fontWeight) as TextStyle['fontWeight'] : undefined,
    lineHeight: lineHeight * fontSize,
    letterSpacing: scaled.letterSpacing,
    textAlign: element.textAlign,
    color: element.color,
  };

  return <Text style={style}>{element.content}</Text>;
}
