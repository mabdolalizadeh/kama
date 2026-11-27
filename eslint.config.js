'use strict';

const js = require('@eslint/js');
const globals = require('globals');
const prettier = require('eslint-config-prettier');
const tseslint = require('typescript-eslint');

const sharedJavaScriptConfig = {
  files: ['**/*.js'],
  rules: {
    ...js.configs.recommended.rules,
    eqeqeq: ['error', 'always'],
  },
};

module.exports = [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/.cache/**',
      '**/.eslintcache',
      '**/.vite/**',
      '**/.next/**',
      '**/.nuxt/**',
      '**/out/**',
      '**/tmp/**',
      '**/generated/**',
      '**/*.generated.*',
      '**/vendor/**',
    ],
  },
  sharedJavaScriptConfig,
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.ts'],
  })),
  {
    files: ['eslint.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: globals.node,
    },
  },
  {
    files: ['kama-server/**/*.ts'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.node,
    },
  },
  {
    files: ['kama-client/**/*.js', 'kama-admin/**/*.js'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.browser,
    },
  },
  prettier,
];
