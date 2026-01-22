/**
 * Canvas Constants and Scaling Utilities
 *
 * Canvas dimensions: 375×812 pixels (iPhone X)
 * This is what designers see in the canvas editor - actual iPhone X dimensions.
 *
 * All element positions and sizes are stored at this canvas scale.
 * When designers set 20px font or 200px button width, these are iPhone X pixels.
 * On iPhone X devices, stories render at exactly the designed size (1:1 scale).
 * On other devices, everything scales proportionally to maintain design relationships.
 *
 * The SDK scales everything proportionally based on actual device size,
 * so stories look consistent across all devices while maintaining the
 * design relationships created in the editor.
 *
 * Aspect ratio: 19.5:9 (iPhone X proportions)
 */

export const CANVAS_WIDTH = 375; // iPhone X width
export const CANVAS_HEIGHT = 812; // iPhone X height

/**
 * Calculate scale factor for rendering canvas on a specific screen size
 *
 * Strategy: Fit-to-screen-width with fallback to fit-to-height if content would overflow
 *
 * @param screenWidth - Target screen width in pixels
 * @param screenHeight - Target screen height in pixels
 * @returns Scale factor to apply to all canvas measurements
 */
export function calculateScaleFactor(
  screenWidth: number,
  screenHeight: number
): number {
  // Scale to fit screen width
  const scaleX = screenWidth / CANVAS_WIDTH;

  // Check if scaled height would exceed screen height
  const scaledHeight = CANVAS_HEIGHT * scaleX;

  // If content would overflow vertically, scale to fit height instead
  if (scaledHeight > screenHeight) {
    return screenHeight / CANVAS_HEIGHT;
  }

  return scaleX;
}

/**
 * Calculate scaled canvas dimensions for a given screen size
 *
 * @param screenWidth - Available screen width in pixels
 * @param screenHeight - Available screen height in pixels
 * @returns Scaled dimensions and scale factor
 */
export function getScaledDimensions(
  screenWidth: number,
  screenHeight: number
): { width: number; height: number; scale: number } {
  const scale = calculateScaleFactor(screenWidth, screenHeight);

  return {
    width: CANVAS_WIDTH * scale,
    height: CANVAS_HEIGHT * scale,
    scale,
  };
}
