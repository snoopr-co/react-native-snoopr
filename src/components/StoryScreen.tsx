import React from 'react';
import { ScalingContainer } from './ScalingContainer';
import { ElementRenderer } from '../renderers/ElementRenderer';
import type { Screen } from '../types/story';
import type { ButtonAction } from '../types/elements';

interface StoryScreenProps {
  screen: Screen;
  onButtonAction: (action: ButtonAction) => void;
  /**
   * Callback when a selection element's value changes
   * @param elementName - The element's name field (variable name for response data)
   * @param values - Array of selected values
   */
  onSelectionChange?: (elementName: string, values: string[]) => void;
  /**
   * Callback when a toggle element's value changes
   * @param elementName - The element's name field (variable name for response data)
   * @param values - Toggle state(s)
   */
  onToggleChange?: (elementName: string, values: Record<string, boolean>) => void;
  /**
   * Current step for progress indicator elements
   */
  currentStep?: number;
  /**
   * Total steps for progress indicator elements
   */
  totalSteps?: number;
}

/**
 * StoryScreen - Renders a single story screen with all its elements
 *
 * Responsibilities:
 * - Wraps content in ScalingContainer for responsive scaling
 * - Renders all canvas elements using ElementRenderer
 * - Sets background color from screen canvas config
 * - Passes button action handler to elements
 * - Passes data capture callbacks to elements
 * - Maintains element z-order (elements are rendered in array order)
 *
 * @param screen - Screen configuration with canvas and elements
 * @param onButtonAction - Callback for button press actions
 * @param onSelectionChange - Callback for selection element changes
 * @param onToggleChange - Callback for toggle element changes
 */
export function StoryScreen({
  screen,
  onButtonAction,
  onSelectionChange,
  onToggleChange,
  currentStep,
  totalSteps,
}: StoryScreenProps) {
  return (
    <ScalingContainer
      screen={screen}
    >
      {screen.elements.map((element) => (
        <ElementRenderer
          key={element.id}
          element={element}
          onButtonPress={onButtonAction}
          onSelectionChange={onSelectionChange}
          onToggleChange={onToggleChange}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
      ))}
    </ScalingContainer>
  );
}
