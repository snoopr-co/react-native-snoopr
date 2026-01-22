import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { CarouselModal } from '../CarouselModal';
import type { Carousel } from '../../types/carousel';

// Mock Linking
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  openURL: jest.fn(() => Promise.resolve()),
}));

describe('CarouselModal', () => {
  const mockOnDismiss = jest.fn();
  const mockOnComplete = jest.fn();
  const mockOnScreenChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockCarousel: Carousel = {
    id: 'test-carousel',
    name: 'Test Carousel',
    status: 'active',
    screens: [
      {
        id: 'screen-1',
        name: 'Screen 1',
        order: 0,
        canvas: { backgroundColor: '#FFFFFF' },
        elements: [
          {
            id: 'text-1',
            type: 'text',
            x: 50,
            y: 100,
            width: 300,
            height: 60,
            opacity: 1,
            hidden: false,
            content: 'Screen 1',
            fontFamily: 'System',
            fontSize: 32,
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: 0,
            textAlign: 'center',
            color: '#000000',
          },
          {
            id: 'button-next',
            type: 'button',
            x: 100,
            y: 400,
            width: 200,
            height: 50,
            opacity: 1,
            hidden: false,
            label: 'Next',
            backgroundColor: '#3B82F6',
            textColor: '#FFFFFF',
            fontSize: 16,
            borderRadius: 8,
            action: { type: 'next' },
          },
        ],
      },
      {
        id: 'screen-2',
        name: 'Screen 2',
        order: 1,
        canvas: { backgroundColor: '#F9FAFB' },
        elements: [
          {
            id: 'text-2',
            type: 'text',
            x: 50,
            y: 100,
            width: 300,
            height: 60,
            opacity: 1,
            hidden: false,
            content: 'Screen 2',
            fontFamily: 'System',
            fontSize: 32,
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: 0,
            textAlign: 'center',
            color: '#000000',
          },
          {
            id: 'button-prev',
            type: 'button',
            x: 50,
            y: 400,
            width: 100,
            height: 50,
            opacity: 1,
            hidden: false,
            label: 'Back',
            backgroundColor: '#6B7280',
            textColor: '#FFFFFF',
            fontSize: 16,
            borderRadius: 8,
            action: { type: 'previous' },
          },
          {
            id: 'button-done',
            type: 'button',
            x: 200,
            y: 400,
            width: 100,
            height: 50,
            opacity: 1,
            hidden: false,
            label: 'Done',
            backgroundColor: '#3B82F6',
            textColor: '#FFFFFF',
            fontSize: 16,
            borderRadius: 8,
            action: { type: 'next' },
          },
        ],
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('should render modal when visible', () => {
    const { getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByTestId('carousel-modal')).toBeTruthy();
  });

  it('should render first screen initially', () => {
    const { getByText } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByText('Screen 1')).toBeTruthy();
  });

  it('should navigate to next screen when next button is pressed', () => {
    const { getByText, getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    expect(getByText('Screen 2')).toBeTruthy();
  });

  it('should navigate to previous screen when previous button is pressed', () => {
    const { getByText, getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    // Go to screen 2
    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    // Go back to screen 1
    const prevButton = getByTestId('button-renderer-button-prev');
    fireEvent.press(prevButton);

    expect(getByText('Screen 1')).toBeTruthy();
  });

  it('should call onComplete when next is pressed on last screen', () => {
    const { getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    // Navigate to last screen
    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    // Press next on last screen
    const doneButton = getByTestId('button-renderer-button-done');
    fireEvent.press(doneButton);

    expect(mockOnComplete).toHaveBeenCalledTimes(1);
  });

  it('should call onDismiss when dismiss button is pressed', () => {
    const carouselWithDismiss: Carousel = {
      ...mockCarousel,
      screens: [
        {
          ...mockCarousel.screens[0],
          elements: [
            {
              id: 'button-dismiss',
              type: 'button',
              x: 100,
              y: 400,
              width: 200,
              height: 50,
              opacity: 1,
              hidden: false,
              label: 'Close',
              backgroundColor: '#EF4444',
              textColor: '#FFFFFF',
              fontSize: 16,
              borderRadius: 8,
              action: { type: 'dismiss' },
            },
          ],
        },
      ],
    };

    const { getByTestId } = render(
      <CarouselModal
        carousel={carouselWithDismiss}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const dismissButton = getByTestId('button-renderer-button-dismiss');
    fireEvent.press(dismissButton);

    expect(mockOnDismiss).toHaveBeenCalledTimes(1);
  });

  it('should open URL when url button is pressed', async () => {
    const carouselWithUrl: Carousel = {
      ...mockCarousel,
      screens: [
        {
          ...mockCarousel.screens[0],
          elements: [
            {
              id: 'button-url',
              type: 'button',
              x: 100,
              y: 400,
              width: 200,
              height: 50,
              opacity: 1,
              hidden: false,
              label: 'Learn More',
              backgroundColor: '#3B82F6',
              textColor: '#FFFFFF',
              fontSize: 16,
              borderRadius: 8,
              action: { type: 'url', url: 'https://example.com' },
            },
          ],
        },
      ],
    };

    const { getByTestId } = render(
      <CarouselModal
        carousel={carouselWithUrl}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const urlButton = getByTestId('button-renderer-button-url');
    fireEvent.press(urlButton);

    await waitFor(() => {
      expect(Linking.openURL).toHaveBeenCalledWith('https://example.com');
    });
  });

  it('should open deeplink when deeplink button is pressed', async () => {
    const carouselWithDeeplink: Carousel = {
      ...mockCarousel,
      screens: [
        {
          ...mockCarousel.screens[0],
          elements: [
            {
              id: 'button-deeplink',
              type: 'button',
              x: 100,
              y: 400,
              width: 200,
              height: 50,
              opacity: 1,
              hidden: false,
              label: 'Go to Settings',
              backgroundColor: '#3B82F6',
              textColor: '#FFFFFF',
              fontSize: 16,
              borderRadius: 8,
              action: { type: 'deeplink', uri: 'myapp://settings' },
            },
          ],
        },
      ],
    };

    const { getByTestId } = render(
      <CarouselModal
        carousel={carouselWithDeeplink}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const deeplinkButton = getByTestId('button-renderer-button-deeplink');
    fireEvent.press(deeplinkButton);

    await waitFor(() => {
      expect(Linking.openURL).toHaveBeenCalledWith('myapp://settings');
    });
  });

  it('should call onScreenChange when screen changes', () => {
    const { getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
        onScreenChange={mockOnScreenChange}
      />
    );

    // Initial render calls with index 0
    expect(mockOnScreenChange).toHaveBeenCalledWith(0);

    // Navigate to next screen
    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    expect(mockOnScreenChange).toHaveBeenCalledWith(1);
  });

  it('should render progress indicator', () => {
    const { getByTestId } = render(
      <CarouselModal
        carousel={mockCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByTestId('progress-indicator')).toBeTruthy();
  });

  it('should not go back from first screen', () => {
    const carouselWithPrevOnFirst: Carousel = {
      ...mockCarousel,
      screens: [
        {
          ...mockCarousel.screens[0],
          elements: [
            {
              id: 'text-1',
              type: 'text',
              x: 50,
              y: 100,
              width: 300,
              height: 60,
              opacity: 1,
              hidden: false,
              content: 'Screen 1',
              fontFamily: 'System',
              fontSize: 32,
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: 0,
              textAlign: 'center',
              color: '#000000',
            },
            {
              id: 'button-prev',
              type: 'button',
              x: 100,
              y: 400,
              width: 200,
              height: 50,
              opacity: 1,
              hidden: false,
              label: 'Back',
              backgroundColor: '#6B7280',
              textColor: '#FFFFFF',
              fontSize: 16,
              borderRadius: 8,
              action: { type: 'previous' },
            },
          ],
        },
      ],
    };

    const { getByText, getByTestId } = render(
      <CarouselModal
        carousel={carouselWithPrevOnFirst}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const prevButton = getByTestId('button-renderer-button-prev');
    fireEvent.press(prevButton);

    // Should still be on screen 1
    expect(getByText('Screen 1')).toBeTruthy();
  });

  it('should handle single screen carousel', () => {
    const singleScreenCarousel: Carousel = {
      ...mockCarousel,
      screens: [mockCarousel.screens[0]],
    };

    const { getByText, queryByTestId } = render(
      <CarouselModal
        carousel={singleScreenCarousel}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByText('Screen 1')).toBeTruthy();
    // Progress indicator should not show for single screen
    expect(queryByTestId('progress-indicator')).toBeNull();
  });
});
