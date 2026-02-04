import React, { useState, useCallback } from 'react';
import { View, Image, TouchableOpacity, ViewStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ImageSelectGridElement } from '../types/elements';

interface ImageSelectGridRendererProps {
  element: ImageSelectGridElement;
  onSelectionChange?: (elementName: string, values: string[]) => void;
}

/**
 * ImageSelectGridRenderer - Renders a grid of selectable images
 *
 * Supports:
 * - Single and multi-select modes
 * - Grid layout with configurable columns
 * - Selection indicators (checkmark, border, or both)
 * - Overlay on selection
 */
export function ImageSelectGridRenderer({ element, onSelectionChange }: ImageSelectGridRendererProps) {
  const scaled = useScaledElement(element);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleImagePress = useCallback(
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
  const borderRadius = element.borderRadius * scaleFactor;
  const selectedBorderWidth = element.selectedBorderWidth * scaleFactor;

  const itemWidth = (scaled.width - gap * (element.columns - 1)) / element.columns;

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

  // Resolve colors
  const selectedBorderColor = resolveColor(
    element as any,
    'selectedBorderColor',
    element.selectedBorderColor
  );
  const selectedOverlayColor = resolveBackgroundColor(
    element as any,
    element.selectedOverlayColor
  ) as string;

  return (
    <View style={containerStyle}>
      {element.items.map((item, index) => {
        const isSelected = selectedIds.has(item.id);
        const row = Math.floor(index / element.columns);
        const col = index % element.columns;

        const showBorder =
          isSelected &&
          (element.selectedIndicator === 'border' || element.selectedIndicator === 'both');
        const showCheckmark =
          isSelected &&
          (element.selectedIndicator === 'checkmark' || element.selectedIndicator === 'both');

        const itemStyle: ViewStyle = {
          width: itemWidth,
          aspectRatio: 1,
          marginLeft: col > 0 ? gap : 0,
          marginTop: row > 0 ? gap : 0,
          borderRadius,
          overflow: 'hidden',
          borderWidth: showBorder ? selectedBorderWidth : 0,
          borderColor: selectedBorderColor,
        };

        return (
          <TouchableOpacity
            key={item.id}
            style={itemStyle}
            onPress={() => handleImagePress(item.id, item.value)}
            activeOpacity={0.8}
          >
            {item.src ? (
              <Image
                source={{ uri: item.src }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#27273a',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              />
            )}
            {isSelected && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: selectedOverlayColor,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {showCheckmark && (
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: selectedBorderColor,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 12,
                        height: 6,
                        borderLeftWidth: 2,
                        borderBottomWidth: 2,
                        borderColor: '#fff',
                        transform: [{ rotate: '-45deg' }, { translateY: -2 }],
                      }}
                    />
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
