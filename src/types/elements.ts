/**
 * Canvas Element Types for Snoopr SDK
 *
 * These types must match snoopr-admin/src/features/stories/types/canvas.ts
 * Any changes here require corresponding changes in admin.
 */

// =============================================================================
// Base Element Types
// =============================================================================

/**
 * Base interface for all canvas elements
 */
export interface BaseElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  locked?: boolean;
  hidden: boolean;
}

/**
 * Base interface for elements that capture user selection data.
 */
export interface DataCaptureElement extends BaseElement {
  /** Field name for data capture (used in response payload) */
  name: string;
}

// =============================================================================
// Rich Text Types
// =============================================================================

export interface TextSpanStyles {
  color?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline';
}

export interface TextSpanLink {
  type: 'url' | 'screen' | 'deeplink';
  value: string;
}

export interface TextSpan {
  text: string;
  styles?: TextSpanStyles;
  link?: TextSpanLink;
}

export interface RichTextContent {
  spans: TextSpan[];
}

// =============================================================================
// Text Element
// =============================================================================

export interface TextElement extends BaseElement {
  type: 'text';

  // Text content (backward compatible - supports both plain and rich text)
  content: string;
  richContent?: RichTextContent;

  // SINGLE MODE properties
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: 400 | 500 | 600 | 700;
  lineHeight?: number;
  letterSpacing?: number;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;

  // Additional text properties
  textDecoration?: 'none' | 'underline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  fontStyle?: 'normal' | 'italic';
  maxLines?: number;

  // DUAL MODE properties (when themeMode is 'both')
  fontFamilyLight?: string;
  fontFamilyDark?: string;
  fontSizeLight?: number;
  fontSizeDark?: number;
  fontWeightLight?: 400 | 500 | 600 | 700;
  fontWeightDark?: 400 | 500 | 600 | 700;
  lineHeightLight?: number;
  lineHeightDark?: number;
  letterSpacingLight?: number;
  letterSpacingDark?: number;
  textAlignLight?: 'left' | 'center' | 'right';
  textAlignDark?: 'left' | 'center' | 'right';
  colorLight?: string;
  colorDark?: string;
}

// =============================================================================
// Image Element
// =============================================================================

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain' | 'fill';
  borderRadius: number;
  assetId?: string;
}

// =============================================================================
// Button Element
// =============================================================================

export type ButtonActionType =
  | 'next'
  | 'previous'
  | 'dismiss'
  | 'complete'
  | 'navigate'
  | 'url'
  | 'deeplink';

export interface ButtonAction {
  type: ButtonActionType;
  value?: string;
}

export interface ButtonElement extends BaseElement {
  type: 'button';
  label: string;

  // SINGLE MODE properties
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: 400 | 500 | 600 | 700;
  fontFamily?: string;
  borderRadius?: number;
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  paddingVertical?: number;
  paddingHorizontal?: number;
  fullWidth?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';

  // DUAL MODE properties
  backgroundColorLight?: string;
  backgroundColorDark?: string;
  textColorLight?: string;
  textColorDark?: string;
  fontSizeLight?: number;
  fontSizeDark?: number;
  fontWeightLight?: 400 | 500 | 600 | 700;
  fontWeightDark?: 400 | 500 | 600 | 700;

  action: ButtonAction;
}

// =============================================================================
// Shape Element
// =============================================================================

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shape: 'rectangle' | 'ellipse';

  // SINGLE MODE properties
  fill?: string;
  strokeWidth?: number;
  strokeColor?: string;
  borderRadius?: number;

  // DUAL MODE properties
  fillLight?: string;
  fillDark?: string;
  strokeColorLight?: string;
  strokeColorDark?: string;
}

// =============================================================================
// Progress Indicator Element
// =============================================================================

export type ProgressStyle = 'dots' | 'bar' | 'numbers';

export interface ProgressIndicatorElement extends BaseElement {
  type: 'progress-indicator';
  style: ProgressStyle;

  // Progress state
  currentStep: number;
  totalSteps: number;

  // SINGLE MODE properties
  activeColor?: string;
  inactiveColor?: string;
  size?: number;
  spacing?: number;
  showNumbers?: boolean;
  fontSize?: number;

