import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { TaskProgressElement } from '../types/elements';

interface TaskProgressRendererProps {
  element: TaskProgressElement;
}

/**
 * TaskProgressRenderer - Renders a label + percentage + inline progress bar
 *
 * Supports:
 * - Progress value (0-100)
 * - Optional percentage display
 * - Customizable colors and styling
 */
export function TaskProgressRenderer({ element }: TaskProgressRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const labelFontSize = element.labelFontSize * scaleFactor;
  const barHeight = element.barHeight * scaleFactor;
  const progress = Math.min(100, Math.max(0, element.progress));

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    justifyContent: 'center',
  };

  const { resolveColor } = usePropertyResolver();

  // Resolve colors
  const labelColor = resolveColor(element, 'labelColor', element.labelColor);
  const trackColor = resolveColor(element as any, 'trackColor', element.trackColor);
  const progressColor = resolveColor(element as any, 'progressColor', element.progressColor);

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: barHeight,
  };

  const labelStyle: TextStyle = {
    fontSize: labelFontSize,
    color: labelColor,
    fontWeight: '500',
  };

  const percentageStyle: TextStyle = {
    fontSize: labelFontSize,
    color: labelColor,
    fontWeight: '600',
  };

  const trackStyle: ViewStyle = {
    width: '100%',
    height: barHeight,
    backgroundColor: trackColor,
    borderRadius: barHeight / 2,
    overflow: 'hidden',
  };

  const progressStyle: ViewStyle = {
    width: `${progress}%`,
    height: '100%',
    backgroundColor: progressColor,
    borderRadius: barHeight / 2,
  };

  return (
    <View style={containerStyle}>
      <View style={headerStyle}>
        <Text style={labelStyle}>{element.label}</Text>
        {element.showPercentage && (
          <Text style={percentageStyle}>{Math.round(progress)}%</Text>
        )}
      </View>
      <View style={trackStyle}>
        <View style={progressStyle} />
      </View>
    </View>
  );
}
