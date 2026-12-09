import pandacss from '@pandacss/dev/postcss';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { raParkUiViteAlias } from '../panda/vite.ts';

const demo = import.meta.dirname;

export default defineConfig({
  root: demo,
  plugins: [react()],
  // As an app on its own recipes does. The package's own output stands in for the app's here, which is also what the
  // kit's `exports` resolve to without the alias.
  resolve: { alias: raParkUiViteAlias(`${demo}/../styled-system`) },
  css: {
    postcss: {
      plugins: [pandacss({ configPath: `${demo}/panda.config.ts`, cwd: demo })],
    },
  },
  // The Cognito sign-in is its own page, as the main demo's admin is always signed in.
  build: {
    rollupOptions: { input: [`${demo}/index.html`, `${demo}/cognito.html`] },
  },
  server: { port: 3050 },
});
