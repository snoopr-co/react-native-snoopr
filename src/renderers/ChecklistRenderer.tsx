import React from 'react';
import { View, Text, ViewStyle, TextStyle, ScrollView } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ChecklistElement } from '../types/elements';

interface ChecklistRendererProps {
  element: ChecklistElement;
}

/**
 * ChecklistRenderer - Renders a list with status indicators
 *
 * Supports:
 * - Three status types: completed, failed, pending
 * - Status icons (checkmark, X, circle)
 * - Optional strikethrough for completed items
 * - Customizable colors and styling
 */
export function ChecklistRenderer({ element }: ChecklistRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const itemGap = element.itemGap * scaleFactor;
  const labelFontSize = element.labelFontSize * scaleFactor;
  const iconSize = labelFontSize * 1.4;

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
  const completedColor = resolveColor(element as any, 'completedColor', element.completedColor);
  const failedColor = resolveColor(element as any, 'failedColor', element.failedColor);
  const pendingColor = resolveColor(element as any, 'pendingColor', element.pendingColor);
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);

  const getStatusColor = (status: 'completed' | 'failed' | 'pending') => {
    switch (status) {
      case 'completed':
        return completedColor;
      case 'failed':
        return failedColor;
      case 'pending':
        return pendingColor;
    }
  };

  const getStatusIcon = (status: 'completed' | 'failed' | 'pending') => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'failed':
        return '✕';
      case 'pending':
        return '○';
    }
  };

  return (
    <View style={containerStyle}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {element.items.map((item, index) => {
          const isLast = index === element.items.length - 1;
          const statusColor = getStatusColor(item.status);
          const statusIcon = getStatusIcon(item.status);

          const itemStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: isLast ? 0 : itemGap,
          };

          const iconContainerStyle: ViewStyle = {
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize / 2,
            backgroundColor:
              item.status === 'pending' ? 'transparent' : statusColor,
            borderWidth: item.status === 'pending' ? 2 : 0,
            borderColor: statusColor,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: itemGap,
          };

          const iconStyle: TextStyle = {
            fontSize: iconSize * 0.6,
            fontWeight: '700',
            color: item.status === 'pending' ? statusColor : '#fff',
          };

          const labelStyle: TextStyle = {
            fontSize: labelFontSize,
            color: labelColor,
            flex: 1,
            textDecorationLine:
              element.showStrikethrough && item.status === 'completed'
                ? 'line-through'
                : 'none',
            opacity: item.status === 'completed' ? 0.7 : 1,
          };

          return (
            <View key={item.id} style={itemStyle}>
              <View style={iconContainerStyle}>
                <Text style={iconStyle}>{statusIcon}</Text>
              </View>
              <Text style={labelStyle}>{item.label}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
