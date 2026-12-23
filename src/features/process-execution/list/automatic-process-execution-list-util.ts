/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ColDef, ValueFormatterParams } from 'ag-grid-community';
import { makeAgGridCustomHeaderColumn, CustomAggridAutocompleteFilterParams } from '@gridsuite/commons-ui';
import { IntlShape } from 'react-intl';
import { ProcessStatusCellRenderer } from './renderers/process-status-cell-renderer';
import { ProcessDetailCellRenderer } from './renderers/process-detail-cell-renderer';
import { ProcessDateCellRenderer } from './renderers/process-date-cell-renderer';
import { ProcessTypeCellRenderer } from './renderers/process-type-cell-renderer';

export const automaticProcessExecutionListColumnsDefinition = (
    intl: IntlShape,
    getEnumLabel: (value: string) => string // Used for translation of enum values in the filter
): ColDef[] => {
    return [
        // Process type
        makeAgGridCustomHeaderColumn<CustomAggridAutocompleteFilterParams>({
            headerName: intl.formatMessage({ id: 'processExecution.column.processType' }),
            colId: 'processType',
            field: 'type',
            pinned: 'left',
            suppressMovable: true,
            lockPosition: true,
            width: 210,
            minWidth: 210,
            resizable: false,
            cellRenderer: ProcessTypeCellRenderer,
            cellRendererParams: (params: any) => ({
                id: params.data.id,
            }),
            valueGetter: (params) => params.data.type,
            valueFormatter: (params: ValueFormatterParams) => getEnumLabel(params.data.type),
        }),

        // Process status
        makeAgGridCustomHeaderColumn<CustomAggridAutocompleteFilterParams>({
            headerName: intl.formatMessage({ id: 'processExecution.column.processStatus' }),
            colId: 'processStatus',
            field: 'status',
            minWidth: 174,
            maxWidth: 174,
            resizable: false,
            cellRenderer: ProcessStatusCellRenderer,
            cellRendererParams: (params: any) => ({
                id: params.data.id,
            }),
            valueGetter: (params) => params.data.status,
            valueFormatter: (params: ValueFormatterParams) => getEnumLabel(params.data.status),
        }),

        // Case name
        makeAgGridCustomHeaderColumn<CustomAggridAutocompleteFilterParams>({
            headerName: intl.formatMessage({ id: 'processExecution.column.case' }),
            colId: 'caseName',
            field: 'case',
            width: 210,
            minWidth: 210,
            resizable: false,
            valueGetter: (params) => params.data.caseName,
        }),

        // Process scheduled at
        makeAgGridCustomHeaderColumn({
            headerName: intl.formatMessage({ id: 'processExecution.column.scheduledAt' }),
            colId: 'processScheduledAt',
            field: 'scheduledAt',
            minWidth: 183,
            maxWidth: 183,
            resizable: false,
            cellRenderer: ProcessDateCellRenderer,
            cellRendererParams: (params: any) => ({
                id: params.data.id,
            }),
            valueGetter: (params) => params.data.scheduledAt,
        }),

        // Process started at
        makeAgGridCustomHeaderColumn({
            headerName: intl.formatMessage({ id: 'processExecution.column.startedAt' }),
            colId: 'processStartedAt',
            field: 'startedAt',
            minWidth: 183,
            maxWidth: 183,
            resizable: false,
            cellRenderer: ProcessDateCellRenderer,
            cellRendererParams: (params: any) => ({
                id: params.data.id,
            }),
            valueGetter: (params) => params.data.startedAt,
        }),

        // Process completed at
        makeAgGridCustomHeaderColumn({
            headerName: intl.formatMessage({ id: 'processExecution.column.completedAt' }),
            colId: 'processCompletedAt',
            field: 'completedAt',
            minWidth: 183,
            maxWidth: 183,
            resizable: false,
            cellRenderer: ProcessDateCellRenderer,
            cellRendererParams: (params: any) => ({
                id: params.data.id,
            }),
            valueGetter: (params) => params.data.completedAt,
        }),

        // Process details
        makeAgGridCustomHeaderColumn({
            headerName: '',
            colId: 'ProcessShowDetails',
            field: 'ProcessShowDetails',
            minWidth: 72,
            maxWidth: 72,
            resizable: false,
            cellRenderer: ProcessDetailCellRenderer,
            valueGetter: (params) => params.data.id,
        }),
    ];
};
