import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StoryModal } from '../StoryModal';
import type { Story } from '../../types/story';

describe('StoryModal', () => {
  const mockOnDismiss = jest.fn();
  const mockOnComplete = jest.fn();
  const mockOnScreenChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockStory: Story = {
    id: 'test-story',
    name: 'Test Story',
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
            id: 'button-done',
            type: 'button',
            x: 200,
            y: 400,
            width: 100,
            height: 50,
            opacity: 1,
            hidden: false,
            label: 'Close',
            backgroundColor: '#3B82F6',
            textColor: '#FFFFFF',
            fontSize: 16,
            borderRadius: 8,
            action: { type: 'dismiss' },
          },
        ],
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('should render modal when visible', () => {
    const { getByTestId } = render(
      <StoryModal
        story={mockStory}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByTestId('story-modal')).toBeTruthy();
  });

  it('should render first screen initially', () => {
    const { getByText } = render(
      <StoryModal
        story={mockStory}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByText('Screen 1')).toBeTruthy();
  });

  it('should navigate to next screen when next button is pressed', () => {
    const { getByText, getByTestId } = render(
      <StoryModal
        story={mockStory}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    expect(getByText('Screen 2')).toBeTruthy();
  });

  it('should call onComplete when close button is pressed on last screen', () => {
    const { getByTestId } = render(
      <StoryModal
        story={mockStory}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    // Navigate to last screen
    const nextButton = getByTestId('button-renderer-button-next');
    fireEvent.press(nextButton);

    // Press close on last screen (dismiss action completes with responses)
    const doneButton = getByTestId('button-renderer-button-done');
    fireEvent.press(doneButton);

    expect(mockOnComplete).toHaveBeenCalledTimes(1);
  });

  it('should call onComplete with responses when dismiss button is pressed', () => {
    const storyWithDismiss: Story = {
      ...mockStory,
      screens: [
        {
          ...mockStory.screens[0],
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
      <StoryModal
        story={storyWithDismiss}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    const dismissButton = getByTestId('button-renderer-button-dismiss');
    fireEvent.press(dismissButton);

    expect(mockOnComplete).toHaveBeenCalledTimes(1);
    expect(mockOnComplete).toHaveBeenCalledWith({
      selections: {},
      toggles: {},
    });
  });

  it('should call onScreenChange when screen changes', () => {
    const { getByTestId } = render(
      <StoryModal
        story={mockStory}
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
      <StoryModal
        story={mockStory}
        visible={true}
        onDismiss={mockOnDismiss}
        onComplete={mockOnComplete}
      />
    );

    expect(getByTestId('progress-indicator')).toBeTruthy();
  });

  it('should handle single screen story', () => {
    const singleScreenStory: Story = {
      ...mockStory,
      screens: [mockStory.screens[0]],
    };

    const { getByText, queryByTestId } = render(
      <StoryModal
        story={singleScreenStory}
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
