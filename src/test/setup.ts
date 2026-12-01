import '@testing-library/jest-dom/vitest';

// jsdom has no origin-wide lock manager. A single jsdom realm runs synchronously.
if (!navigator.locks) {
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: { request: <T>(_name: string, action: () => T) => Promise.resolve(action()) },
  });
}