  // DUAL MODE properties
  activeColorLight?: string;
  activeColorDark?: string;
  inactiveColorLight?: string;
  inactiveColorDark?: string;
}

// =============================================================================
// Group Element
// =============================================================================

export interface GroupElement extends BaseElement {
  type: 'group';
  children: CanvasElement[];
}

// =============================================================================
// Selection Element Types
// =============================================================================

export interface SelectionItem {
  id: string;
  label: string;
  value: string;
  secondaryLabel?: string;
  icon?: string;
}

/**
 * Select List Element - Vertical list of selectable options
 */
export interface SelectListElement extends DataCaptureElement {
  type: 'select-list';

  selectionMode: 'single' | 'multi';
  minSelections?: number;
  maxSelections?: number;

  items: SelectionItem[];

  // Styling
  itemGap: number;
  itemPadding: number;
  itemBorderRadius: number;
  itemBackgroundColor: string;
  itemBackgroundColorSelected: string;
  itemBorderColor: string;
  itemBorderColorSelected: string;
  labelColor: string;
  labelFontSize: number;
  labelFontWeight: 400 | 500 | 600 | 700;
  secondaryLabelColor?: string;
  secondaryLabelFontSize?: number;

  showCheckbox: boolean;
  checkboxColor?: string;
}

/**
 * Card Select Element - Horizontal cards with icon and text
 */
export interface CardSelectElement extends DataCaptureElement {
  type: 'card-select';

  selectionMode: 'single' | 'multi';

  items: SelectionItem[];

  // Layout
  columns: number;
  gap: number;

  // Styling
  cardBackgroundColor: string;
  cardBackgroundColorSelected: string;
  cardBorderColor: string;
  cardBorderColorSelected: string;
  cardBorderRadius: number;
  labelColor: string;
  labelFontSize: number;
  iconSize: number;
}

/**
 * Bubble Picker Element - Circular bubbles in organic layout
 */
export interface BubblePickerElement extends DataCaptureElement {
  type: 'bubble-picker';

  selectionMode: 'single' | 'multi' | 'priority';
  maxSelections?: number;

  items: SelectionItem[];

  // Styling
  bubbleSize: number;
  bubbleGap: number;
  bubbleBackgroundColor: string;
  bubbleBackgroundColorSelected: string;
  bubbleBackgroundColorPriority?: string;
  bubbleBorderColor: string;
  bubbleBorderColorSelected: string;
  labelColor: string;
  labelFontSize: number;
}

/**
 * Checkbox List Element - List with checkboxes for multi-select
 */
export interface CheckboxListElement extends DataCaptureElement {
  type: 'checkbox-list';

  items: SelectionItem[];

  // Styling
  itemGap: number;
  itemPadding: number;
  itemBackgroundColor: string;
  itemBackgroundColorSelected: string;
  labelColor: string;
  labelFontSize: number;
  checkboxColor: string;
  checkboxColorChecked: string;
}

/**
 * Image Select Grid Element - Grid of selectable images
 */
export interface ImageSelectGridElement extends DataCaptureElement {
  type: 'image-select-grid';

  selectionMode: 'single' | 'multi';

  items: Array<{
    id: string;
    src: string;
    alt?: string;
    value: string;
  }>;

  // Layout
  columns: number;
  gap: number;

  // Styling
  borderRadius: number;
  selectedOverlayColor: string;
  selectedIndicator: 'checkmark' | 'border' | 'both';
  selectedBorderColor: string;
  selectedBorderWidth: number;
}

// =============================================================================
// Input Element Types
// =============================================================================

/**
 * Toggle Element - Single toggle switch with label
 */
export interface ToggleElement extends DataCaptureElement {
  type: 'toggle';

  label: string;
  defaultValue: boolean;

  // Styling
  trackColorOn: string;
  trackColorOff: string;
  thumbColor: string;
  labelColor: string;
  labelFontSize: number;
  toggleSize: 'small' | 'medium' | 'large';
}

/**
 * Toggle List Element - List of toggles with icons
 */
export interface ToggleListElement extends DataCaptureElement {
  type: 'toggle-list';

  items: Array<{
    id: string;
    label: string;
    icon?: string;
    defaultValue: boolean;
  }>;

  // Styling
  itemGap: number;
  itemPadding: number;
  labelColor: string;
  labelFontSize: number;
  trackColorOn: string;
  trackColorOff: string;
  thumbColor: string;
}

