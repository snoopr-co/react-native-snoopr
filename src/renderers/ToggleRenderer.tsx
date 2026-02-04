import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ToggleElement } from '../types/elements';

interface ToggleRendererProps {
  element: ToggleElement;
  onToggleChange?: (elementName: string, values: Record<string, boolean>) => void;
}

/**
 * ToggleRenderer - Renders a single toggle switch with label
 *
 * Supports:
 * - Default value
 * - Three sizes: small, medium, large
 * - Customizable track and thumb colors
 */
export function ToggleRenderer({ element, onToggleChange }: ToggleRendererProps) {
  const scaled = useScaledElement(element);
  const [isOn, setIsOn] = useState(element.defaultValue);

  const handleToggle = useCallback(() => {
    setIsOn((prev) => {
      const newValue = !prev;
      onToggleChange?.(element.name, { [element.name]: newValue });
      return newValue;
    });
  }, [element.name, onToggleChange]);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const labelFontSize = element.labelFontSize * scaleFactor;

  // Toggle sizes
  const sizes = {
    small: { track: { width: 36, height: 20 }, thumb: 16 },
    medium: { track: { width: 48, height: 26 }, thumb: 22 },
    large: { track: { width: 60, height: 32 }, thumb: 28 },
  };

  const size = sizes[element.toggleSize] || sizes.medium;
  const trackWidth = size.track.width * scaleFactor;
  const trackHeight = size.track.height * scaleFactor;
  const thumbSize = size.thumb * scaleFactor;
  const thumbOffset = 2 * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  };

  const { resolveColor } = usePropertyResolver();

  // Resolve colors
  const trackColorOn = resolveColor(element as any, 'trackColorOn', element.trackColorOn);
  const trackColorOff = resolveColor(element as any, 'trackColorOff', element.trackColorOff);
  const thumbColor = resolveColor(element as any, 'thumbColor', element.thumbColor);
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  const labelStyle: TextStyle = {
    fontSize: labelFontSize,
    color: labelColor,
    flex: 1,
  };

  const trackStyle: ViewStyle = {
    width: trackWidth,
    height: trackHeight,
    borderRadius: trackHeight / 2,
    backgroundColor: isOn ? trackColorOn : trackColorOff,
    justifyContent: 'center',
    padding: thumbOffset,
  };

  const thumbStyle: ViewStyle = {
    width: thumbSize,
    height: thumbSize,
    borderRadius: thumbSize / 2,
    backgroundColor: thumbColor,
    alignSelf: isOn ? 'flex-end' : 'flex-start',
  };

  return (
    <View style={containerStyle}>
      <Text style={labelStyle}>{element.label}</Text>
      <TouchableOpacity onPress={handleToggle} activeOpacity={0.8}>
        <View style={trackStyle}>
          <View style={thumbStyle} />
        </View>
      </TouchableOpacity>
    </View>
  );
}
