import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Modal,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { StoryScreen } from './StoryScreen';
// ProgressIndicator removed - users should add their own progress bar via canvas elements
import type { Story, StoryResponses } from '../types/story';
import type { ButtonAction } from '../types/elements';
import type { AnalyticsService } from '../services/AnalyticsService';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ColorSchemePreference, ActiveMode } from '../types/theme';
import { logger } from '../utils/logger';

interface StoryModalProps {
  story: Story;
  visible: boolean;
  onDismiss: () => void;
  onComplete: (responses: StoryResponses) => void;
  onScreenChange?: (index: number) => void;
  analytics?: AnalyticsService;
  colorSchemePreference?: ColorSchemePreference;
  onColorSchemeChange?: (mode: ActiveMode) => void;
}

/**
 * StoryModal - Full-screen modal container for story screens
 *
 * Responsibilities:
 * - Manages current screen index state
 * - Handles navigation (next, previous, dismiss)
 * - Handles button actions (next, previous, dismiss, url, deeplink)
 * - Displays progress indicator
 * - Resets state on dismiss
 * - Calls lifecycle callbacks
 *
 * @param story - Story configuration with screens
 * @param visible - Whether modal is visible
 * @param onDismiss - Callback when modal is dismissed
 * @param onComplete - Callback when story completes (last screen's next action)
 * @param onScreenChange - Optional callback when screen changes
 */
export function StoryModal({
  story,
  visible,
  onDismiss,
  onComplete,
  onScreenChange,
  analytics,
  colorSchemePreference,
  onColorSchemeChange,
}: StoryModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Response collection state - persists across screen changes
  const responsesRef = useRef<StoryResponses>({
    selections: {},
    toggles: {},
  });

  // Track timeouts for cleanup on unmount
  const dismissTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Reset responses when story changes or becomes visible
  useEffect(() => {
    if (visible) {
      responsesRef.current = {
        selections: {},
        toggles: {},
      };
    }
  }, [visible, story.id]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (dismissTimeoutRef.current) {
        clearTimeout(dismissTimeoutRef.current);
      }
    };
  }, []);

  // Handle selection changes from data capture elements
  const handleSelectionChange = useCallback((elementName: string, values: string[]) => {
    logger.log('Selection changed:', { elementName, values });
    responsesRef.current.selections[elementName] = values;

    // Track selection event
    analytics?.track({
      event: 'element_interaction',
      storyId: story.id,
      storyName: story.name,
      screenIndex: currentIndex,
      elementType: 'selection',
      properties: {
        elementName,
        selectedCount: values.length,
        values,
      },
    });
  }, [analytics, story, currentIndex]);

  // Handle toggle changes from input elements
  const handleToggleChange = useCallback((elementName: string, values: Record<string, boolean>) => {
    logger.log('Toggle changed:', { elementName, values });
    responsesRef.current.toggles[elementName] = values;

    // Track toggle event
    analytics?.track({
      event: 'element_interaction',
      storyId: story.id,
      storyName: story.name,
      screenIndex: currentIndex,
      elementType: 'toggle',
      properties: {
        elementName,
        values,
      },
    });
  }, [analytics, story, currentIndex]);

  // Call onScreenChange when index changes
  useEffect(() => {
    if (visible && onScreenChange) {
      onScreenChange(currentIndex);
    }
  }, [currentIndex, visible, onScreenChange]);

  const handleNext = () => {
    if (currentIndex < story.screens.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Last screen - complete the story with collected responses
      onComplete(responsesRef.current);
    }
  };

  const handleDismiss = () => {
    onDismiss();
    // Reset index for next time (after modal closes)
    // Clear any existing timeout before setting a new one
    if (dismissTimeoutRef.current) {
      clearTimeout(dismissTimeoutRef.current);
    }
    dismissTimeoutRef.current = setTimeout(() => {
      dismissTimeoutRef.current = null;
      setCurrentIndex(0);
    }, 300);
  };

  const handleButtonAction = (action: ButtonAction) => {
    // Track button click event
    analytics?.track({
      event: 'button_clicked',
      storyId: story.id,
      storyName: story.name,
      screenIndex: currentIndex,
      screenId: currentScreen?.id || `screen_${currentIndex}`,
      elementType: 'button',
      properties: {
        actionType: action.type,
      },
    });

    switch (action.type) {
      case 'next':
        handleNext();
        break;
      case 'dismiss':
        onComplete(responsesRef.current);
        break;
    }
  };

  // Safety check - ensure currentIndex is valid
  const safeIndex = Math.min(currentIndex, story.screens.length - 1);
  const currentScreen = story.screens[safeIndex];

  if (!currentScreen) {
    logger.warn('No screens in story');
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleDismiss}
      statusBarTranslucent
      testID="story-modal"
    >
      <ThemeProvider
        themeMode={story.themeMode}
        colorSchemePreference={colorSchemePreference}
        screenOverridesLight={currentScreen.themeOverridesLight}
        screenOverridesDark={currentScreen.themeOverridesDark}
        onModeChange={onColorSchemeChange}
      >
        <SafeAreaView style={styles.container}>
          <StoryScreen
            screen={currentScreen}
            onButtonAction={handleButtonAction}
            onSelectionChange={handleSelectionChange}
            onToggleChange={handleToggleChange}
            currentStep={safeIndex + 1}
            totalSteps={story.screens.length}
          />
          {/* Default progress bar removed - users should add their own via canvas elements */}
        </SafeAreaView>
      </ThemeProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
