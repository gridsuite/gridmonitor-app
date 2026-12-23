/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { renderHook } from '@testing-library/react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    invalidateAutomaticProcessExecutionsLists,
    invalidateProcessExecutionReports,
    invalidateProcessExecutionReportsSeverities,
    invalidateProcessExecution,
    invalidateProcessExecutionsLists,
    invalidateProcessExecutionSteps,
} from '../../shared/api/monitor-api';
import { createTestContext } from '../../test-utils/create-test-context';
import { useMonitorDataInvalidationsListener } from './use-monitor-data-invalidation-listener';

vi.mock('shared/api/monitor-api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../shared/api/monitor-api')>();

    return {
        ...actual,
        invalidateAutomaticProcessExecutionsLists: vi.fn(),
        invalidateProcessExecutionsLists: vi.fn(),
        invalidateProcessExecutionReports: vi.fn(),
        invalidateProcessExecutionReportsSeverities: vi.fn(),
        invalidateProcessExecution: vi.fn(),
        invalidateProcessExecutionSteps: vi.fn(),
    };
});

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();

    return {
        ...actual,
        useNotificationsListener: vi.fn(),
    };
});

describe('useProcessInvalidationListener', () => {
    let listenerCallbackMessage: ((event: MessageEvent) => void) | undefined;

    beforeEach(() => {
        vi.clearAllMocks();
        listenerCallbackMessage = undefined;

        vi.mocked(useNotificationsListener).mockImplementation((_urlKey, options) => {
            listenerCallbackMessage = options.listenerCallbackMessage;
        });
    });

    it('registers a notifications listener on the monitor channel', () => {
        const { wrapper } = createTestContext();

        expect(listenerCallbackMessage).not.toBeDefined();
        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        expect(useNotificationsListener).toHaveBeenCalledWith(NotificationsUrlKeys.MONITOR, {
            listenerCallbackMessage: expect.any(Function),
        });
        expect(listenerCallbackMessage).toBeDefined();
    });

    it('invalidates process execution lists when receiving a matching update type', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_UPDATED' },
            }),
        } as MessageEvent);

        expect(invalidateProcessExecutionsLists).toHaveBeenCalledTimes(1);
    });

    it('invalidates automatic process execution lists when receiving a matching update type', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_UPDATED' },
            }),
        } as MessageEvent);

        expect(invalidateAutomaticProcessExecutionsLists).toHaveBeenCalledTimes(1);
        expect(invalidateAutomaticProcessExecutionsLists).toHaveBeenCalledWith(expect.anything());
    });

    it('invalidates a process execution when receiving an execution update with executionId', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_UPDATED', processExecutionId: 'execution-1' },
            }),
        } as MessageEvent);

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_UPDATED', processExecutionId: 'execution-2' },
            }),
        } as MessageEvent);

        expect(invalidateProcessExecution).toHaveBeenNthCalledWith(1, expect.anything(), 'execution-1');
        expect(invalidateProcessExecution).toHaveBeenNthCalledWith(2, expect.anything(), 'execution-2');
        expect(invalidateProcessExecutionSteps).not.toHaveBeenCalled();
        expect(invalidateProcessExecutionReports).not.toHaveBeenCalled();
        expect(invalidateProcessExecutionReportsSeverities).not.toHaveBeenCalled();
    });

    it('invalidates process steps and reports when receiving a step update with executionId', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_STEPS_UPDATED', processExecutionId: 'execution-1' },
            }),
        } as MessageEvent);

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: { updateType: 'PROCESS_EXECUTION_STEPS_UPDATED', processExecutionId: 'execution-2' },
            }),
        } as MessageEvent);

        expect(invalidateProcessExecutionSteps).toHaveBeenNthCalledWith(1, expect.anything(), 'execution-1');
        expect(invalidateProcessExecutionSteps).toHaveBeenNthCalledWith(2, expect.anything(), 'execution-2');

        expect(invalidateProcessExecutionReports).toHaveBeenNthCalledWith(1, expect.anything(), 'execution-1');
        expect(invalidateProcessExecutionReports).toHaveBeenNthCalledWith(2, expect.anything(), 'execution-2');

        expect(invalidateProcessExecutionReportsSeverities).toHaveBeenNthCalledWith(
            1,
            expect.anything(),
            'execution-1'
        );
        expect(invalidateProcessExecutionReportsSeverities).toHaveBeenNthCalledWith(
            2,
            expect.anything(),
            'execution-2'
        );
        expect(invalidateProcessExecution).not.toHaveBeenCalled();
    });

    it('does nothing when updateType is not matching', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: {
                    updateType: 'unknown',
                },
            }),
        } as MessageEvent);

        expect(invalidateProcessExecutionsLists).not.toHaveBeenCalled();
    });

    it('does nothing when updateType is missing', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        listenerCallbackMessage?.({
            data: JSON.stringify({
                headers: {},
            }),
        } as MessageEvent);

        expect(invalidateProcessExecutionsLists).not.toHaveBeenCalled();
    });

    it('throws on invalid JSON payloads', () => {
        const { wrapper } = createTestContext();

        renderHook(() => useMonitorDataInvalidationsListener(), { wrapper });

        expect(() => {
            listenerCallbackMessage?.({
                data: 'not-json',
            } as MessageEvent);
        }).toThrow(SyntaxError);
        expect(invalidateProcessExecutionsLists).not.toHaveBeenCalled();
    });
});
