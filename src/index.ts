/**
 * react-native-snoopr
 *
 * Beautiful onboarding screens for React Native.
 * Create in dashboard, show in app, update without releases.
 *
 * @packageDocumentation
 */

// Provider
export { SnooprProvider } from './provider/SnooprProvider';
export type { SnooprProviderProps } from './provider/SnooprProvider';

// API
export { Snoopr } from './api/Snoopr';
export { ApiService, apiService } from './services/ApiService';
export type { FetchStoryResult } from './services/ApiService';

// Managers (for advanced usage)
export { triggerManager } from './triggers/TriggerManager';
export { targetingEngine } from './targeting/TargetingEngine';

// Constants
export { DEFAULT_NAVIGATION } from './constants/defaultNavigation';

// Types - Base
export type {
  BaseElement,
  DataCaptureElement,
  TextElement,
  ImageElement,
  ButtonElement,
  ShapeElement,
  ProgressIndicatorElement,
  GroupElement,
  CanvasElement,
  ButtonAction,
  ButtonActionType,
  ProgressStyle,
} from './types';

// Types - Rich text
export type {
  TextSpanStyles,
  TextSpanLink,
  TextSpan,
  RichTextContent,
} from './types';

// Types - Selection elements
export type {
  SelectionItem,
  SelectListElement,
  CardSelectElement,
  BubblePickerElement,
  CheckboxListElement,
  ImageSelectGridElement,
} from './types';

// Types - Input elements
export type {
  ToggleElement,
  ToggleListElement,
} from './types';

// Types - Display elements
export type {
  StarRatingElement,
  BadgeElement,
  NotificationCardElement,
  TaskProgressElement,
} from './types';

// Types - Layout elements
export type {
  CarouselElement,
  TimelineElement,
  ChecklistElement,
} from './types';

// Types - Screen & Carousel
export type {
  Screen,
  Carousel,
  ShowScreenOptions,
} from './types';

// Types - Triggers & Targeting
export type {
  TriggerType,
  FrequencyConfig,
  CarouselTrigger,
  DeviceTargeting,
  BehaviorTargeting,
  TargetingRules,
} from './types';

// Types - Navigation
export type {
  AutoAdvanceConfig,
  NavigationConfig,
} from './types';

// Types - Analytics & A/B Testing
export type {
  AnalyticsEvent,
  AnalyticsPayload,
  ExperimentAssignment,
} from './types';

// Type guards
export {
  isDataCaptureElement,
  isSelectionElement,
} from './types';
