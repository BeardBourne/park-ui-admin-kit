import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules', 'styled-system', 'coverage'] },
  { linterOptions: { reportUnusedDisableDirectives: 'off' } },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Test fixtures declare values that are read as types or only by the runner.
  {
    files: [
      'src/**/*.test.ts',
      'src/**/*.test.tsx',
      'panda/**/*.test.ts',
      'panda/**/*.testing.ts',
    ],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      'no-restricted-imports': 'off',
    },
  },
  // The headless core must stay usable without the UI kit: views and UI-kit imports belong in src/components.
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/components/**',
                '@ark-ui/*',
                '@pandacss/*',
                '@mui/*',
                'react-admin',
              ],
              message:
                'src/core is headless: views and UI-kit imports belong in src/components.',
            },
          ],
        },
      ],
    },
  }
);
