/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { AutomaticProcessExecutionList } from './AutomaticProcessExecutionList';
import { LOCATION_OBSERVER_TEST_ID, LocationObserver } from '../../../test-utils/create-test-context';
import { renderWithProviders } from '../../../test-utils/render-with-providers';
import { server } from '../../../test-utils/msw/server';

const execution = {
    id: 'execution-1',
    type: 'SECURITY_ANALYSIS',
    status: 'FAILED',
    triggerType: 'AUTO',
    scheduledAt: '2026-01-01T09:55:00Z',
    startedAt: '2026-01-01T10:00:00Z',
    completedAt: '2026-01-01T10:05:00Z',
    caseUuid: 'case-1',
    processConfigId: 'config-1',
    executionEnvName: 'environment',
    userId: 'user-1',
};

describe('AutomaticProcessExecutionList', () => {
    it('loads unique case names, displays execution data and opens details from a case link', async () => {
        const requestedIds: string[][] = [];
        const namesResponse = Promise.withResolvers<void>();
        server.use(
            http.get('*/v1/automatic-executions', () =>
                HttpResponse.json([
                    execution,
                    { ...execution, id: 'execution-2' },
                    { ...execution, id: 'execution-3', caseUuid: 'case-2' },
                ])
            ),
            http.get('*/v1/explore/elements/name', async ({ request }) => {
                requestedIds.push(new URL(request.url).searchParams.getAll('ids'));
                await namesResponse.promise;
                return HttpResponse.json({ 'case-1': 'Named case' });
            })
        );
        const { user } = renderWithProviders(
            <>
                <AutomaticProcessExecutionList />
                <LocationObserver />
            </>
        );

        expect(await screen.findAllByRole('link', { name: 'case-1' })).toHaveLength(2);
        namesResponse.resolve();
        expect(await screen.findAllByRole('link', { name: 'Named case' })).toHaveLength(2);
        expect(screen.getByRole('link', { name: 'case-2' })).toBeVisible();
        expect(screen.getAllByRole('link', { name: 'Failed' })).toHaveLength(3);
        expect(screen.getByRole('columnheader', { name: /^Case/ })).toBeInTheDocument();
        expect(requestedIds).toEqual([['case-1,case-2']]);

        await user.click(screen.getAllByRole('link', { name: 'Named case' })[0]);
        expect(screen.getByTestId(LOCATION_OBSERVER_TEST_ID)).toHaveTextContent('/process/results/execution-1');
    });

    it('navigates to execution details when a row is clicked', async () => {
        server.use(
            http.get('*/v1/automatic-executions', () => HttpResponse.json([execution])),
            http.get('*/v1/explore/elements/name', () => HttpResponse.json({ 'case-1': 'Named case' }))
        );
        const { user } = renderWithProviders(
            <>
                <AutomaticProcessExecutionList />
                <LocationObserver />
            </>
        );
        const link = await screen.findByRole('link', { name: 'Named case' });
        const row = link.closest('[role="row"]');
        expect(row).not.toBeNull();
        if (!row) throw new Error('Execution row not found');
        await user.click(row);
        expect(screen.getByTestId(LOCATION_OBSERVER_TEST_ID)).toHaveTextContent('/process/results/execution-1');
    });

    it('shows loading and then the empty state without requesting case names', async () => {
        const response = Promise.withResolvers<void>();
        const getNames = vi.fn(() => HttpResponse.json({}));
        server.use(
            http.get('*/v1/automatic-executions', async () => {
                await response.promise;
                return HttpResponse.json([]);
            }),
            http.get('*/v1/explore/elements/name', getNames)
        );
        renderWithProviders(<AutomaticProcessExecutionList />);
        expect(screen.getByText('Loading process executions...')).toBeVisible();
        response.resolve();
        expect(await screen.findByText('No process executions found.')).toBeVisible();
        expect(screen.queryByText('Loading process executions...')).not.toBeInTheDocument();
        expect(getNames).not.toHaveBeenCalled();
    });

    it('does not request case names when executions have no case UUID', async () => {
        const getNames = vi.fn(() => HttpResponse.json({}));
        server.use(
            http.get('*/v1/automatic-executions', () => HttpResponse.json([{ ...execution, caseUuid: '' }])),
            http.get('*/v1/explore/elements/name', getNames)
        );
        renderWithProviders(<AutomaticProcessExecutionList />);
        expect(await screen.findByRole('link', { name: 'Failed' })).toBeVisible();
        expect(getNames).not.toHaveBeenCalled();
    });

    it('displays the error state and hides the table and refresh button', async () => {
        server.use(http.get('*/v1/automatic-executions', () => HttpResponse.error()));
        renderWithProviders(<AutomaticProcessExecutionList />);
        expect(await screen.findByText('Unable to load process executions.')).toBeVisible();
        expect(screen.queryByRole('button', { name: 'Refresh' })).not.toBeInTheDocument();
        expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    });

    it('refreshes execution data', async () => {
        server.use(
            http.get('*/v1/automatic-executions', () => HttpResponse.json([execution])),
            http.get('*/v1/explore/elements/name', () => HttpResponse.json({ 'case-1': 'Named case' }))
        );
        const { user } = renderWithProviders(<AutomaticProcessExecutionList />);
        expect(await screen.findByRole('link', { name: 'Failed' })).toBeVisible();
        server.use(
            http.get('*/v1/automatic-executions', () => HttpResponse.json([{ ...execution, status: 'COMPLETED' }]))
        );
        await user.click(screen.getByRole('button', { name: 'Refresh' }));
        expect(await screen.findByRole('link', { name: 'Finished' })).toBeVisible();
        await waitFor(() => expect(screen.queryByRole('link', { name: 'Failed' })).not.toBeInTheDocument());
    });
});
