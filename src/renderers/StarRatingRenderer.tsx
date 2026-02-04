import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { StarRatingElement } from '../types/elements';

interface StarRatingRendererProps {
  element: StarRatingElement;
}

/**
 * StarRatingRenderer - Renders a star rating display (read-only)
 *
 * Supports:
 * - Configurable max stars
 * - Fractional ratings (partially filled stars)
 * - Customizable star size, gap, and colors
 */
export function StarRatingRenderer({ element }: StarRatingRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const starSize = element.starSize * scaleFactor;
  const starGap = element.starGap * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    flexDirection: 'row',
    alignItems: 'center',
  };

  const { resolveColor } = usePropertyResolver();

  // Resolve colors
  const filledColor = resolveColor(element as any, 'filledColor', element.filledColor);
  const emptyColor = resolveColor(element as any, 'emptyColor', element.emptyColor);

  const renderStar = (index: number) => {
    const fillPercentage = Math.min(1, Math.max(0, element.rating - index));
    const isFilled = fillPercentage >= 1;
    const isEmpty = fillPercentage <= 0;

    const starContainerStyle: ViewStyle = {
      width: starSize,
      height: starSize,
      marginRight: index < element.maxStars - 1 ? starGap : 0,
      position: 'relative',
      justifyContent: 'center',
      alignItems: 'center',
    };

    const starTextStyle: TextStyle = {
      fontSize: starSize * 0.9,
      position: 'absolute',
    };

    if (isFilled) {
      return (
        <View key={index} style={starContainerStyle}>
          <Text style={[starTextStyle, { color: filledColor }]}>★</Text>
        </View>
      );
    }

    if (isEmpty) {
      return (
        <View key={index} style={starContainerStyle}>
          <Text style={[starTextStyle, { color: emptyColor }]}>★</Text>
        </View>
      );
    }

    // Partial fill - show both with clipping
    return (
      <View key={index} style={starContainerStyle}>
        {/* Empty star as background */}
        <Text style={[starTextStyle, { color: emptyColor }]}>★</Text>
        {/* Filled star clipped to fillPercentage */}
        <View
          style={{
            position: 'absolute',
            width: `${fillPercentage * 100}%`,
            height: '100%',
            overflow: 'hidden',
            justifyContent: 'center',
          }}
        >
          <Text style={[starTextStyle, { color: filledColor }]}>★</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={containerStyle}>
      {Array.from({ length: element.maxStars }).map((_, index) => renderStar(index))}
    </View>
  );
}
