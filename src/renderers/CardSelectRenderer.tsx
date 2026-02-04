import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { CardSelectElement } from '../types/elements';

interface CardSelectRendererProps {
  element: CardSelectElement;
  onSelectionChange?: (elementName: string, values: string[]) => void;
}

/**
 * CardSelectRenderer - Renders horizontal cards with icon and text for selection
 *
 * Supports:
 * - Single and multi-select modes
 * - Grid layout with configurable columns
 * - Icons and labels
 * - Customizable styling
 */
export function CardSelectRenderer({ element, onSelectionChange }: CardSelectRendererProps) {
  const scaled = useScaledElement(element);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleCardPress = useCallback(
    (itemId: string, _itemValue: string) => {
      setSelectedIds((prev) => {
        const newSet = new Set(prev);

        if (element.selectionMode === 'single') {
          newSet.clear();
          newSet.add(itemId);
        } else {
          if (newSet.has(itemId)) {
            newSet.delete(itemId);
          } else {
            newSet.add(itemId);
          }
        }

        const selectedValues = element.items
          .filter((item) => newSet.has(item.id))
          .map((item) => item.value);
        onSelectionChange?.(element.name, selectedValues);

        return newSet;
      });
    },
    [element.selectionMode, element.items, element.name, onSelectionChange]
  );

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const gap = element.gap * scaleFactor;
  const cardBorderRadius = element.cardBorderRadius * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;
  const iconSize = element.iconSize * scaleFactor;

  const cardWidth = (scaled.width - gap * (element.columns - 1)) / element.columns;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    flexDirection: 'row',
    flexWrap: 'wrap',
  };

  const { resolveColor, resolveBackgroundColor } = usePropertyResolver();

  // Resolve collection colors
  const cardBackgroundColor = resolveBackgroundColor(
    element as any,
    element.cardBackgroundColor
  );
  const cardBackgroundColorSelected = resolveBackgroundColor(
    element as any,
    element.cardBackgroundColorSelected ?? '#e0e7ff'
  );
  const cardBorderColor = resolveColor(
    element as any,
    'cardBorderColor',
    element.cardBorderColor
  );
  const cardBorderColorSelected = resolveColor(
    element as any,
    'cardBorderColorSelected',
    element.cardBorderColorSelected
  );
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  return (
    <View style={containerStyle}>
      {element.items.map((item, index) => {
        const isSelected = selectedIds.has(item.id);
        const row = Math.floor(index / element.columns);
        const col = index % element.columns;

        const cardStyle: ViewStyle = {
          width: cardWidth,
          aspectRatio: 1,
          borderRadius: cardBorderRadius,
          backgroundColor: isSelected
            ? cardBackgroundColorSelected
            : cardBackgroundColor,
          borderWidth: 1,
          borderColor: isSelected
            ? cardBorderColorSelected
            : cardBorderColor,
          marginLeft: col > 0 ? gap : 0,
          marginTop: row > 0 ? gap : 0,
          alignItems: 'center',
          justifyContent: 'center',
          padding: gap,
        };

        const iconStyle: TextStyle = {
          fontSize: iconSize,
          marginBottom: gap / 2,
        };

        const labelStyle: TextStyle = {
          fontSize: labelFontSize,
          color: labelColor,
          textAlign: 'center',
        };

        return (
          <TouchableOpacity
            key={item.id}
            style={cardStyle}
            onPress={() => handleCardPress(item.id, item.value)}
            activeOpacity={0.7}
          >
            {item.icon && <Text style={iconStyle}>{item.icon}</Text>}
            <Text style={labelStyle} numberOfLines={2}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
