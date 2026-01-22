import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { SnooprProvider } from '../SnooprProvider';

describe('SnooprProvider', () => {
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should render children', () => {
    const { getByText } = render(
      <SnooprProvider>
        <Text>Test Child</Text>
      </SnooprProvider>
    );

    expect(getByText('Test Child')).toBeTruthy();
  });

  it('should render with apiKey and appId', () => {
    const { getByText } = render(
      <SnooprProvider apiKey="pk_test_123" appId="app_123">
        <Text>Test Child</Text>
      </SnooprProvider>
    );

    expect(getByText('Test Child')).toBeTruthy();
  });

  it('should warn when useStatic is false but credentials missing', () => {
    render(
      <SnooprProvider useStatic={false}>
        <Text>Test Child</Text>
      </SnooprProvider>
    );

    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining('Missing apiKey or appId')
    );
  });

  it('should not warn when useStatic is true', () => {
    render(
      <SnooprProvider useStatic={true}>
        <Text>Test Child</Text>
      </SnooprProvider>
    );

    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should default to static mode', () => {
    render(
      <SnooprProvider>
        <Text>Test Child</Text>
      </SnooprProvider>
    );

    // Should not warn because useStatic defaults to true
    expect(console.warn).not.toHaveBeenCalled();
  });
});
