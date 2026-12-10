/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createTestContext } from '../../../test-utils/create-test-context';
import { server } from '../../../test-utils/msw/server';
import { monitorApi } from './monitor.enhanced';

describe('updateExecutionRetained', () => {
    it.each([true, false])('sends %s as a JSON boolean', async (retained) => {
        const onRequest = vi.fn();
        server.use(
            http.put('*/v1/executions/execution-1/retained', async ({ request }) => {
                onRequest(request.headers.get('content-type'), await request.text());
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { store } = createTestContext();

        await store
            .dispatch(
                monitorApi.endpoints.updateExecutionRetained.initiate({ executionId: 'execution-1', body: retained })
            )
            .unwrap();

        expect(onRequest).toHaveBeenCalledOnce();
        expect(onRequest).toHaveBeenCalledWith('application/json', String(retained));
    });
});
