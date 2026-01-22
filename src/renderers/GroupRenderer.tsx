import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import type { GroupElement, ButtonAction } from '../types/elements';
import { ElementRenderer } from './ElementRenderer';

interface GroupRendererProps {
  element: GroupElement;
  onButtonPress: (action: ButtonAction) => void;
  onSelectionChange?: (elementName: string, values: string[]) => void;
  onToggleChange?: (elementName: string, values: Record<string, boolean>) => void;
}

/**
 * GroupRenderer - Renders a container that groups multiple elements
 *
 * Supports:
 * - Nested element rendering
 * - Children positioned relative to group's x,y
 * - Responsive scaling
 */
export function GroupRenderer({
  element,
  onButtonPress,
  onSelectionChange,
  onToggleChange,
}: GroupRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
  };

  return (
    <View style={containerStyle}>
      {element.children.map((child) => (
        <ElementRenderer
          key={child.id}
          element={child}
          onButtonPress={onButtonPress}
          onSelectionChange={onSelectionChange}
          onToggleChange={onToggleChange}
        />
      ))}
    </View>
  );
}
