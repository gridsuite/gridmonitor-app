/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { configureStore } from '@reduxjs/toolkit';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../test-utils/msw/server';

import { monitorApi } from './monitor.enhanced';
import type { GetExecutionResultsApiArg } from './monitor.generated';

describe('monitorApi enhancements', () => {
    describe('getExecutionResults', () => {
        it.each([
            {
                description: 'sort is undefined',
                sort: undefined,
                expectedSort: [],
            },
            {
                description: 'sort is an empty array',
                sort: [],
                expectedSort: [],
            },
            {
                description: 'sort is an array with one element',
                sort: ['fault.faultType,asc'],
                expectedSort: ['fault.faultType,asc'],
            },
            {
                description: 'sort is an array with two elements',
                sort: ['fault.faultType,asc', 'feederResults.connectableId,asc'],
                expectedSort: ['fault.faultType,asc', 'feederResults.connectableId,asc'],
            },
        ])('should preserve the original request when $description', async ({ sort, expectedSort }) => {
            // prepare params for the query
            const executionId = 'execution-1';
            const filters = JSON.stringify([
                {
                    column: 'feederResults.connectableId',
                    dataType: 'text',
                    type: 'contains',
                    value: 'AB',
                },
                {
                    column: 'fault.faultType',
                    dataType: 'text',
                    type: 'equals',
                    value: ['BUS'],
                },
            ]);

            // mock the server to capture the request URL
            let receivedUrl: URL | undefined;
            server.use(
                http.get(`http://localhost/api/gateway/monitor/v1/executions/${executionId}/results`, ({ request }) => {
                    // hook to capture the request URL for later assertions
                    receivedUrl = new URL(request.url);
                    return HttpResponse.json('mock-results');
                })
            );

            // create a store only for monitor
            const store = configureStore({
                reducer: {
                    [monitorApi.reducerPath]: monitorApi.reducer,
                },
                middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(monitorApi.middleware),
            });

            const queryArgs: GetExecutionResultsApiArg = {
                executionId,
                resultType: 'ALL_BUSES',
                page: 0,
                size: 25,
                sort: sort as GetExecutionResultsApiArg['sort'],
                filters,
            };

            // call the query to test
            const query = store.dispatch(monitorApi.endpoints.getExecutionResults.initiate(queryArgs));
            try {
                await query.unwrap();
            } finally {
                query.unsubscribe();
            }

            expect(receivedUrl).toBeDefined();

            const { searchParams } = receivedUrl!;

            // Each sort criterion must be a separate query parameter.
            expect(searchParams.getAll('sort')).toEqual(expectedSort);

            // Other query parameters must remain unchanged.
            expect(searchParams.get('resultType')).toBe('ALL_BUSES');
            expect(searchParams.get('page')).toBe('0');
            expect(searchParams.get('size')).toBe('25');
            expect(searchParams.get('filters')).toBe(filters);
        });
    });
});
