// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import js from '@eslint/js';
import globals from 'globals';

export default [
    {
        ignores: [
            'node_modules/**',
            'dist/**',
            '.flatpak/**',
        ],
    },
    js.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.node,
                global: 'readonly',
                imports: 'readonly',
                log: 'readonly',
                logError: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
            },
        },
        rules: {
            'array-callback-return': 'error',
            'block-scoped-var': 'error',
            'brace-style': ['error', '1tbs', { 'allowSingleLine': false }],
            'curly': ['error', 'all'],
            'eqeqeq': ['error', 'always'],
            'indent': ['error', 4, {
                'SwitchCase': 1,
            }],
            'no-alert': 'error',
            'no-console': 'off',
            'no-implicit-coercion': 'error',
            'no-lonely-if': 'error',
            'no-multi-spaces': 'error',
            'no-return-assign': 'error',
            'no-shadow': 'error',
            'no-trailing-spaces': 'error',
            'no-undef': 'error',
            'no-unused-vars': ['error', {
                'argsIgnorePattern': '^_',
                'caughtErrors': 'none',
            }],
            'no-useless-return': 'error',
            'no-var': 'error',
            'object-curly-spacing': ['error', 'always'],
            'prefer-const': 'error',
            'quotes': ['error', 'single', {
                'avoidEscape': true,
            }],
            'semi': ['error', 'always'],
            'space-before-blocks': 'error',
            'space-before-function-paren': ['error', {
                'anonymous': 'always',
                'named': 'never',
                'asyncArrow': 'always',
            }],
            'yoda': 'error',
        },
    },
];
