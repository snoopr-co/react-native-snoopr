import React from 'react';
import { View, Text, ViewStyle, TextStyle, ScrollView } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { TimelineElement } from '../types/elements';

interface TimelineRendererProps {
  element: TimelineElement;
}

/**
 * TimelineRenderer - Renders vertical connected nodes for steps/progress
 *
 * Supports:
 * - Three status types: completed, current, upcoming
 * - Icons for each item
 * - Title and description
 * - Connecting lines between nodes
 */
export function TimelineRenderer({ element }: TimelineRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const nodeSize = element.nodeSize * scaleFactor;
  const lineWidth = element.lineWidth * scaleFactor;
  const titleFontSize = element.titleFontSize * scaleFactor;
  const descriptionFontSize = element.descriptionFontSize * scaleFactor;
  const itemGap = 24 * scaleFactor;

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
  const currentColor = resolveColor(element as any, 'currentColor', element.currentColor);
  const upcomingColor = resolveColor(element as any, 'upcomingColor', element.upcomingColor);
  const titleColor = resolveColor(element, 'titleColor', element.titleColor);
  const descriptionColor = resolveColor(element as any, 'descriptionColor', element.descriptionColor);

  const getStatusColor = (status: 'completed' | 'current' | 'upcoming') => {
    switch (status) {
      case 'completed':
        return completedColor;
      case 'current':
        return currentColor;
      case 'upcoming':
        return upcomingColor;
    }
  };

  return (
    <View style={containerStyle}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {element.items.map((item, index) => {
          const isLast = index === element.items.length - 1;
          const statusColor = getStatusColor(item.status);

          const itemStyle: ViewStyle = {
            flexDirection: 'row',
            marginBottom: isLast ? 0 : itemGap,
          };

          const nodeContainerStyle: ViewStyle = {
            width: nodeSize,
            alignItems: 'center',
          };

          const nodeStyle: ViewStyle = {
            width: nodeSize,
            height: nodeSize,
            borderRadius: nodeSize / 2,
            backgroundColor: statusColor,
            alignItems: 'center',
            justifyContent: 'center',
          };

          const lineStyle: ViewStyle = {
            width: lineWidth,
            flex: 1,
            backgroundColor: isLast
              ? 'transparent'
              : element.items[index + 1]?.status === 'upcoming'
              ? upcomingColor
              : statusColor,
            marginTop: 4,
          };

          const contentStyle: ViewStyle = {
            flex: 1,
            marginLeft: nodeSize / 2,
            paddingBottom: isLast ? 0 : itemGap / 2,
          };

          const titleStyle: TextStyle = {
            fontSize: titleFontSize,
            fontWeight: '600',
            color: titleColor,
            marginBottom: item.description ? 4 : 0,
          };

          const descriptionStyle: TextStyle = {
            fontSize: descriptionFontSize,
            color: descriptionColor,
            lineHeight: descriptionFontSize * 1.4,
          };

          return (
            <View key={item.id} style={itemStyle}>
              <View style={nodeContainerStyle}>
                <View style={nodeStyle}>
                  {item.icon ? (
                    <Text style={{ fontSize: nodeSize * 0.5 }}>{item.icon}</Text>
                  ) : item.status === 'completed' ? (
                    <Text style={{ color: '#fff', fontSize: nodeSize * 0.5, fontWeight: '700' }}>
                      ✓
                    </Text>
                  ) : item.status === 'current' ? (
                    <View
                      style={{
                        width: nodeSize * 0.4,
                        height: nodeSize * 0.4,
                        borderRadius: nodeSize * 0.2,
                        backgroundColor: '#fff',
                      }}
                    />
                  ) : null}
                </View>
                {!isLast && <View style={lineStyle} />}
              </View>
              <View style={contentStyle}>
                <Text style={titleStyle}>{item.title}</Text>
                {item.description && (
                  <Text style={descriptionStyle}>{item.description}</Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
