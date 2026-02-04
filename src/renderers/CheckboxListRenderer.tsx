import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle, ScrollView } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { CheckboxListElement } from '../types/elements';

interface CheckboxListRendererProps {
  element: CheckboxListElement;
  onSelectionChange?: (elementName: string, values: string[]) => void;
}

/**
 * CheckboxListRenderer - Renders a list with checkboxes for multi-select
 *
 * Supports:
 * - Multi-select with checkboxes
 * - Icons and labels
 * - Customizable styling
 */
export function CheckboxListRenderer({ element, onSelectionChange }: CheckboxListRendererProps) {
  const scaled = useScaledElement(element);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleItemPress = useCallback(
    (itemId: string, _itemValue: string) => {
      setSelectedIds((prev) => {
        const newSet = new Set(prev);

        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }

        const selectedValues = element.items
          .filter((item) => newSet.has(item.id))
          .map((item) => item.value);
        onSelectionChange?.(element.name, selectedValues);

        return newSet;
      });
    },
    [element.items, element.name, onSelectionChange]
  );

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const itemGap = element.itemGap * scaleFactor;
  const itemPadding = element.itemPadding * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;
  const checkboxSize = labelFontSize * 1.4;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
  };

  const { resolveColor, resolveBackgroundColor } = usePropertyResolver();

  // Resolve colors
  const itemBackgroundColor = resolveBackgroundColor(
    element as any,
    element.itemBackgroundColor
  );
  const itemBackgroundColorSelected = resolveBackgroundColor(
    element as any,
    element.itemBackgroundColorSelected
  );
  const checkboxColor = resolveColor(element as any, 'checkboxColor', element.checkboxColor);
  const checkboxColorChecked = resolveColor(
    element as any,
    'checkboxColorChecked',
    element.checkboxColorChecked
  );
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  return (
    <View style={containerStyle}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {element.items.map((item, index) => {
          const isSelected = selectedIds.has(item.id);
          const isLast = index === element.items.length - 1;

          const itemStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            padding: itemPadding,
            backgroundColor: isSelected
              ? itemBackgroundColorSelected
              : itemBackgroundColor,
            borderRadius: itemPadding / 2,
            marginBottom: isLast ? 0 : itemGap,
          };

          const labelStyle: TextStyle = {
            flex: 1,
            fontSize: labelFontSize,
            color: labelColor,
            marginLeft: itemPadding / 2,
          };

          const checkboxStyle: ViewStyle = {
            width: checkboxSize,
            height: checkboxSize,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: isSelected ? checkboxColorChecked : checkboxColor,
            backgroundColor: isSelected ? checkboxColorChecked : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          };

          return (
            <TouchableOpacity
              key={item.id}
              style={itemStyle}
              onPress={() => handleItemPress(item.id, item.value)}
              activeOpacity={0.7}
            >
              <View style={checkboxStyle}>
                {isSelected && (
                  <Text style={{ color: '#fff', fontSize: checkboxSize * 0.6, fontWeight: '700' }}>
                    ✓
                  </Text>
                )}
              </View>
              {item.icon && (
                <Text style={{ fontSize: labelFontSize, marginLeft: itemPadding / 2 }}>
                  {item.icon}
                </Text>
              )}
              <Text style={labelStyle}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
