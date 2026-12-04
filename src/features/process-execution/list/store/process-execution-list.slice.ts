/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { createSlice } from '@reduxjs/toolkit';
import { SortWay, TableSortConfig } from '@gridsuite/commons-ui';
import { tableStateReducers } from 'shared/lib/aggrid-table-state/table-state.reducers';
import { TableState } from 'shared/lib/aggrid-table-state/table-state.type';
import { PROCESS_EXECUTION_LIST, PROCESS_EXECUTION_LIST_STORE } from './process-execution-list.constants';

const initialSortState: TableSortConfig = {
    [PROCESS_EXECUTION_LIST]: [{ colId: 'processScheduledAt', sort: SortWay.DESC }],
};

const initialFilterState = {
    [PROCESS_EXECUTION_LIST]: [],
};

const initialState: TableState = {
    tableSort: {
        [PROCESS_EXECUTION_LIST_STORE]: {
            ...initialSortState,
        },
    },
    tableFilters: {
        [PROCESS_EXECUTION_LIST_STORE]: {
            ...initialFilterState,
        },
    },
};

const processExecutionListSlice = createSlice({
    name: 'processExecutionList',
    initialState,
    reducers: { ...tableStateReducers },
});

export const { setTableSort, setTableFilters } = processExecutionListSlice.actions;

export const processExecutionListReducer = processExecutionListSlice.reducer;
