import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import { usePropertyResolver } from '../hooks/usePropertyResolver';
import type { ProgressIndicatorElement } from '../types/elements';

interface ProgressIndicatorRendererProps {
  element: ProgressIndicatorElement;
  currentStep?: number;
  totalSteps?: number;
}

/**
 * ProgressIndicatorRenderer - Renders progress indicators (dots, bar, numbers)
 *
 * Supports:
 * - Three styles: dots, bar, numbers
 * - Current step / total steps display
 * - Active/inactive colors
 * - Responsive scaling
 */
export function ProgressIndicatorRenderer({
  element,
  currentStep: overrideCurrentStep,
  totalSteps: overrideTotalSteps,
}: ProgressIndicatorRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const currentStep = overrideCurrentStep ?? element.currentStep;
  const totalSteps = overrideTotalSteps ?? element.totalSteps;
  const size = scaled.size ?? 8;
  const spacing = (element.spacing ?? 12) * (scaled.width / element.width);
  const { resolveColor } = usePropertyResolver();
  const activeColor = resolveColor(element, 'activeColor', element.activeColor ?? '#6366f1');
  const inactiveColor = resolveColor(element, 'inactiveColor', element.inactiveColor ?? '#27273a');

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  };

  if (element.style === 'dots') {
    return (
      <View style={containerStyle}>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <View
            key={index}
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: index < currentStep ? activeColor : inactiveColor,
              marginHorizontal: spacing / 2,
            }}
          />
        ))}
      </View>
    );
  }

  if (element.style === 'bar') {
    const progress = totalSteps > 0 ? currentStep / totalSteps : 0;
    return (
      <View style={containerStyle}>
        <View
          style={{
            flex: 1,
            height: size,
            backgroundColor: inactiveColor,
            borderRadius: size / 2,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              backgroundColor: activeColor,
              borderRadius: size / 2,
            }}
          />
        </View>
      </View>
    );
  }

  if (element.style === 'numbers') {
    const fontSize = scaled.fontSize ?? 14;
    const textStyle: TextStyle = {
      fontSize,
      color: activeColor,
      fontWeight: '600',
    };
    return (
      <View style={containerStyle}>
        <Text style={textStyle}>
          {currentStep} / {totalSteps}
        </Text>
      </View>
    );
  }

  return null;
}
