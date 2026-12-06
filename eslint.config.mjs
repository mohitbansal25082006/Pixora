import base from '@eslint/js';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
export default ts.config(
  {
    ignores: [
      'node_modules/**',
      '.wxt/**',
      '.output/**',
      'artifacts/**',
      'playwright-report/**',
      'coverage/**',
    ],
  },
  base.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['**/*.{tsx,ts}'],
    plugins: { 'react-hooks': hooks },
    rules: { ...hooks.configs.recommended.rules },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        URL: 'readonly',
        document: 'readonly',
        window: 'readonly',
        chrome: 'readonly',
        navigator: 'readonly',
        performance: 'readonly',
        indexedDB: 'readonly',
        setTimeout: 'readonly',
        location: 'readonly',
        getComputedStyle: 'readonly',
      },
    },
  },
);
