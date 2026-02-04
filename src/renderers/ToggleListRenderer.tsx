import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle, ScrollView } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ToggleListElement } from '../types/elements';

interface ToggleListRendererProps {
  element: ToggleListElement;
  onToggleChange?: (elementName: string, values: Record<string, boolean>) => void;
}

/**
 * ToggleListRenderer - Renders a list of toggles with icons
 *
 * Supports:
 * - Multiple toggles in a list
 * - Icons and labels for each item
 * - Individual default values
 * - Customizable styling
 */
export function ToggleListRenderer({ element, onToggleChange }: ToggleListRendererProps) {
  const scaled = useScaledElement(element);
  const [toggleStates, setToggleStates] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    element.items.forEach((item) => {
      initial[item.id] = item.defaultValue;
    });
    return initial;
  });

  const handleToggle = useCallback(
    (itemId: string) => {
      setToggleStates((prev) => {
        const newStates = { ...prev, [itemId]: !prev[itemId] };
        onToggleChange?.(element.name, newStates);
        return newStates;
      });
    },
    [element.name, onToggleChange]
  );

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const itemGap = element.itemGap * scaleFactor;
  const itemPadding = element.itemPadding * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;

  // Toggle track dimensions
  const trackWidth = 48 * scaleFactor;
  const trackHeight = 26 * scaleFactor;
  const thumbSize = 22 * scaleFactor;
  const thumbOffset = 2 * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
  };

  const { resolveColor } = usePropertyResolver();

  // Resolve colors
  const trackColorOn = resolveColor(element as any, 'trackColorOn', element.trackColorOn);
  const trackColorOff = resolveColor(element as any, 'trackColorOff', element.trackColorOff);
  const thumbColor = resolveColor(element as any, 'thumbColor', element.thumbColor);
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  return (
    <View style={containerStyle}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {element.items.map((item, index) => {
          const isOn = toggleStates[item.id] ?? item.defaultValue;
          const isLast = index === element.items.length - 1;

          const itemStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            padding: itemPadding,
            marginBottom: isLast ? 0 : itemGap,
          };

          const labelStyle: TextStyle = {
            flex: 1,
            fontSize: labelFontSize,
            color: labelColor,
            marginLeft: item.icon ? itemPadding / 2 : 0,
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
            <View key={item.id} style={itemStyle}>
              {item.icon && (
                <Text style={{ fontSize: labelFontSize }}>{item.icon}</Text>
              )}
              <Text style={labelStyle}>{item.label}</Text>
              <TouchableOpacity onPress={() => handleToggle(item.id)} activeOpacity={0.8}>
                <View style={trackStyle}>
                  <View style={thumbStyle} />
                </View>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
