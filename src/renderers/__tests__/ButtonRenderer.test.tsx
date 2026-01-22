import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ButtonRenderer } from '../ButtonRenderer';
import type { ButtonElement, ButtonAction } from '../../types/elements';

describe('ButtonRenderer', () => {
  const mockElement: ButtonElement = {
    id: 'button-1',
    type: 'button',
    x: 50,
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
  };

  const mockOnPress = jest.fn();

  beforeEach(() => {
    mockOnPress.mockClear();
  });

  it('should render button label', () => {
    const { getByText } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    expect(getByText('Get Started')).toBeTruthy();
  });

  it('should apply correct positioning', () => {
    const { getByTestId } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    expect(button.props.style).toMatchObject({
      position: 'absolute',
      left: 50,
      top: 400,
      width: 200,
      height: 50,
    });
  });

  it('should apply background color', () => {
    const { getByTestId } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    expect(button.props.style.backgroundColor).toBe('#3B82F6');
  });

  it('should apply border radius', () => {
    const { getByTestId } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    expect(button.props.style.borderRadius).toBe(8);
  });

  it('should apply opacity', () => {
    const element = { ...mockElement, opacity: 0.8 };
    const { getByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    expect(button.props.style.opacity).toBe(0.8);
  });

  it('should apply text color and font size to label', () => {
    const { getByText } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const label = getByText('Get Started');

    expect(label.props.style).toMatchObject({
      fontSize: 16,
      color: '#FFFFFF',
      fontWeight: '600',
    });
  });

  it('should call onPress with action when pressed', () => {
    const { getByTestId } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledTimes(1);
    expect(mockOnPress).toHaveBeenCalledWith({ type: 'next' });
  });

  it('should not render when hidden is true', () => {
    const element = { ...mockElement, hidden: true };
    const { queryByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );

    expect(queryByTestId('button-renderer-button-1')).toBeNull();
  });

  it('should handle previous action', () => {
    const element = { ...mockElement, action: { type: 'previous' } as ButtonAction };
    const { getByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledWith({ type: 'previous' });
  });

  it('should handle dismiss action', () => {
    const element = { ...mockElement, action: { type: 'dismiss' } as ButtonAction };
    const { getByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledWith({ type: 'dismiss' });
  });

  it('should handle URL action', () => {
    const element = {
      ...mockElement,
      action: { type: 'url', url: 'https://example.com' } as ButtonAction,
    };
    const { getByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledWith({
      type: 'url',
      url: 'https://example.com',
    });
  });

  it('should handle deeplink action', () => {
    const element = {
      ...mockElement,
      action: { type: 'deeplink', uri: 'myapp://screen' } as ButtonAction,
    };
    const { getByTestId } = render(
      <ButtonRenderer element={element} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledWith({
      type: 'deeplink',
      uri: 'myapp://screen',
    });
  });

  it('should center content', () => {
    const { getByTestId } = render(
      <ButtonRenderer element={mockElement} onPress={mockOnPress} />
    );
    const button = getByTestId('button-renderer-button-1');

    expect(button.props.style).toMatchObject({
      justifyContent: 'center',
      alignItems: 'center',
    });
  });
});
