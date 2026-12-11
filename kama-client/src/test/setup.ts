import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => cleanup());

// jsdom does not implement IntersectionObserver, which framer-motion uses for
// viewport-triggered animations. The smoke test only needs the element to
// render, so a no-op observer is enough.
vi.stubGlobal(
  'IntersectionObserver',
  class IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds: number[] = [];

    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  },
);
