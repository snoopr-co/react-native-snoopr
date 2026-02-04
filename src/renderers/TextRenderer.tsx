import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { useFontResolver } from '../hooks/useFontResolver';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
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
  const font = useFontResolver(element);

  if (element.hidden) {
    return null;
  }

  const fontSize = scaled.fontSize ?? 16;
  const lineHeight = element.lineHeight ?? 1.2;

  // Resolve color using theme aware resolver
  const { resolveColor } = usePropertyResolver();
  const color = resolveColor(element, 'color', element.color || '#000000');

  const style: TextStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    minHeight: scaled.height, // Allow text to expand vertically if needed
    opacity: element.opacity,
    fontSize: fontSize,
    fontFamily: font.fontFamily,
    fontWeight: String(font.fontWeight) as TextStyle['fontWeight'],
    lineHeight: font.lineHeight ? fontSize * font.lineHeight : lineHeight * fontSize,
    letterSpacing: scaled.letterSpacing ?? font.letterSpacing,
    textAlign: element.textAlign,
    color: color,
  };

  return <Text style={style}>{element.content}</Text>;
}
