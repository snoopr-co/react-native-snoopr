import type { NavigationConfig } from '../types/navigation.types';

/**
 * Default navigation configuration
 */
export const DEFAULT_NAVIGATION: NavigationConfig = {
  swipeEnabled: true,
  swipeDirection: 'horizontal',
  showSkipButton: true,
  skipButtonPosition: 'top-right',
  skipButtonText: 'Skip',
  showProgressIndicator: true,
  progressPosition: 'bottom',
  dismissOnComplete: true,
  closeButtonEnabled: true,
};
