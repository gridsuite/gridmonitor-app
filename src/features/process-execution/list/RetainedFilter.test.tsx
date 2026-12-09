/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { renderWithProviders } from '../../../test-utils/render-with-providers';
import { server } from '../../../test-utils/msw/server';
import { ProcessExecutionList } from './ProcessExecutionList';

it('filters retained, not retained and unspecified executions', async () => {
    const execution = {
        type: 'SECURITY_ANALYSIS',
        status: 'FAILED',
        scheduledAt: '2026-01-01T09:55:00Z',
        startedAt: '2026-01-01T10:00:00Z',
        completedAt: '2026-01-01T10:05:00Z',
    };
    server.use(
        http.get('*/v1/executions', () =>
            HttpResponse.json([
                { ...execution, id: 'one', userIdentity: 'Retained user', retained: true },
                { ...execution, id: 'two', userIdentity: 'Other user', retained: false },
                { ...execution, id: 'three', userIdentity: 'Unspecified user' },
            ])
        )
    );
    const { container, user } = renderWithProviders(<ProcessExecutionList />);
    expect(await screen.findByText('Retained user')).toBeVisible();
    const header = container.querySelector<HTMLElement>('.ag-header-cell[col-id="retained"]');
    if (!header) throw new Error('Retained column header not found');
    await user.hover(header);
    await user.click(within(header).getByTestId('FilterAltIcon'));

    expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'True only' }));
    await waitFor(() => {
        expect(screen.getByText('Retained user')).toBeVisible();
        expect(screen.queryByText('Other user')).not.toBeInTheDocument();
        expect(screen.queryByText('Unspecified user')).not.toBeInTheDocument();
    });
    await user.click(screen.getByRole('radio', { name: 'False only' }));
    await waitFor(() => {
        expect(screen.queryByText('Retained user')).not.toBeInTheDocument();
        expect(screen.getByText('Other user')).toBeVisible();
        expect(screen.getByText('Unspecified user')).toBeVisible();
    });
    await user.click(screen.getByRole('radio', { name: 'All' }));
    await waitFor(() => {
        expect(screen.getByText('Retained user')).toBeVisible();
        expect(screen.getByText('Other user')).toBeVisible();
        expect(screen.getByText('Unspecified user')).toBeVisible();
    });
});
