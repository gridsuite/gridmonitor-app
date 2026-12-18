/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { createSlice } from '@reduxjs/toolkit';
import { TableType } from '@gridsuite/commons-ui';
import { tableStateReducers } from 'shared/lib/aggrid-table-state/table-state.reducers';
import { TableState } from 'shared/lib/aggrid-table-state/table-state.type';

const initialState: TableState = {
    tableSort: {
        [TableType.SecurityAnalysis]: {},
        [TableType.ShortcircuitAnalysis]: {},
        [TableType.Loadflow]: {},
        [TableType.PccMin]: {},
    },
    tableFilters: {
        [TableType.SecurityAnalysis]: {},
        [TableType.ShortcircuitAnalysis]: {},
        [TableType.Loadflow]: {},
        [TableType.PccMin]: {},
    },
};

const processExecutionResultSlice = createSlice({
    name: 'processExecutionResult',
    initialState,
    reducers: { ...tableStateReducers },
});

export const { setTableSort, setTableFilters } = processExecutionResultSlice.actions;

export const processExecutionResultReducer = processExecutionResultSlice.reducer;
