// @ts-check
// Quality gates for this repo (run by `npm run check`). Thresholds live only here.
// Inline `eslint-disable` comments are ignored (noInlineConfig): fix the code, or ask the user to
// change this file.
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import sonarjs from 'eslint-plugin-sonarjs';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

/**
 * Runtime requests go through Angular's HttpClient only, so every origin the site talks to is
 * visible in one place (allowlist: .context/skills/standards.md › Privacy, dependencies, runtime).
 */
const RAW_NETWORK_GLOBALS = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({
  name,
  message: 'Use HttpClient, and only for an origin on the allowlist in standards.md.',
}));

const FOCUSED_OR_SKIPPED_TESTS = [
  {
    selector:
      "CallExpression[callee.type='MemberExpression'][callee.object.name=/^(describe|it|test|suite)$/][callee.property.name=/^(only|skip|todo|skipIf|runIf|fails)$/]",
    message: 'Fix or delete the test instead of skipping or focusing it.',
  },
  {
    selector: 'CallExpression[callee.name=/^(fdescribe|fit|xdescribe|xit|xtest)$/]',
    message: 'Fix or delete the test instead of skipping or focusing it.',
  },
];

export default defineConfig(
  {
    ignores: ['dist/**', '.angular/**', 'node_modules/**', 'coverage/**', 'public/**'],
  },
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
    },
  },

  // TypeScript: correctness, structure and complexity.
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    plugins: { sonarjs },
    rules: {
      'max-lines': ['error', { max: 500, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': [
        'error',
        { max: 80, skipBlankLines: true, skipComments: true, IIFEs: true },
      ],
      'max-depth': ['error', 4],
      complexity: ['error', 15],
      'sonarjs/cognitive-complexity': ['error', 15],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false },
      ],
      'no-restricted-globals': ['error', ...RAW_NETWORK_GLOBALS],
    },
  },

  // Tests: a describe() callback is one long function, so function length doesn't apply.
  {
    files: ['**/*.spec.ts'],
    rules: {
      'max-lines': ['error', { max: 1000, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
      'no-restricted-syntax': ['error', ...FOCUSED_OR_SKIPPED_TESTS],
    },
  },

  // Angular templates: correctness, accessibility, no $any(), size.
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/no-any': 'error',
      'max-lines': ['error', { max: 600, skipBlankLines: true, skipComments: true }],
    },
  },

  // Node scripts in the repo (check script, configs).
  {
    files: ['scripts/**/*.mjs', '*.mjs'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly' },
    },
  },
);
