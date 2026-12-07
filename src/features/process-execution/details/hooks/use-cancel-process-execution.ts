/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import { useCancelProcessMutation } from '../../../../shared/api/monitor-api';

export function useCancelProcessExecution() {
    const [cancelProcessExecutionMutation, mutationResult] = useCancelProcessMutation();

    const cancelProcessExecution = useCallback(
        async (executionId: string) => {
            const result = await cancelProcessExecutionMutation({ executionId }).unwrap();
            return result;
        },
        [cancelProcessExecutionMutation]
    );

    return {
        cancelProcessExecution,
        isCanceling: mutationResult.isLoading,
        isError: mutationResult.isError,
        error: mutationResult.error,
    };
}
