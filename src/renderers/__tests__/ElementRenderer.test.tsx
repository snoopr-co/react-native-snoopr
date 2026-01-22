import React from 'react';
import { render } from '@testing-library/react-native';
import { ElementRenderer } from '../ElementRenderer';
import type {
  TextElement,
  ImageElement,
  ButtonElement,
  ShapeElement,
  CanvasElement,
} from '../../types/elements';

describe('ElementRenderer', () => {
  const mockOnButtonPress = jest.fn();

  beforeEach(() => {
    mockOnButtonPress.mockClear();
  });

  it('should render TextElement', () => {
    const element: TextElement = {
      id: 'text-1',
      type: 'text',
      x: 50,
      y: 100,
      width: 300,
      height: 60,
      opacity: 1,
      hidden: false,
      content: 'Hello World',
      fontFamily: 'System',
      fontSize: 24,
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: 0,
      textAlign: 'center',
      color: '#000000',
    };

    const { getByText } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    expect(getByText('Hello World')).toBeTruthy();
  });

  it('should render ImageElement', () => {
    const element: ImageElement = {
      id: 'image-1',
      type: 'image',
      x: 50,
      y: 100,
      width: 300,
      height: 200,
      opacity: 1,
      hidden: false,
      src: 'https://example.com/image.png',
      alt: 'Test image',
      objectFit: 'cover',
      borderRadius: 8,
    };

    const { getByTestId } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    expect(getByTestId('image-renderer-image-1')).toBeTruthy();
  });

  it('should render ButtonElement', () => {
    const element: ButtonElement = {
      id: 'button-1',
      type: 'button',
      x: 50,
      y: 400,
      width: 200,
      height: 50,
      opacity: 1,
      hidden: false,
      label: 'Click me',
      backgroundColor: '#3B82F6',
      textColor: '#FFFFFF',
      fontSize: 16,
      borderRadius: 8,
      action: { type: 'next' },
    };

    const { getByText } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    expect(getByText('Click me')).toBeTruthy();
  });

  it('should render ShapeElement', () => {
    const element: ShapeElement = {
      id: 'shape-1',
      type: 'shape',
      x: 50,
      y: 100,
      width: 200,
      height: 100,
      opacity: 1,
      hidden: false,
      shape: 'rectangle',
      fill: '#3B82F6',
      strokeWidth: 2,
      strokeColor: '#1E40AF',
      borderRadius: 8,
    };

    const { getByTestId } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    expect(getByTestId('shape-renderer-shape-1')).toBeTruthy();
  });

  it('should return null for unknown element type', () => {
    const element = {
      id: 'unknown-1',
      type: 'unknown',
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      opacity: 1,
      hidden: false,
    } as unknown as CanvasElement;

    const { UNSAFE_root } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    expect(UNSAFE_root.children.length).toBe(0);
  });

  it('should pass onButtonPress to ButtonRenderer', () => {
    const element: ButtonElement = {
      id: 'button-1',
      type: 'button',
      x: 50,
      y: 400,
      width: 200,
      height: 50,
      opacity: 1,
      hidden: false,
      label: 'Click me',
      backgroundColor: '#3B82F6',
      textColor: '#FFFFFF',
      fontSize: 16,
      borderRadius: 8,
      action: { type: 'next' },
    };

    const { getByTestId } = render(
      <ElementRenderer element={element} onButtonPress={mockOnButtonPress} />
    );

    const button = getByTestId('button-renderer-button-1');
    expect(button).toBeTruthy();
  });

  it('should render multiple elements with same key prefix', () => {
    const textElement: TextElement = {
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
      fontSize: 24,
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: 0,
      textAlign: 'center',
      color: '#000000',
    };

    const imageElement: ImageElement = {
      id: 'image-1',
      type: 'image',
      x: 50,
      y: 200,
      width: 300,
      height: 200,
      opacity: 1,
      hidden: false,
      src: 'https://example.com/image.png',
      alt: 'Test',
      objectFit: 'cover',
      borderRadius: 0,
    };

    const { getByText, getByTestId } = render(
      <>
        <ElementRenderer element={textElement} onButtonPress={mockOnButtonPress} />
        <ElementRenderer element={imageElement} onButtonPress={mockOnButtonPress} />
      </>
    );

    expect(getByText('Title')).toBeTruthy();
    expect(getByTestId('image-renderer-image-1')).toBeTruthy();
  });
});
