const React = require('react');

const View = ({ children, ...props }) => React.createElement('View', props, children);
const Text = ({ children, ...props }) => React.createElement('Text', props, children);
const TouchableOpacity = ({ children, ...props }) => React.createElement('TouchableOpacity', props, children);
const ScrollView = ({ children, ...props }) => React.createElement('ScrollView', props, children);
const Image = (props) => React.createElement('Image', props);
const Modal = ({ children, ...props }) => React.createElement('Modal', props, children);
const Animated = {
  View: View,
  Text: Text,
  Image: Image,
  ScrollView: ScrollView,
  Value: jest.fn(() => ({
    setValue: jest.fn(),
    interpolate: jest.fn(() => 0),
    addListener: jest.fn(),
    removeListener: jest.fn(),
  })),
  timing: jest.fn(() => ({
    start: jest.fn((cb) => cb && cb({ finished: true })),
    stop: jest.fn(),
  })),
  spring: jest.fn(() => ({
    start: jest.fn((cb) => cb && cb({ finished: true })),
    stop: jest.fn(),
  })),
  parallel: jest.fn(() => ({
    start: jest.fn((cb) => cb && cb({ finished: true })),
    stop: jest.fn(),
  })),
  sequence: jest.fn(() => ({
    start: jest.fn((cb) => cb && cb({ finished: true })),
    stop: jest.fn(),
  })),
  event: jest.fn(),
};

const Dimensions = {
  get: jest.fn(() => ({ width: 375, height: 812 })),
  addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  removeEventListener: jest.fn(),
};

const Platform = {
  OS: 'ios',
  Version: '16.0',
  select: jest.fn((obj) => obj.ios || obj.default),
};

const StyleSheet = {
  create: (styles) => styles,
  flatten: (style) => style,
  hairlineWidth: 1,
};

const Easing = {
  linear: jest.fn(),
  ease: jest.fn(),
  bezier: jest.fn(() => jest.fn()),
  in: jest.fn(),
  out: jest.fn(),
  inOut: jest.fn(),
};

const useWindowDimensions = jest.fn(() => ({ width: 375, height: 812 }));

module.exports = {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Easing,
  useWindowDimensions,
};
