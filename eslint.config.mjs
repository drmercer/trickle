// @ts-check

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import eslintPluginAstro from 'eslint-plugin-astro';
import eslintPluginReact from 'eslint-plugin-react';
import * as reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  // eslint.configs.recommended, // disabled because it enables rules like no-undef which TS already handles
  tseslint.configs.recommended,
  eslintPluginPrettierRecommended,
  eslintPluginAstro.configs.recommended,
  eslintPluginReact.configs.flat.recommended,
  reactHooks.configs['recommended-latest'],
  {
    rules: {
      // most of these could be cleaned up someday and enabled
      'prefer-spread': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/triple-slash-reference': 'off',
      // not needed with Preact
      'react/react-in-jsx-scope': 'off',
      // don't really see a reason to care about this
      'react/no-unescaped-entities': 'off',
    },
  },
  { // allow require imports in bangle
    files: [
      'src/bangle/**/*.ts',
    ],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  { // global ignores
    ignores: [
      '.astro',
      '.github',
      '.vercel',
      '.vscode',
      'bin',
      'dist',
      'docs',
      'node_modules',
      'public',
      'scripts',
      // ignore built js in webext dir
      'webext/**/*.js',
      // ignore bangle types, which are downloaded from GitHub
      'src/bangle/types/main.d.ts',
    ]
  }
);

