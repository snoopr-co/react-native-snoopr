import React from 'react';
import { TextRenderer } from './TextRenderer';
import { ImageRenderer } from './ImageRenderer';
import { ButtonRenderer } from './ButtonRenderer';
import { ShapeRenderer } from './ShapeRenderer';
import { ProgressIndicatorRenderer } from './ProgressIndicatorRenderer';
import { GroupRenderer } from './GroupRenderer';
import { SelectListRenderer } from './SelectListRenderer';
import { CardSelectRenderer } from './CardSelectRenderer';
import { BubblePickerRenderer } from './BubblePickerRenderer';
import { CheckboxListRenderer } from './CheckboxListRenderer';
import { ImageSelectGridRenderer } from './ImageSelectGridRenderer';
import { ToggleRenderer } from './ToggleRenderer';
import { ToggleListRenderer } from './ToggleListRenderer';
import { StarRatingRenderer } from './StarRatingRenderer';
import { BadgeRenderer } from './BadgeRenderer';
import { NotificationCardRenderer } from './NotificationCardRenderer';
import { TaskProgressRenderer } from './TaskProgressRenderer';
import { CarouselRenderer } from './CarouselRenderer';
import { TimelineRenderer } from './TimelineRenderer';
import { ChecklistRenderer } from './ChecklistRenderer';
import type { CanvasElement, ButtonAction } from '../types/elements';

interface ElementRendererProps {
  element: CanvasElement;
  onButtonPress: (action: ButtonAction) => void;
  onSelectionChange?: (elementName: string, values: string[]) => void;
  onToggleChange?: (elementName: string, values: Record<string, boolean>) => void;
  currentStep?: number;
  totalSteps?: number;
}

/**
 * ElementRenderer - Orchestrator that renders any canvas element type
 *
 * Routes element rendering to the appropriate specialized renderer:
 * - Basic elements: text, image, button, shape, progress-indicator
 * - Group element: group (container with nested elements)
 * - Selection elements: select-list, card-select, bubble-picker, checkbox-list, image-select-grid
 * - Input elements: toggle, toggle-list
 * - Display elements: star-rating, badge, notification-card, task-progress
 * - Layout elements: carousel, timeline, checklist
 *
 * This component acts as a switch/router for rendering different element types.
 */
export function ElementRenderer({
  element,
  onButtonPress,
  onSelectionChange,
  onToggleChange,
  currentStep,
  totalSteps,
}: ElementRendererProps) {
  switch (element.type) {
    // Basic elements
    case 'text':
      return <TextRenderer element={element} />;

    case 'image':
      return <ImageRenderer element={element} />;

    case 'button':
      return <ButtonRenderer element={element} onPress={onButtonPress} />;

    case 'shape':
      return <ShapeRenderer element={element} />;

    case 'progress-indicator':
      return (
        <ProgressIndicatorRenderer
          element={element}
          currentStep={currentStep}
          totalSteps={totalSteps}
        />
      );

    // Group element
    case 'group':
      return (
        <GroupRenderer
          element={element}
          onButtonPress={onButtonPress}
          onSelectionChange={onSelectionChange}
          onToggleChange={onToggleChange}
        />
      );

    // Selection elements
    case 'select-list':
      return (
        <SelectListRenderer
          element={element}
          onSelectionChange={onSelectionChange}
        />
      );

    case 'card-select':
      return (
        <CardSelectRenderer
          element={element}
          onSelectionChange={onSelectionChange}
        />
      );

    case 'bubble-picker':
      return (
        <BubblePickerRenderer
          element={element}
          onSelectionChange={onSelectionChange}
        />
      );

    case 'checkbox-list':
      return (
        <CheckboxListRenderer
          element={element}
          onSelectionChange={onSelectionChange}
        />
      );

    case 'image-select-grid':
      return (
        <ImageSelectGridRenderer
          element={element}
          onSelectionChange={onSelectionChange}
        />
      );

    // Input elements
    case 'toggle':
      return (
        <ToggleRenderer
          element={element}
          onToggleChange={onToggleChange}
        />
      );

    case 'toggle-list':
      return (
        <ToggleListRenderer
          element={element}
          onToggleChange={onToggleChange}
        />
      );

    // Display elements
    case 'star-rating':
      return <StarRatingRenderer element={element} />;

    case 'badge':
      return <BadgeRenderer element={element} />;

    case 'notification-card':
      return <NotificationCardRenderer element={element} />;

    case 'task-progress':
      return <TaskProgressRenderer element={element} />;

    // Layout elements
    case 'carousel':
      return <CarouselRenderer element={element} />;

    case 'timeline':
      return <TimelineRenderer element={element} />;

    case 'checklist':
      return <ChecklistRenderer element={element} />;

    default:
      // Unknown element type - silently skip
      console.warn(`[Snoopr] Unknown element type: ${(element as any).type}`);
      return null;
  }
}
