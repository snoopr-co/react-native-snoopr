import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { BubblePickerElement } from '../types/elements';

interface BubblePickerRendererProps {
  element: BubblePickerElement;
  onSelectionChange?: (elementName: string, values: string[]) => void;
}

type SelectionState = 'unselected' | 'selected' | 'priority';

/**
 * BubblePickerRenderer - Renders circular bubbles in an organic layout
 *
 * Supports:
 * - Single, multi, and priority selection modes
 * - Priority mode has 3 states: unselected, selected, priority
 * - Max selections constraint
 * - Customizable bubble styling
 */
export function BubblePickerRenderer({ element, onSelectionChange }: BubblePickerRendererProps) {
  const scaled = useScaledElement(element);
  const [selections, setSelections] = useState<Map<string, SelectionState>>(new Map());

  const handleBubblePress = useCallback(
    (itemId: string, _itemValue: string) => {
      setSelections((prev) => {
        const newMap = new Map(prev);
        const currentState = newMap.get(itemId) ?? 'unselected';

        if (element.selectionMode === 'single') {
          newMap.clear();
          newMap.set(itemId, 'selected');
        } else if (element.selectionMode === 'priority') {
          // Cycle through: unselected -> selected -> priority -> unselected
          if (currentState === 'unselected') {
            const selectedCount = Array.from(newMap.values()).filter(
              (s) => s !== 'unselected'
            ).length;
            if (element.maxSelections && selectedCount >= element.maxSelections) {
              return prev;
            }
            newMap.set(itemId, 'selected');
          } else if (currentState === 'selected') {
            newMap.set(itemId, 'priority');
          } else {
            newMap.delete(itemId);
          }
        } else {
          // Multi-select
          if (currentState === 'unselected') {
            const selectedCount = Array.from(newMap.values()).filter(
              (s) => s !== 'unselected'
            ).length;
            if (element.maxSelections && selectedCount >= element.maxSelections) {
              return prev;
            }
            newMap.set(itemId, 'selected');
          } else {
            newMap.delete(itemId);
          }
        }

        // Notify parent of selection change
        const selectedValues = element.items
          .filter((item) => {
            const state = newMap.get(item.id);
            return state === 'selected' || state === 'priority';
          })
          .map((item) => item.value);
        onSelectionChange?.(element.name, selectedValues);

        return newMap;
      });
    },
    [element.selectionMode, element.maxSelections, element.items, element.name, onSelectionChange]
  );

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const bubbleSize = element.bubbleSize * scaleFactor;
  const bubbleGap = element.bubbleGap * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'center',
  };

  const { resolveColor, resolveBackgroundColor } = usePropertyResolver();

  // Resolve colors
  const bubbleBackgroundColor = resolveBackgroundColor(
    element as any,
    element.bubbleBackgroundColor
  );
  const bubbleBackgroundColorSelected = resolveBackgroundColor(
    element as any,
    element.bubbleBackgroundColorSelected
  );
  const bubbleBackgroundColorPriority = resolveBackgroundColor(
    element as any,
    element.bubbleBackgroundColorPriority
  );
  const bubbleBorderColor = resolveColor(
    element as any,
    'bubbleBorderColor',
    element.bubbleBorderColor
  );
  const bubbleBorderColorSelected = resolveColor(
    element as any,
    'bubbleBorderColorSelected',
    element.bubbleBorderColorSelected
  );
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  return (
    <View style={containerStyle}>
      {element.items.map((item) => {
        const state = selections.get(item.id) ?? 'unselected';
        const isSelected = state === 'selected';
        const isPriority = state === 'priority';

        let backgroundColor = bubbleBackgroundColor;
        let borderColor = bubbleBorderColor;

        if (isPriority && bubbleBackgroundColorPriority) {
          backgroundColor = bubbleBackgroundColorPriority;
          borderColor = bubbleBorderColorSelected;
        } else if (isSelected) {
          backgroundColor = bubbleBackgroundColorSelected;
          borderColor = bubbleBorderColorSelected;
        }

        const bubbleStyle: ViewStyle = {
          width: bubbleSize,
          height: bubbleSize,
          borderRadius: bubbleSize / 2,
          backgroundColor,
          borderWidth: 2,
          borderColor,
          alignItems: 'center',
          justifyContent: 'center',
          margin: bubbleGap / 2,
        };

        const labelStyle: TextStyle = {
          fontSize: labelFontSize,
          color: labelColor,
          textAlign: 'center',
        };

        return (
          <TouchableOpacity
            key={item.id}
            style={bubbleStyle}
            onPress={() => handleBubblePress(item.id, item.value)}
            activeOpacity={0.7}
          >
            <Text style={labelStyle} numberOfLines={2}>
              {item.label}
            </Text>
            {isPriority && (
              <View
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: bubbleBorderColorSelected,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>★</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
