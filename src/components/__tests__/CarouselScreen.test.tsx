import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CarouselScreen } from '../CarouselScreen';
import type { Screen } from '../../types/carousel';

describe('CarouselScreen', () => {
  const mockOnButtonAction = jest.fn();

  beforeEach(() => {
    mockOnButtonAction.mockClear();
  });

  const mockScreen: Screen = {
    id: 'screen-1',
    name: 'Welcome',
    order: 0,
    canvas: {
      backgroundColor: '#FFFFFF',
    },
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
        content: 'Welcome!',
        fontFamily: 'System',
        fontSize: 32,
        fontWeight: 700,
        lineHeight: 1.2,
        letterSpacing: 0,
        textAlign: 'center',
        color: '#000000',
      },
      {
        id: 'button-1',
        type: 'button',
        x: 100,
        y: 400,
        width: 200,
        height: 50,
        opacity: 1,
        hidden: false,
        label: 'Get Started',
        backgroundColor: '#3B82F6',
        textColor: '#FFFFFF',
        fontSize: 16,
        borderRadius: 8,
        action: { type: 'next' },
      },
    ],
  };

  it('should render all elements', () => {
    const { getByText } = render(
      <CarouselScreen screen={mockScreen} onButtonAction={mockOnButtonAction} />
    );

    expect(getByText('Welcome!')).toBeTruthy();
    expect(getByText('Get Started')).toBeTruthy();
  });

  it('should set background color from canvas', () => {
    const { getByTestId } = render(
      <CarouselScreen screen={mockScreen} onButtonAction={mockOnButtonAction} />
    );

    const container = getByTestId('carousel-screen-screen-1');
    expect(container.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#FFFFFF' })
    );
  });

  it('should handle different background colors', () => {
    const screenWithDarkBg: Screen = {
      ...mockScreen,
      id: 'screen-2',
      canvas: { backgroundColor: '#1F2937' },
    };

    const { getByTestId } = render(
      <CarouselScreen
        screen={screenWithDarkBg}
        onButtonAction={mockOnButtonAction}
      />
    );

    const container = getByTestId('carousel-screen-screen-2');
    expect(container.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#1F2937' })
    );
  });

  it('should call onButtonAction when button is pressed', () => {
    const { getByTestId } = render(
      <CarouselScreen screen={mockScreen} onButtonAction={mockOnButtonAction} />
    );

    const button = getByTestId('button-renderer-button-1');
    fireEvent.press(button);

    expect(mockOnButtonAction).toHaveBeenCalledTimes(1);
    expect(mockOnButtonAction).toHaveBeenCalledWith({ type: 'next' });
  });

  it('should render screen with no elements', () => {
    const emptyScreen: Screen = {
      id: 'empty-screen',
      name: 'Empty',
      order: 0,
      canvas: { backgroundColor: '#F9FAFB' },
      elements: [],
    };

    const { getByTestId } = render(
      <CarouselScreen
        screen={emptyScreen}
        onButtonAction={mockOnButtonAction}
      />
    );

    const container = getByTestId('carousel-screen-empty-screen');
    expect(container).toBeTruthy();
  });

  it('should render multiple elements in order', () => {
    const screenWithMultipleElements: Screen = {
      id: 'multi-screen',
      name: 'Multi',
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
          content: 'Title',
          fontFamily: 'System',
          fontSize: 32,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: 0,
          textAlign: 'center',
          color: '#000000',
        },
        {
          id: 'text-2',
          type: 'text',
          x: 50,
          y: 180,
          width: 300,
          height: 40,
          opacity: 1,
          hidden: false,
          content: 'Subtitle',
          fontFamily: 'System',
          fontSize: 16,
          fontWeight: 400,
          lineHeight: 1.5,
          letterSpacing: 0,
          textAlign: 'center',
          color: '#6B7280',
        },
        {
          id: 'image-1',
          type: 'image',
          x: 50,
          y: 250,
          width: 300,
          height: 200,
          opacity: 1,
          hidden: false,
          src: 'https://example.com/image.png',
          alt: 'Feature image',
          objectFit: 'cover',
          borderRadius: 8,
        },
      ],
    };

    const { getByText, getByTestId } = render(
      <CarouselScreen
        screen={screenWithMultipleElements}
        onButtonAction={mockOnButtonAction}
      />
    );

    expect(getByText('Title')).toBeTruthy();
    expect(getByText('Subtitle')).toBeTruthy();
    expect(getByTestId('image-renderer-image-1')).toBeTruthy();
  });

  it('should not render hidden elements', () => {
    const screenWithHiddenElement: Screen = {
      id: 'hidden-screen',
      name: 'Hidden',
      order: 0,
      canvas: { backgroundColor: '#FFFFFF' },
      elements: [
        {
          id: 'text-visible',
          type: 'text',
          x: 50,
          y: 100,
          width: 300,
          height: 60,
          opacity: 1,
          hidden: false,
          content: 'Visible',
          fontFamily: 'System',
          fontSize: 32,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: 0,
          textAlign: 'center',
          color: '#000000',
        },
        {
          id: 'text-hidden',
          type: 'text',
          x: 50,
          y: 180,
          width: 300,
          height: 60,
          opacity: 1,
          hidden: true,
          content: 'Hidden',
          fontFamily: 'System',
          fontSize: 32,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: 0,
          textAlign: 'center',
          color: '#000000',
        },
      ],
    };

    const { getByText, queryByText } = render(
      <CarouselScreen
        screen={screenWithHiddenElement}
        onButtonAction={mockOnButtonAction}
      />
    );

    expect(getByText('Visible')).toBeTruthy();
    expect(queryByText('Hidden')).toBeNull();
  });
});
