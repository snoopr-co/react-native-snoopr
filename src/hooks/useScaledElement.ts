/**
 * useScaledElement Hook
 *
 * Applies scaling to element properties based on the current scale factor.
 * Scales position, dimensions, fonts, borders, and other numeric properties.
 */

import { useMemo } from 'react';
import { useScaling } from '../contexts/ScalingContext';
import type { BaseElement } from '../types/elements';

/**
 * Hook to apply scaling to element properties
 *
 * Properties that are scaled:
 * - Position: x, y
 * - Dimensions: width, height
 * - Typography: fontSize, letterSpacing, labelFontSize, titleFontSize, descriptionFontSize,
 *               secondaryLabelFontSize
 * - Borders: borderRadius, strokeWidth, itemBorderRadius, cardBorderRadius
 * - Layout: size, gap, spacing, itemGap, itemPadding, bubbleSize, bubbleGap,
 *           nodeSize, lineWidth, starSize, starGap, barHeight, paddingX, paddingY,
 *           iconSize, itemWidth, itemHeight, selectedBorderWidth
 *
 * Properties that are NOT scaled:
 * - Colors (backgroundColor, textColor, fill, stroke, etc.)
 * - Opacity (0-1 values)
 * - Alignment (textAlign, verticalAlign - enums)
 * - Booleans (locked, hidden, showCheckbox, etc.)
 * - Progress values (0-100 percentages)
 * - Counts (currentStep, totalSteps, maxStars, columns, etc.)
 *
 * @param element - Canvas element with unscaled properties
 * @returns Element with scaled numeric properties
 */
export function useScaledElement<T extends BaseElement>(element: T): T {
  const { scale } = useScaling();

  return useMemo(() => {
    // Create a shallow copy and scale numeric properties
    const scaled = { ...element };

    // Scale position and dimensions (all elements have these)
    scaled.x = element.x * scale;
    scaled.y = element.y * scale;
    scaled.width = element.width * scale;
    scaled.height = element.height * scale;

    // Type-specific scaling
    // Use type guards to check for property existence

    // Typography scaling
    if ('fontSize' in element && typeof element.fontSize === 'number') {
      (scaled as any).fontSize = element.fontSize * scale;
    }
    if ('labelFontSize' in element && typeof element.labelFontSize === 'number') {
      (scaled as any).labelFontSize = element.labelFontSize * scale;
    }
    if ('titleFontSize' in element && typeof element.titleFontSize === 'number') {
      (scaled as any).titleFontSize = element.titleFontSize * scale;
    }
    if ('descriptionFontSize' in element && typeof element.descriptionFontSize === 'number') {
      (scaled as any).descriptionFontSize = element.descriptionFontSize * scale;
    }
    if ('secondaryLabelFontSize' in element && typeof element.secondaryLabelFontSize === 'number') {
      (scaled as any).secondaryLabelFontSize = element.secondaryLabelFontSize * scale;
    }
    if ('letterSpacing' in element && typeof element.letterSpacing === 'number') {
      (scaled as any).letterSpacing = element.letterSpacing * scale;
    }

    // Border scaling
    if ('borderRadius' in element && typeof element.borderRadius === 'number') {
      (scaled as any).borderRadius = element.borderRadius * scale;
    }
    if ('itemBorderRadius' in element && typeof element.itemBorderRadius === 'number') {
      (scaled as any).itemBorderRadius = element.itemBorderRadius * scale;
    }
    if ('cardBorderRadius' in element && typeof element.cardBorderRadius === 'number') {
      (scaled as any).cardBorderRadius = element.cardBorderRadius * scale;
    }
    if ('strokeWidth' in element && typeof element.strokeWidth === 'number') {
      (scaled as any).strokeWidth = element.strokeWidth * scale;
    }
    if ('selectedBorderWidth' in element && typeof element.selectedBorderWidth === 'number') {
      (scaled as any).selectedBorderWidth = element.selectedBorderWidth * scale;
    }

    // Layout scaling
    if ('size' in element && typeof element.size === 'number') {
      (scaled as any).size = element.size * scale;
    }
    if ('gap' in element && typeof element.gap === 'number') {
      (scaled as any).gap = element.gap * scale;
    }
    if ('spacing' in element && typeof element.spacing === 'number') {
      (scaled as any).spacing = element.spacing * scale;
    }
    if ('itemGap' in element && typeof element.itemGap === 'number') {
      (scaled as any).itemGap = element.itemGap * scale;
    }
    if ('itemPadding' in element && typeof element.itemPadding === 'number') {
      (scaled as any).itemPadding = element.itemPadding * scale;
    }
    if ('bubbleSize' in element && typeof element.bubbleSize === 'number') {
      (scaled as any).bubbleSize = element.bubbleSize * scale;
    }
    if ('bubbleGap' in element && typeof element.bubbleGap === 'number') {
      (scaled as any).bubbleGap = element.bubbleGap * scale;
    }
    if ('nodeSize' in element && typeof element.nodeSize === 'number') {
      (scaled as any).nodeSize = element.nodeSize * scale;
    }
    if ('lineWidth' in element && typeof element.lineWidth === 'number') {
      (scaled as any).lineWidth = element.lineWidth * scale;
    }
    if ('starSize' in element && typeof element.starSize === 'number') {
      (scaled as any).starSize = element.starSize * scale;
    }
    if ('starGap' in element && typeof element.starGap === 'number') {
      (scaled as any).starGap = element.starGap * scale;
    }
    if ('barHeight' in element && typeof element.barHeight === 'number') {
      (scaled as any).barHeight = element.barHeight * scale;
    }
    if ('paddingX' in element && typeof element.paddingX === 'number') {
      (scaled as any).paddingX = element.paddingX * scale;
    }
    if ('paddingY' in element && typeof element.paddingY === 'number') {
      (scaled as any).paddingY = element.paddingY * scale;
    }
    if ('iconSize' in element && typeof element.iconSize === 'number') {
      (scaled as any).iconSize = element.iconSize * scale;
    }
    if ('itemWidth' in element && typeof element.itemWidth === 'number') {
      (scaled as any).itemWidth = element.itemWidth * scale;
    }
    if ('itemHeight' in element && typeof element.itemHeight === 'number') {
      (scaled as any).itemHeight = element.itemHeight * scale;
    }

    // Note: lineHeight is typically a multiplier, not an absolute value
    // It's applied in the renderer as: lineHeight = fontSize * lineHeight
    // So we don't scale lineHeight itself, just fontSize

    return scaled as T;
  }, [element, scale]);
}
