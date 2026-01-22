// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Silence console warnings in tests
global.console = {
  ...console,
  // Uncomment to suppress specific console methods in tests
  // warn: jest.fn(),
  // error: jest.fn(),
};
