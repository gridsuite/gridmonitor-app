/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { createSlice } from '@reduxjs/toolkit';
import { TableSortConfig } from '@gridsuite/commons-ui';
import { tableStateReducers } from 'shared/lib/aggrid-table-state/table-state.reducers';
import { TableState } from 'shared/lib/aggrid-table-state/table-state.type';
import { PROCESS_EXECUTION_LOGS, PROCESS_EXECUTION_LOGS_STORE } from './process-logs.constants';

const initialSortState: TableSortConfig = {
    [PROCESS_EXECUTION_LOGS]: [],
};

const initialFilterState = {
    [PROCESS_EXECUTION_LOGS]: [],
};

const initialState: TableState = {
    tableSort: {
        [PROCESS_EXECUTION_LOGS_STORE]: {
            ...initialSortState,
        },
    },
    tableFilters: {
        [PROCESS_EXECUTION_LOGS_STORE]: {
            ...initialFilterState,
        },
    },
};

const processLogsSlice = createSlice({
    name: 'processLogs',
    initialState,
    reducers: { ...tableStateReducers },
});

export const { setTableSort, setTableFilters } = processLogsSlice.actions;

export const processLogsReducer = processLogsSlice.reducer;
