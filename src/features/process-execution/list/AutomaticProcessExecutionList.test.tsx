/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
    caseName: 'Named case',
    processConfigId: 'config-1',
    executionEnvName: 'environment',
    userId: 'user-1',
};

describe('AutomaticProcessExecutionList', () => {
    it('displays execution data and opens details from the status link', async () => {
        server.use(
            http.get('*/v1/automatic-executions', () =>
                HttpResponse.json([
                    execution,
                    { ...execution, id: 'execution-2' },
                    { ...execution, id: 'execution-3', caseUuid: 'case-2', caseName: 'Second case' },
                ])
            )
        );
        const { user } = renderWithProviders(
            <>
                <AutomaticProcessExecutionList />
                <LocationObserver />
            </>
        );

        expect(await screen.findAllByText('Named case')).toHaveLength(2);
        expect(screen.getByText('Second case')).toBeVisible();
        expect(screen.getAllByRole('link', { name: 'Failed' })).toHaveLength(3);
        expect(screen.getByRole('columnheader', { name: /^Case/ })).toBeInTheDocument();

        await user.click(screen.getAllByRole('link', { name: 'Failed' })[0]);
        expect(screen.getByTestId(LOCATION_OBSERVER_TEST_ID)).toHaveTextContent('/process/results/execution-1');
    });

    it('navigates to execution details when a row is clicked', async () => {
        server.use(
            http.get('*/v1/automatic-executions', () => HttpResponse.json([execution]))
        );
        const { user } = renderWithProviders(
            <>
                <AutomaticProcessExecutionList />
                <LocationObserver />
            </>
        );
        const caseName = await screen.findByText('Named case');
        const row = caseName.closest('[role="row"]');
        expect(row).not.toBeNull();
        if (!row) throw new Error('Execution row not found');
        await user.click(row);
        expect(screen.getByTestId(LOCATION_OBSERVER_TEST_ID)).toHaveTextContent('/process/results/execution-1');
    });

    it('shows loading and then the empty state without requesting case names', async () => {
        const response = Promise.withResolvers<void>();
        server.use(
            http.get('*/v1/automatic-executions', async () => {
                await response.promise;
                return HttpResponse.json([]);
            })
        );
        renderWithProviders(<AutomaticProcessExecutionList />);
        expect(screen.getByText('Loading process executions...')).toBeVisible();
        response.resolve();
        expect(await screen.findByText('No process executions found.')).toBeVisible();
        expect(screen.queryByText('Loading process executions...')).not.toBeInTheDocument();
    });

    it('does not request case names when executions have no case UUID', async () => {
        server.use(
            http.get('*/v1/automatic-executions', () =>
                HttpResponse.json([{ ...execution, caseUuid: '', caseName: '' }])
            )
        );
        renderWithProviders(<AutomaticProcessExecutionList />);
        expect(await screen.findByRole('link', { name: 'Failed' })).toBeVisible();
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
            http.get('*/v1/automatic-executions', () => HttpResponse.json([execution]))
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
