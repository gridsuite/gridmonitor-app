/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
    type ProcessExecution,
    ProcessExecutionTriggerType,
    ProcessStatus,
    ProcessType,
} from '../../../../shared/api/monitor-api';
import { mapStepsInfos, useAutomaticProcessExecutionList } from './use-automatic-process-execution-list';

const { getExecutions } = vi.hoisted(() => ({ getExecutions: vi.fn() }));

vi.mock('../../../../shared/api/monitor-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../../../shared/api/monitor-api')>()),
    useGetAutomaticProcessExecutionsQuery: getExecutions,
}));

const execution: ProcessExecution = {
    id: 'execution-1',
    type: ProcessType.SecurityAnalysis,
    caseName: 'case1',
    status: ProcessStatus.Failed,
    triggerType: ProcessExecutionTriggerType.Auto,
    caseUuid: 'case-1',
    processConfigId: 'config-1',
    executionEnvName: 'environment',
    userId: 'user-1',
    scheduledAt: '2026-01-01T09:55:00Z',
    startedAt: '2026-01-01T10:00:00Z',
    completedAt: '2026-01-01T10:05:00Z',
};

describe('useAutomaticProcessExecutionList', () => {
    it('converts execution dates and preserves the other fields', () => {
        expect(mapStepsInfos(execution)).toEqual({
            ...execution,
            scheduledAt: new Date('2026-01-01T09:55:00Z'),
            startedAt: new Date('2026-01-01T10:00:00Z'),
            completedAt: new Date('2026-01-01T10:05:00Z'),
        });
        expect(
            mapStepsInfos({ ...execution, scheduledAt: undefined, startedAt: undefined, completedAt: undefined })
        ).toMatchObject({ scheduledAt: undefined, startedAt: undefined, completedAt: undefined });
        expect(execution.startedAt).toBe('2026-01-01T10:00:00Z');
    });

    it('exposes mapped data, query state and the refetch function', () => {
        const refetch = vi.fn();
        getExecutions.mockReturnValue({
            data: [execution],
            isError: false,
            isLoading: false,
            isSuccess: true,
            refetch,
        });

        const { result } = renderHook(() => useAutomaticProcessExecutionList());
        expect(result.current).toEqual({
            executions: [mapStepsInfos(execution)],
            isEmpty: false,
            isError: false,
            isLoading: false,
            isSuccess: true,
            refresh: refetch,
        });
        result.current.refresh();
        expect(refetch).toHaveBeenCalledOnce();
    });

    it.each([
        { isLoading: true, isError: false },
        { isLoading: false, isError: true },
    ])('treats missing data as empty while exposing query state: %o', ({ isLoading, isError }) => {
        getExecutions.mockReturnValue({ data: undefined, isLoading, isError, isSuccess: false, refetch: vi.fn() });
        const { result } = renderHook(() => useAutomaticProcessExecutionList());
        expect(result.current).toMatchObject({ executions: [], isEmpty: true, isLoading, isError, isSuccess: false });
    });
});