// =============================================================================
// Display Element Types
// =============================================================================

/**
 * Star Rating Element - Display star rating (read-only)
 */
export interface StarRatingElement extends BaseElement {
  type: 'star-rating';

  rating: number;
  maxStars: number;

  // Styling
  starSize: number;
  starGap: number;
  filledColor: string;
  emptyColor: string;
}

/**
 * Badge Element - Pill-shaped badge with text
 */
export interface BadgeElement extends BaseElement {
  type: 'badge';

  text: string;

  // Styling
  backgroundColor: string;
  textColor: string;
  fontSize: number;
  fontWeight: 400 | 500 | 600 | 700;
  paddingX: number;
  paddingY: number;
  borderRadius: number;
}

/**
 * Notification Card Element - Mock OS notification
 */
export interface NotificationCardElement extends BaseElement {
  type: 'notification-card';

  appName: string;
  appIcon?: string;
  title: string;
  body: string;
  time: string;

  // Styling
  backgroundColor: string;
  titleColor: string;
  bodyColor: string;
  timeColor: string;
  borderRadius: number;
}

/**
 * Task Progress Element - Label + percentage + progress bar
 */
export interface TaskProgressElement extends BaseElement {
  type: 'task-progress';

  label: string;
  progress: number; // 0-100

  // Styling
  labelColor: string;
  labelFontSize: number;
  progressColor: string;
  trackColor: string;
  barHeight: number;
  showPercentage: boolean;
}

// =============================================================================
// Layout Element Types
// =============================================================================

/**
 * Carousel Element - Horizontal scrollable images/cards
 */
export interface CarouselElement extends BaseElement {
  type: 'carousel';

  items: Array<{
    id: string;
    src: string;
    alt?: string;
  }>;

  // Layout
  itemWidth: number;
  itemHeight: number;
  gap: number;

  // Styling
  borderRadius: number;
  showDots: boolean;
  dotColor: string;
  dotColorActive: string;
}

/**
 * Timeline Element - Vertical connected nodes for steps/progress
 */
export interface TimelineElement extends BaseElement {
  type: 'timeline';

  items: Array<{
    id: string;
    title: string;
    description?: string;
    icon?: string;
    status: 'completed' | 'current' | 'upcoming';
  }>;

  // Styling
  nodeSize: number;
  lineWidth: number;
  completedColor: string;
  currentColor: string;
  upcomingColor: string;
  titleColor: string;
  titleFontSize: number;
  descriptionColor: string;
  descriptionFontSize: number;
}

/**
 * Checklist Element - List with status indicators
 */
export interface ChecklistElement extends BaseElement {
  type: 'checklist';

  items: Array<{
    id: string;
    label: string;
    status: 'completed' | 'failed' | 'pending';
  }>;

  // Styling
  itemGap: number;
  labelColor: string;
  labelFontSize: number;
  completedColor: string;
  failedColor: string;
  pendingColor: string;
  showStrikethrough: boolean;
}

// =============================================================================
// Union Type for All Canvas Elements
// =============================================================================

export type CanvasElement =
  | TextElement
  | ImageElement
  | ButtonElement
  | ShapeElement
  | ProgressIndicatorElement
  | GroupElement
  // Selection elements
  | SelectListElement
  | CardSelectElement
  | BubblePickerElement
  | CheckboxListElement
  | ImageSelectGridElement
  // Input elements
  | ToggleElement
  | ToggleListElement
  // Display elements
  | StarRatingElement
  | BadgeElement
  | NotificationCardElement
  | TaskProgressElement
  // Layout elements
  | CarouselElement
  | TimelineElement
  | ChecklistElement;

// =============================================================================
// Type Guards
// =============================================================================

export function isDataCaptureElement(
  element: CanvasElement
): element is DataCaptureElement & CanvasElement {
  return 'name' in element;
}

export function isSelectionElement(
  element: CanvasElement
): element is
  | SelectListElement
  | CardSelectElement
  | BubblePickerElement
  | CheckboxListElement
  | ImageSelectGridElement {
  return [
    'select-list',
    'card-select',
    'bubble-picker',
    'checkbox-list',
    'image-select-grid',
  ].includes(element.type);
}
