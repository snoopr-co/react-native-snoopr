import React from 'react';
import { render } from '@testing-library/react-native';
import { ProgressIndicator } from '../ProgressIndicator';

describe('ProgressIndicator', () => {
  it('should render correct number of dots', () => {
    const { getAllByTestId } = render(
      <ProgressIndicator total={3} current={0} />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(3);
  });

  it('should highlight the current dot', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={3} current={1} />
    );

    const currentDot = getByTestId('progress-dot-1');
    const otherDot = getByTestId('progress-dot-0');

    expect(currentDot.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#000000' })
    );
    expect(otherDot.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#D1D5DB' })
    );
  });

  it('should apply correct styles to active dot', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={5} current={2} />
    );

    const activeDot = getByTestId('progress-dot-2');
    const styles = activeDot.props.style;

    // Check that styles array contains the expected properties
    expect(styles).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 8,
          height: 8,
          borderRadius: 4,
        }),
        expect.objectContaining({
          backgroundColor: '#000000',
        }),
      ])
    );
  });

  it('should apply correct styles to inactive dots', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={3} current={1} />
    );

    const inactiveDot = getByTestId('progress-dot-0');
    const styles = inactiveDot.props.style;

    expect(styles).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          width: 8,
          height: 8,
          borderRadius: 4,
        }),
        expect.objectContaining({
          backgroundColor: '#D1D5DB',
        }),
      ])
    );
  });

  it('should position container absolutely at bottom', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={3} current={0} />
    );

    const container = getByTestId('progress-indicator');

    expect(container.props.style).toEqual(
      expect.objectContaining({
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
      })
    );
  });

  it('should handle first screen', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={4} current={0} />
    );

    const firstDot = getByTestId('progress-dot-0');
    expect(firstDot.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#000000' })
    );
  });

  it('should handle last screen', () => {
    const { getByTestId } = render(
      <ProgressIndicator total={4} current={3} />
    );

    const lastDot = getByTestId('progress-dot-3');
    expect(lastDot.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#000000' })
    );
  });

  it('should not render for single screen carousel', () => {
    const { queryByTestId } = render(
      <ProgressIndicator total={1} current={0} />
    );

    expect(queryByTestId('progress-indicator')).toBeNull();
  });

  it('should handle large number of screens', () => {
    const { getAllByTestId } = render(
      <ProgressIndicator total={10} current={5} />
    );

    const dots = getAllByTestId(/progress-dot-/);
    expect(dots).toHaveLength(10);

    const activeDot = getAllByTestId('progress-dot-5')[0];
    expect(activeDot.props.style).toContainEqual(
      expect.objectContaining({ backgroundColor: '#000000' })
    );
  });
});
