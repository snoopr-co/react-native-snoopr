import React from 'react';
import { render } from '@testing-library/react-native';
import { ShapeRenderer } from '../ShapeRenderer';
import type { ShapeElement } from '../../types/elements';

describe('ShapeRenderer', () => {
  const mockRectangle: ShapeElement = {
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

  const mockEllipse: ShapeElement = {
    id: 'shape-2',
    type: 'shape',
    x: 50,
    y: 100,
    width: 100,
    height: 100,
    opacity: 1,
    hidden: false,
    shape: 'ellipse',
    fill: '#EF4444',
    strokeWidth: 0,
    strokeColor: '#000000',
  };

  it('should render rectangle shape', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockRectangle} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape).toBeTruthy();
  });

  it('should apply correct positioning', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockRectangle} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style).toMatchObject({
      position: 'absolute',
      left: 50,
      top: 100,
      width: 200,
      height: 100,
    });
  });

  it('should apply fill color', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockRectangle} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.backgroundColor).toBe('#3B82F6');
  });

  it('should apply opacity', () => {
    const element = { ...mockRectangle, opacity: 0.5 };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.opacity).toBe(0.5);
  });

  it('should apply stroke (border) properties', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockRectangle} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style).toMatchObject({
      borderWidth: 2,
      borderColor: '#1E40AF',
    });
  });

  it('should apply border radius for rectangle', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockRectangle} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.borderRadius).toBe(8);
  });

  it('should create circle from ellipse with equal dimensions', () => {
    const { getByTestId } = render(<ShapeRenderer element={mockEllipse} />);
    const shape = getByTestId('shape-renderer-shape-2');

    // For equal width and height, borderRadius should be half of the dimension
    expect(shape.props.style.borderRadius).toBe(50); // 100 / 2
  });

  it('should create ellipse with different dimensions', () => {
    const element = { ...mockEllipse, width: 200, height: 100 };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-2');

    // Should use max dimension divided by 2
    expect(shape.props.style.borderRadius).toBe(100); // max(200, 100) / 2
  });

  it('should not render when hidden is true', () => {
    const element = { ...mockRectangle, hidden: true };
    const { queryByTestId } = render(<ShapeRenderer element={element} />);

    expect(queryByTestId('shape-renderer-shape-1')).toBeNull();
  });

  it('should handle no stroke (strokeWidth = 0)', () => {
    const element = { ...mockRectangle, strokeWidth: 0 };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.borderWidth).toBe(0);
  });

  it('should use explicit borderRadius for rectangle if provided', () => {
    const element = { ...mockRectangle, borderRadius: 16 };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.borderRadius).toBe(16);
  });

  it('should default to 0 borderRadius for rectangle if not provided', () => {
    const element = { ...mockRectangle, borderRadius: undefined };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.borderRadius).toBe(0);
  });

  it('should handle transparent fill', () => {
    const element = { ...mockRectangle, fill: 'transparent' };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.backgroundColor).toBe('transparent');
  });

  it('should handle rgba fill color', () => {
    const element = { ...mockRectangle, fill: 'rgba(59, 130, 246, 0.5)' };
    const { getByTestId } = render(<ShapeRenderer element={element} />);
    const shape = getByTestId('shape-renderer-shape-1');

    expect(shape.props.style.backgroundColor).toBe('rgba(59, 130, 246, 0.5)');
  });
});
