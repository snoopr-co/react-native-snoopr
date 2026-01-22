# react-native-snoopr

Beautiful onboarding screens for React Native. Create in dashboard, show in app, update without releases.

## Installation

```bash
npm install react-native-snoopr
# or
yarn add react-native-snoopr
```

### Peer Dependencies

This library requires the following peer dependencies:

```bash
npm install react-native-safe-area-context @react-native-async-storage/async-storage
```

## Quick Start

```tsx
import { SnooprProvider } from 'react-native-snoopr';

function App() {
  return (
    <SnooprProvider apiKey="your-api-key">
      {/* Your app content */}
    </SnooprProvider>
  );
}
```

## Documentation

For full documentation, visit [snoopr.io/docs](https://snoopr.io/docs).

## License

MIT
