import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    // Angular components render into a DOM: jsdom gives one without a browser.
    environment: 'jsdom',
    setupFiles: ['tests/setup/angular.ts'],
    include: ['tests/**/*.test.ts'],
    // Worker threads live inside the Vitest process: when the runner stops a hung run, nothing keeps spinning.
    pool: 'threads',
  },
});
