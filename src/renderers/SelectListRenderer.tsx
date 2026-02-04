import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle, ScrollView } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { SelectListElement } from '../types/elements';

interface SelectListRendererProps {
  element: SelectListElement;
  onSelectionChange?: (elementName: string, values: string[]) => void;
}

/**
 * SelectListRenderer - Renders a vertical list of selectable options
 *
 * Supports:
 * - Single and multi-select modes
 * - Min/max selection constraints
 * - Customizable styling
 * - Optional checkboxes
 * - Secondary labels
 * - Icons
 */
export function SelectListRenderer({ element, onSelectionChange }: SelectListRendererProps) {
  const scaled = useScaledElement(element);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleItemPress = useCallback(
    (itemId: string, _itemValue: string) => {
      setSelectedIds((prev) => {
        const newSet = new Set(prev);

        if (element.selectionMode === 'single') {
          newSet.clear();
          newSet.add(itemId);
        } else {
          if (newSet.has(itemId)) {
            // Check min selections
            if (element.minSelections && newSet.size <= element.minSelections) {
              return prev;
            }
            newSet.delete(itemId);
          } else {
            // Check max selections
            if (element.maxSelections && newSet.size >= element.maxSelections) {
              return prev;
            }
            newSet.add(itemId);
          }
        }

        // Notify parent of selection change
        const selectedValues = element.items
          .filter((item) => newSet.has(item.id))
          .map((item) => item.value);
        onSelectionChange?.(element.name, selectedValues);

        return newSet;
      });
    },
    [element.selectionMode, element.minSelections, element.maxSelections, element.items, element.name, onSelectionChange]
  );

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const itemGap = element.itemGap * scaleFactor;
  const itemPadding = element.itemPadding * scaleFactor;
  const itemBorderRadius = element.itemBorderRadius * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;
  const secondaryLabelFontSize = (element.secondaryLabelFontSize ?? 12) * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
  };

  const { resolveColor, resolveBackgroundColor, resolve: resolveProp } = usePropertyResolver();

  // Resolve collection colors
  const itemBackgroundColor = resolveBackgroundColor(
    element as any,
    element.itemBackgroundColor
  ) as string;
  const itemBackgroundColorSelected = resolveProp(
    element as any,
    'itemBackgroundColorSelected',
    element.itemBackgroundColorSelected
  ) as string;
  const itemBorderColor = resolveColor(
    element as any,
    'itemBorderColor',
    element.itemBorderColor
  );
  const itemBorderColorSelected = resolveColor(
    element as any,
    'itemBorderColorSelected',
    element.itemBorderColorSelected
  );
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);
  const secondaryLabelColor = resolveColor(
    element as any,
    'secondaryLabelColor',
    element.secondaryLabelColor ?? '#a1a1aa'
  );
  const checkboxColor = resolveColor(
    element as any,
    'checkboxColor',
    element.checkboxColor ?? itemBorderColorSelected
  );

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
            borderRadius: itemBorderRadius,
            backgroundColor: isSelected
              ? itemBackgroundColorSelected
              : itemBackgroundColor,
            borderWidth: 1,
            borderColor: isSelected
              ? itemBorderColorSelected
              : itemBorderColor,
            marginBottom: isLast ? 0 : itemGap,
          };

          const labelStyle: TextStyle = {
            flex: 1,
            fontSize: labelFontSize,
            fontWeight: String(element.labelFontWeight) as TextStyle['fontWeight'],
            color: labelColor,
          };

          const secondaryLabelStyle: TextStyle = {
            fontSize: secondaryLabelFontSize,
            color: secondaryLabelColor,
            marginTop: 2,
          };

          return (
            <TouchableOpacity
              key={item.id}
              style={itemStyle}
              onPress={() => handleItemPress(item.id, item.value)}
              activeOpacity={0.7}
            >
              {item.icon && (
                <Text style={{ fontSize: labelFontSize, marginRight: itemPadding / 2 }}>
                  {item.icon}
                </Text>
              )}
              <View style={{ flex: 1 }}>
                <Text style={labelStyle}>{item.label}</Text>
                {item.secondaryLabel && (
                  <Text style={secondaryLabelStyle}>{item.secondaryLabel}</Text>
                )}
              </View>
              {element.showCheckbox && (
                <View
                  style={{
                    width: labelFontSize * 1.2,
                    height: labelFontSize * 1.2,
                    borderRadius: 4,
                    borderWidth: 2,
                    borderColor: isSelected
                      ? checkboxColor
                      : itemBorderColor,
                    backgroundColor: isSelected
                      ? checkboxColor
                      : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isSelected && (
                    <Text style={{ color: '#fff', fontSize: labelFontSize * 0.8 }}>✓</Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
