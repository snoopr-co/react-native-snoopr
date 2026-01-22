import React from 'react';
import { render } from '@testing-library/react-native';
import { TextRenderer } from '../TextRenderer';
import type { TextElement } from '../../types/elements';

describe('TextRenderer', () => {
  const mockElement: TextElement = {
    id: 'text-1',
    type: 'text',
    x: 50,
    y: 100,
    width: 300,
    height: 60,
    opacity: 1,
    hidden: false,
    content: 'Welcome to Snoopr!',
    fontFamily: 'System',
    fontSize: 32,
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: 0,
    textAlign: 'center',
    color: '#000000',
  };

  it('should render text content', () => {
    const { getByText } = render(<TextRenderer element={mockElement} />);
    expect(getByText('Welcome to Snoopr!')).toBeTruthy();
  });

  it('should apply correct positioning', () => {
    const { getByText } = render(<TextRenderer element={mockElement} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style).toMatchObject({
      position: 'absolute',
      left: 50,
      top: 100,
      width: 300,
      height: 60,
    });
  });

  it('should apply typography styles', () => {
    const { getByText } = render(<TextRenderer element={mockElement} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style).toMatchObject({
      fontSize: 32,
      fontFamily: 'System',
      fontWeight: '700',
      textAlign: 'center',
      color: '#000000',
    });
  });

  it('should apply opacity', () => {
    const element = { ...mockElement, opacity: 0.5 };
    const { getByText } = render(<TextRenderer element={element} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style.opacity).toBe(0.5);
  });

  it('should calculate lineHeight correctly', () => {
    const { getByText } = render(<TextRenderer element={mockElement} />);
    const text = getByText('Welcome to Snoopr!');

    // lineHeight should be fontSize * lineHeight multiplier (32 * 1.2 = 38.4)
    expect(text.props.style.lineHeight).toBe(38.4);
  });

  it('should apply letterSpacing', () => {
    const element = { ...mockElement, letterSpacing: 2 };
    const { getByText } = render(<TextRenderer element={element} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style.letterSpacing).toBe(2);
  });

  it('should not render when hidden is true', () => {
    const element = { ...mockElement, hidden: true };
    const { queryByText } = render(<TextRenderer element={element} />);

    expect(queryByText('Welcome to Snoopr!')).toBeNull();
  });

  it('should handle left alignment', () => {
    const element = { ...mockElement, textAlign: 'left' as const };
    const { getByText } = render(<TextRenderer element={element} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style.textAlign).toBe('left');
  });

  it('should handle right alignment', () => {
    const element = { ...mockElement, textAlign: 'right' as const };
    const { getByText } = render(<TextRenderer element={element} />);
    const text = getByText('Welcome to Snoopr!');

    expect(text.props.style.textAlign).toBe('right');
  });

  it('should handle different font weights', () => {
    const weights: Array<400 | 500 | 600 | 700> = [400, 500, 600, 700];

    weights.forEach((weight) => {
      const element = { ...mockElement, fontWeight: weight };
      const { getByText } = render(<TextRenderer element={element} />);
      const text = getByText('Welcome to Snoopr!');

      expect(text.props.style.fontWeight).toBe(String(weight));
    });
  });
});
