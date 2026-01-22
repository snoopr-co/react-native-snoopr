import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Modal,
  StyleSheet,
  SafeAreaView,
  Linking,
} from 'react-native';
import { CarouselScreen } from './CarouselScreen';
import { ProgressIndicator } from './ProgressIndicator';
import type { Carousel, CarouselResponses } from '../types/carousel';
import type { ButtonAction } from '../types/elements';
import type { AnalyticsService } from '../services/AnalyticsService';

interface CarouselModalProps {
  carousel: Carousel;
  visible: boolean;
  onDismiss: () => void;
  onComplete: (responses: CarouselResponses) => void;
  onScreenChange?: (index: number) => void;
  analytics?: AnalyticsService;
}

/**
 * CarouselModal - Full-screen modal container for carousel screens
 *
 * Responsibilities:
 * - Manages current screen index state
 * - Handles navigation (next, previous, dismiss)
 * - Handles button actions (next, previous, dismiss, url, deeplink)
 * - Displays progress indicator
 * - Resets state on dismiss
 * - Calls lifecycle callbacks
 *
 * @param carousel - Carousel configuration with screens
 * @param visible - Whether modal is visible
 * @param onDismiss - Callback when modal is dismissed
 * @param onComplete - Callback when carousel completes (last screen's next action)
 * @param onScreenChange - Optional callback when screen changes
 */
export function CarouselModal({
  carousel,
  visible,
  onDismiss,
  onComplete,
  onScreenChange,
  analytics,
}: CarouselModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Response collection state - persists across screen changes
  const responsesRef = useRef<CarouselResponses>({
    selections: {},
    toggles: {},
  });

  // Reset responses when carousel changes or becomes visible
  useEffect(() => {
    if (visible) {
      responsesRef.current = {
        selections: {},
        toggles: {},
      };
    }
  }, [visible, carousel.id]);

  // Handle selection changes from data capture elements
  const handleSelectionChange = useCallback((elementName: string, values: string[]) => {
    console.log('[Snoopr] Selection changed:', { elementName, values });
    responsesRef.current.selections[elementName] = values;

    // Track selection event
    analytics?.track({
      event: 'element_interaction',
      carouselId: carousel.id,
      carouselName: carousel.name,
      carouselVersion: carousel.version,
      screenIndex: currentIndex,
      elementType: 'selection',
      properties: {
        elementName,
        selectedCount: values.length,
        values,
      },
    });
  }, [analytics, carousel, currentIndex]);

  // Handle toggle changes from input elements
  const handleToggleChange = useCallback((elementName: string, values: Record<string, boolean>) => {
    console.log('[Snoopr] Toggle changed:', { elementName, values });
    responsesRef.current.toggles[elementName] = values;

    // Track toggle event
    analytics?.track({
      event: 'element_interaction',
      carouselId: carousel.id,
      carouselName: carousel.name,
      carouselVersion: carousel.version,
      screenIndex: currentIndex,
      elementType: 'toggle',
      properties: {
        elementName,
        values,
      },
    });
  }, [analytics, carousel, currentIndex]);

  // Call onScreenChange when index changes
  useEffect(() => {
    if (visible && onScreenChange) {
      onScreenChange(currentIndex);
    }
  }, [currentIndex, visible, onScreenChange]);

  const handleNext = () => {
    if (currentIndex < carousel.screens.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Last screen - complete the carousel with collected responses
      onComplete(responsesRef.current);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleDismiss = () => {
    onDismiss();
    // Reset index for next time (after modal closes)
    setTimeout(() => setCurrentIndex(0), 300);
  };

  const handleButtonAction = (action: ButtonAction) => {
    // Track button click event
    analytics?.track({
      event: 'button_clicked',
      carouselId: carousel.id,
      carouselName: carousel.name,
      carouselVersion: carousel.version,
      screenIndex: currentIndex,
      screenId: currentScreen?.id || `screen_${currentIndex}`,
      elementType: 'button',
      properties: {
        actionType: action.type,
        ...(action.value && { value: action.value }),
      },
    });

    switch (action.type) {
      case 'next':
        handleNext();
        break;
      case 'previous':
        handlePrevious();
        break;
      case 'dismiss':
        handleDismiss();
        break;
      case 'complete':
        onComplete(responsesRef.current);
        break;
      case 'url':
      case 'deeplink':
        if (action.value) {
          Linking.openURL(action.value).catch((err) =>
            console.error('[Snoopr] Failed to open URL/deeplink:', err)
          );
        }
        break;
      case 'navigate':
        // Navigate to a specific screen - this could be handled by parent
        console.log('[Snoopr] Navigate action:', action.value);
        break;
    }
  };

  // Safety check - ensure currentIndex is valid
  const safeIndex = Math.min(currentIndex, carousel.screens.length - 1);
  const currentScreen = carousel.screens[safeIndex];

  if (!currentScreen) {
    console.warn('[Snoopr] No screens in carousel');
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={handleDismiss}
      statusBarTranslucent
      testID="carousel-modal"
    >
      <SafeAreaView style={styles.container}>
        <CarouselScreen
          screen={currentScreen}
          onButtonAction={handleButtonAction}
          onSelectionChange={handleSelectionChange}
          onToggleChange={handleToggleChange}
          currentStep={safeIndex + 1}
          totalSteps={carousel.screens.length}
        />

        <ProgressIndicator
          total={carousel.screens.length}
          current={safeIndex}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
