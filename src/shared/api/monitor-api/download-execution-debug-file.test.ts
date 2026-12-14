/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { backendFetchFile } from '@gridsuite/commons-ui';
import { downloadDebugFile } from './download-execution-debug-file';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    backendFetchFile: vi.fn(),
}));

const mockBackendFetchFile = vi.mocked(backendFetchFile);

describe('downloadExecutionDebugFile', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'URL',
            Object.assign(class MockURL extends URL {}, {
                createObjectURL: vi.fn(() => 'blob:debug-file'),
                revokeObjectURL: vi.fn(),
            })
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('sends the download request and downloads the returned file', async () => {
        mockBackendFetchFile.mockResolvedValue(new Blob(['debug data']));
        const createElement = vi.spyOn(document, 'createElement');
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

        await downloadDebugFile('execution-1');

        const [url, request] = mockBackendFetchFile.mock.calls[0];
        expect(url).toContain('/monitor/v1/executions/execution-1/debug-infos');
        expect(request).toEqual({
            method: 'GET',
        });

        const anchor = createElement.mock.results.find((result) => result.type === 'return')?.value as
            HTMLAnchorElement | undefined;
        expect(anchor).toBeDefined();
        expect(anchor?.download).toBe('monitor_debug_archive.zip');
        expect(click).toHaveBeenCalledOnce();
        expect(anchor).not.toBeInTheDocument();
        expect(URL.createObjectURL).toHaveBeenCalledOnce();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:debug-file');
    });
});
