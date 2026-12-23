/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import '@testing-library/jest-dom/vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useFormContext } from 'react-hook-form';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../../test-utils/render-with-providers';
import { server } from '../../../../test-utils/msw/server';
import { ChangeAutomaticProcessConfigDialog } from './ChangeAutomaticProcessConfigDialog';
import { ProcessType } from '../../../../shared/api/monitor-api';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    DirectoryItemsInput: ({ name }: { name: string }) => {
        const { setValue } = useFormContext();
        return (
            <button
                type="button"
                data-testid="directory-items-input-validate"
                aria-label="select configuration"
                onClick={() =>
                    setValue(name, [{ id: 'config_UUID', name: 'config_NAME' }], {
                        shouldValidate: true,
                        shouldDirty: true,
                    })
                }
            />
        );
    },
}));

vi.mock('shared/ui/AppDialog', () => ({
    AppDialog: ({
        open,
        onClose,
        onConfirm,
        confirmDisabled,
        title,
        children,
    }: {
        open: boolean;
        onClose: () => void;
        onConfirm: () => void;
        confirmDisabled: boolean;
        title: React.ReactNode;
        children: React.ReactNode;
    }) =>
        open ? (
            <div role="dialog">
                {title}
                {children}
                <button type="button" aria-label="close" onClick={onClose} />
                <button type="button" aria-label="confirm" onClick={onConfirm} disabled={confirmDisabled} />
            </div>
        ) : null,
}));

const onClose = vi.fn();

describe('ChangeAutomaticProcessConfigDialog', () => {
    it('sends the selected configuration and closes the dialog', async () => {
        let receivedBody: unknown;
        server.use(
            http.put('*/v1/automatic-process-configs/SECURITY_ANALYSIS', async ({ request }) => {
                receivedBody = await request.text();
                return new HttpResponse(null, { status: 200 });
            })
        );
        renderWithProviders(
            <ChangeAutomaticProcessConfigDialog open processType={ProcessType.SecurityAnalysis} onClose={onClose} />
        );

        expect(screen.getByRole('button', { name: 'confirm' })).toBeDisabled();

        fireEvent.click(screen.getByTestId('directory-items-input-validate'));
        await waitFor(() => expect(screen.getByRole('button', { name: 'confirm' })).toBeEnabled());
        fireEvent.click(screen.getByRole('button', { name: 'confirm' }));

        await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
        expect(receivedBody).toBe(JSON.stringify({ configUuid: 'config_UUID' }));
    });
});
