/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import { useUpdateExecutionRetainedMutation } from 'shared/api/monitor-api';

export function useRetainExecution() {
    const [updateExecutionRetainedMutation, mutationResult] = useUpdateExecutionRetainedMutation();

    const updateRetained = useCallback(
        async (executionId: string, retained: boolean) =>
            updateExecutionRetainedMutation({ executionId, body: retained }).unwrap(),
        [updateExecutionRetainedMutation]
    );

    return {
        updateRetained,
        isUpdating: mutationResult.isLoading,
        isError: mutationResult.isError,
        error: mutationResult.error,
    };
}
