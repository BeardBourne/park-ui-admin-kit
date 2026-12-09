import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // A timezone with an offset, as sak's tests: date inputs must convert values to the local date
    env: { TZ: 'Europe/Paris' },
  },
});
