/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vitest/config';
import svgr from 'vite-plugin-svgr';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
    // Replicate only the vite settings needed for tests.
    // Intentionally excludes babel-plugin-react-compiler (unnecessary overhead
    // in tests) and dev-only plugins (checker, server, preview).
    plugins: [
        react(), // no babel-plugin-react-compiler
        svgr(),
        tsconfigPaths(),
    ],
    base: './',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            assets: path.resolve(__dirname, './src/assets'),
        },
    },
    build: {
        outDir: 'build',
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './vitest.setup.ts',
        css: true,
        clearMocks: true,
        restoreMocks: true,
        coverage: {
            reporter: ['text', 'lcov'],
            include: ['src/**/*.{ts,tsx}'],
            exclude: [
                '**/*.test.ts',
                '**/*.test.tsx',
                '**/*.spec.ts',
                '**/*.spec.tsx',
                '**/__tests__/**',
                'src/test-utils/**',
                'src/**/*.generated.ts',
                'src/types/**',
                'src/**/*.d.ts',
                'src/**/*.type.ts',
            ],
        },
    },
});
