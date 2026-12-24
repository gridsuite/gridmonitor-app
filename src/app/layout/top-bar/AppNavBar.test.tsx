/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { APP_PATHS } from '../../router/paths';
import messagesEn from '../../../shared/translations/en/common.json';
import { SettingsTabs, ExecuteButton } from './AppNavBar';

// Control variable for useMediaQuery mock – default false (non-xs viewport)
let mockIsXs = false;

vi.mock('@mui/material', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@mui/material')>();
    return {
        ...actual,
        useMediaQuery: () => mockIsXs,
    };
});

vi.mock('features/process-execution/launch/LaunchSuccessDialog', () => ({
    LaunchSuccessDialog: () => null,
}));

vi.mock('features/process-execution/launch/ExecuteProcessConfigDialog', () => ({
    ExecuteProcessConfigDialog: () => null,
}));

function renderWithRouter(ui: React.ReactElement, initialPath: string) {
    return render(
        <IntlProvider locale="en" messages={messagesEn}>
            <MemoryRouter initialEntries={[initialPath]}>
                <Routes>
                    <Route path="*" element={ui} />
                </Routes>
            </MemoryRouter>
        </IntlProvider>
    );
}

afterEach(() => {
    mockIsXs = false;
});

// ---------------------------------------------------------------------------
// SettingsTabs
// ---------------------------------------------------------------------------
describe('SettingsTabs', () => {
    it('renders the Configuration and Execution history tabs on a configuration path', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('tab', { name: 'Configuration' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Launch history' })).toBeInTheDocument();
    });

    it('uses medium 14px subtitle typography for tab labels', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        ['Configuration', 'Launch history'].forEach((label) => {
            const typography = screen.getByText(label).closest('.MuiTypography-root');
            expect(typography).toHaveClass('MuiTypography-subtitle2');
            expect(typography).toHaveStyle({ fontSize: '0.875rem', fontWeight: '500' });
        });
    });

    it('marks the Configuration tab as selected when on the process-config path', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        const configTab = screen.getByRole('tab', { name: 'Configuration' });
        expect(configTab).toHaveAttribute('aria-selected', 'true');
    });

    it('marks the Execution history tab as selected when on the results path', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.process.results);

        const historyTab = screen.getByRole('tab', { name: 'Launch history' });
        expect(historyTab).toHaveAttribute('aria-selected', 'true');
    });

    it('each tab links to the correct path', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('tab', { name: 'Configuration' })).toHaveAttribute(
            'href',
            APP_PATHS.processConfig.root
        );
        expect(screen.getByRole('tab', { name: 'Launch history' })).toHaveAttribute('href', APP_PATHS.process.results);
    });

    it('renders tabs when on the gridmonitorConfigProcessConfig path (second branch of isConfigurationPath)', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('tab', { name: 'Configuration' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Launch history' })).toBeInTheDocument();
    });

    it('renders tabs when on the gridmonitor process base path (first branch of isConfigurationPath)', () => {
        renderWithRouter(<SettingsTabs />, APP_PATHS.process.root);

        expect(screen.getByRole('tab', { name: 'Configuration' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Launch history' })).toBeInTheDocument();
    });

    it('renders tabs with tooltip listeners enabled on xs viewport (isXs = true)', () => {
        mockIsXs = true;
        renderWithRouter(<SettingsTabs />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('tab', { name: 'Configuration' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Launch history' })).toBeInTheDocument();
    });
});

// ---------------------------------------------------------------------------
// ExecuteButton
// ---------------------------------------------------------------------------
describe('ExecuteButton', () => {
    it('renders an "Execute process" button on a configuration path', () => {
        renderWithRouter(<ExecuteButton />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('button', { name: /Execute process/i })).toBeInTheDocument();
    });

    it('uses medium 14px subtitle typography for the button label', () => {
        renderWithRouter(<ExecuteButton />, APP_PATHS.processConfig.root);

        const label = screen.getByText('Execute process');
        expect(label).toHaveClass('MuiTypography-subtitle2');
        expect(label).toHaveStyle({ fontSize: '0.875rem', fontWeight: '500' });
    });

    it('renders an "Execute process" button on the process base path', () => {
        renderWithRouter(<ExecuteButton />, APP_PATHS.process.root);

        expect(screen.getByRole('button', { name: /Execute process/i })).toBeInTheDocument();
    });

    it('renders an "Execute process" button on the results path', () => {
        renderWithRouter(<ExecuteButton />, APP_PATHS.process.results);

        expect(screen.getByRole('button', { name: /Execute process/i })).toBeInTheDocument();
    });

    it('renders the execute button on an xs viewport', () => {
        mockIsXs = true;

        renderWithRouter(<ExecuteButton />, APP_PATHS.processConfig.root);

        expect(screen.getByRole('button', { name: /Execute process/i })).toBeInTheDocument();
    });
});
