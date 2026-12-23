/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useIntl } from 'react-intl';
import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router';
import { AgGridReact } from 'ag-grid-react';
import { ProcessExecutionInfos } from '../models/process-execution';
import { APP_PATHS } from '../../../app/router/paths';
import {
    AUTOMATIC_PROCESS_EXECUTION_LIST,
    AUTOMATIC_PROCESS_EXECUTION_LIST_STORE,
} from './store/process-execution-list.constants';
import { MonitorAGGrid } from '../../../shared/components/ag-grid/MonitorAGGrid';
import { MONITOR_DEFAULT_COL_DEF_WITH_FRONTEND_FILTER } from '../../../shared/components/ag-grid/ag-grid-default-col-def';
import { useAgGridTableState } from '../../../shared/hooks/use-ag-grid-table-state';
import { useEnumLabel } from '../../../shared/hooks/use-enum-label';
import { automaticProcessExecutionListColumnsDefinition } from './automatic-process-execution-list-util';

type ProcessExecutionListTableProps = {
    executions: ProcessExecutionInfos[];
};

const GRID_SX = {
    '& .row-action-button': {
        visibility: 'hidden',
    },
    '& .ag-row-hover .row-action-button': {
        visibility: 'visible',
    },
    '& .ag-row': {
        cursor: 'pointer',
    },
};

export function AutomaticProcessExecutionListTable({ executions }: Readonly<ProcessExecutionListTableProps>) {
    const gridRef = useRef<AgGridReact>(null);
    const intl = useIntl();
    const navigate = useNavigate();
    const getEnumLabel = useEnumLabel();

    const { onGridReady } = useAgGridTableState({
        gridRef,
        sortStore: AUTOMATIC_PROCESS_EXECUTION_LIST_STORE,
        tab: AUTOMATIC_PROCESS_EXECUTION_LIST,
    });

    const columns = useMemo(
        () => automaticProcessExecutionListColumnsDefinition(intl, getEnumLabel),
        [intl, getEnumLabel]
    );

    return (
        <MonitorAGGrid
            gridRef={gridRef}
            rowData={executions}
            columnDefs={columns}
            defaultColDef={MONITOR_DEFAULT_COL_DEF_WITH_FRONTEND_FILTER}
            onGridReady={onGridReady}
            onRowClicked={({ data }) => navigate(APP_PATHS.process.stepInfos(data?.id ?? ''))}
            sx={GRID_SX}
        />
    );
}
