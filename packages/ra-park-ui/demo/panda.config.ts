import { defineConfig } from '@pandacss/dev';
import { withRaParkUi } from '../panda/config';

// The demo's CSS, as an app on the stock Park UI theme would set it up. Its runtime is the package's own
// `styled-system`, generated from the same presets, so this codegen output is not used.
export default defineConfig(
  withRaParkUi(
    {
      preflight: true,
      jsxFramework: 'react',
      outdir: 'styled-system',
      include: ['./**/*.{ts,tsx}'],
      exclude: ['./styled-system/**'],
      globalCss: { extend: { html: { colorPalette: 'neutral' } } },
      // Variants the demo passes to kit components, which the kit's own list leaves to the app.
      staticCss: { recipes: { badge: [{ variant: ['solid'] }] } },
    },
    { packageDir: '..', staticCss: 'used' }
  )
);
