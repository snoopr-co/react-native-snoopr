import React from 'react';
import { render } from '@testing-library/react-native';
import { ImageRenderer } from '../ImageRenderer';
import type { ImageElement } from '../../types/elements';

describe('ImageRenderer', () => {
  const mockElement: ImageElement = {
    id: 'image-1',
    type: 'image',
    x: 50,
    y: 100,
    width: 300,
    height: 200,
    opacity: 1,
    hidden: false,
    src: 'https://example.com/image.png',
    alt: 'Example image',
    objectFit: 'cover',
    borderRadius: 8,
  };

  it('should render image with correct source', () => {
    const { getByTestId } = render(<ImageRenderer element={mockElement} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.source).toEqual({ uri: 'https://example.com/image.png' });
  });

  it('should apply correct positioning', () => {
    const { getByTestId } = render(<ImageRenderer element={mockElement} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.style).toMatchObject({
      position: 'absolute',
      left: 50,
      top: 100,
      width: 300,
      height: 200,
    });
  });

  it('should apply opacity', () => {
    const element = { ...mockElement, opacity: 0.7 };
    const { getByTestId } = render(<ImageRenderer element={element} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.style.opacity).toBe(0.7);
  });

  it('should apply border radius', () => {
    const { getByTestId } = render(<ImageRenderer element={mockElement} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.style.borderRadius).toBe(8);
  });

  it('should not render when hidden is true', () => {
    const element = { ...mockElement, hidden: true };
    const { queryByTestId } = render(<ImageRenderer element={element} />);

    expect(queryByTestId('image-renderer-image-1')).toBeNull();
  });

  it('should handle cover objectFit', () => {
    const element = { ...mockElement, objectFit: 'cover' as const };
    const { getByTestId } = render(<ImageRenderer element={element} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.resizeMode).toBe('cover');
  });

  it('should handle contain objectFit', () => {
    const element = { ...mockElement, objectFit: 'contain' as const };
    const { getByTestId } = render(<ImageRenderer element={element} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.resizeMode).toBe('contain');
  });

  it('should handle fill objectFit (convert to stretch)', () => {
    const element = { ...mockElement, objectFit: 'fill' as const };
    const { getByTestId } = render(<ImageRenderer element={element} />);
    const image = getByTestId('image-renderer-image-1');

    // React Native uses "stretch" instead of "fill"
    expect(image.props.resizeMode).toBe('stretch');
  });

  it('should set accessibility label from alt', () => {
    const { getByTestId } = render(<ImageRenderer element={mockElement} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.accessible).toBe(true);
    expect(image.props.accessibilityLabel).toBe('Example image');
  });

  it('should handle zero border radius', () => {
    const element = { ...mockElement, borderRadius: 0 };
    const { getByTestId } = render(<ImageRenderer element={element} />);
    const image = getByTestId('image-renderer-image-1');

    expect(image.props.style.borderRadius).toBe(0);
  });
});
