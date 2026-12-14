/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '../../../test-utils/render-with-providers';
import { server } from '../../../test-utils/msw/server';
import { ProcessExecutionList } from './ProcessExecutionList';
import { LOCATION_OBSERVER_TEST_ID, LocationObserver } from '../../../test-utils/create-test-context';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return {
        ...actual,
        useCustomAggridColumnFilter: (
            colId: string,
            filterParams: Parameters<typeof actual.useCustomAggridColumnFilter>[1]
        ) => actual.useCustomAggridColumnFilter(colId, { ...filterParams, debounceMs: 0 }),
        fetchElementNames: vi.fn().mockResolvedValue({
            'process-config-1': 'Security Analysis configuration',
            'case-1': 'Test case',
        }),
        UserAvatar: ({ label }: { label: string }) => <span>{label}</span>,
    };
});

const execution = {
    id: 'execution-1',
    type: 'SECURITY_ANALYSIS',
    status: 'FAILED',
    scheduledAt: '2026-01-01T09:55:00Z',
    startedAt: '2026-01-01T10:00:00Z',
    completedAt: '2026-01-01T10:05:00Z',
    caseUuid: 'case-1',
    processConfigId: 'process-config-1',
};

describe('ProcessExecutionListPage', () => {
    it('displays execution data and opens the selected execution details', async () => {
        server.use(
            http.get('*/v1/executions', () => HttpResponse.json([execution])),
            http.get('*/v1/executions/execution-1', () => HttpResponse.json(execution)),
            http.get('*/v1/executions/execution-1/step-infos', () =>
                HttpResponse.json([{ id: 'step-1', stepOrder: 1, stepType: 'LOADFLOW', status: 'COMPLETED' }])
            )
        );
        const { user } = renderWithProviders(
            <>
                <ProcessExecutionList />
                <LocationObserver />
            </>
        );
        expect(await screen.findByText('Security analysis')).toBeVisible();
        expect(screen.getByRole('link', { name: 'Failed' })).toBeVisible();
        expect(screen.getByRole('columnheader', { name: /^Status/ })).toBeInTheDocument();
        await user.click(screen.getByRole('link', { name: 'Failed' }));
        expect(screen.getByTestId(LOCATION_OBSERVER_TEST_ID)).toHaveTextContent('/process/results/execution-1');
    });

    it('shows loading until the request resolves, then shows the empty state', async () => {
        const response = Promise.withResolvers<void>();
        server.use(
            http.get('*/v1/executions', async () => {
                await response.promise;
                return HttpResponse.json([]);
            })
        );
        renderWithProviders(<ProcessExecutionList />);
        expect(screen.getByText('Loading process executions...')).toBeVisible();
        response.resolve();
        expect(await screen.findByText('No process executions found.')).toBeVisible();
        expect(screen.queryByText('Loading process executions...')).not.toBeInTheDocument();
    });

    it('displays the error state', async () => {
        server.use(http.get('*/v1/executions', () => HttpResponse.error()));
        renderWithProviders(<ProcessExecutionList />);
        expect(await screen.findByText('Unable to load process executions.')).toBeVisible();
    });

    it('refreshes the execution status', async () => {
        server.use(http.get('*/v1/executions', () => HttpResponse.json([execution])));
        const { user } = renderWithProviders(<ProcessExecutionList />);
        expect(await screen.findByRole('link', { name: 'Failed' })).toBeVisible();
        server.use(http.get('*/v1/executions', () => HttpResponse.json([{ ...execution, status: 'COMPLETED' }])));
        await user.click(screen.getByRole('button', { name: 'Refresh' }));
        expect(await screen.findByRole('link', { name: 'Finished' })).toBeVisible();
        await waitFor(() => expect(screen.queryByRole('link', { name: 'Failed' })).not.toBeInTheDocument());
    });

    it('shows, sorts and filters retained executions, including executions without a retention flag', async () => {
        server.use(
            http.get('*/v1/executions', () =>
                HttpResponse.json([
                    { ...execution, id: 'retained', userIdentity: 'Retained user', retained: true },
                    { ...execution, id: 'not-retained', userIdentity: 'Not retained user', retained: false },
                    { ...execution, id: 'unspecified', userIdentity: 'Unspecified user' },
                ])
            )
        );
        const { container, user } = renderWithProviders(<ProcessExecutionList />);
        expect(await screen.findByText('Retained user')).toBeVisible();
        expect(screen.getAllByTestId('SafetyCheckIcon')).toHaveLength(1);
        expect(screen.getByText('Not retained user')).toBeVisible();
        expect(screen.getByText('Unspecified user')).toBeVisible();

        const launchedByHeader = container.querySelector<HTMLElement>('.ag-header-cell[col-id="processLaunchedBy"]');
        expect(launchedByHeader).not.toBeNull();
        if (!launchedByHeader) throw new Error('Launched by column header not found');
        await user.click(within(launchedByHeader).getByText('Launched by'));
        await waitFor(() => {
            const rowIndex = (userName: string) => {
                const row = screen.getByText(userName).closest('[role="row"]');
                expect(row).not.toBeNull();
                return Number(row?.getAttribute('aria-rowindex'));
            };
            expect(rowIndex('Not retained user')).toBeLessThan(rowIndex('Retained user'));
            expect(rowIndex('Retained user')).toBeLessThan(rowIndex('Unspecified user'));
        });

        const header = container.querySelector<HTMLElement>('.ag-header-cell[col-id="retained"]');
        expect(header).not.toBeNull();
        if (!header) throw new Error('Retained column header not found');
        expect(header).toHaveTextContent('');
        await user.hover(header);
        const filterIcon = within(header).getByTestId('FilterAltIcon');
        await user.click(filterIcon);
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'true' }));
        await waitFor(() => {
            expect(screen.getByText('Retained user')).toBeVisible();
            expect(screen.queryByText('Not retained user')).not.toBeInTheDocument();
            expect(screen.queryByText('Unspecified user')).not.toBeInTheDocument();
        });

        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: 'false' }));
        await waitFor(() => {
            expect(screen.queryByText('Retained user')).not.toBeInTheDocument();
            expect(screen.getByText('Not retained user')).toBeVisible();
            expect(screen.getByText('Unspecified user')).toBeVisible();
        });

        await user.click(screen.getByTestId('ClearIcon'));
        await waitFor(() => {
            expect(screen.getByText('Retained user')).toBeVisible();
            expect(screen.getByText('Not retained user')).toBeVisible();
            expect(screen.getByText('Unspecified user')).toBeVisible();
        });
    });
});
