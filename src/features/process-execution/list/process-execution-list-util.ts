/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ColDef, IFilterOptionDef, ValueFormatterParams } from 'ag-grid-community';
import {
    makeAgGridCustomHeaderColumn,
    CustomAggridAutocompleteFilter,
    FilterEnumsType,
    SortParams,
    FilterDataTypes,
    TableType,
    CustomAggridComparatorFilter,
    FilterTextComparators,
    CustomAggridAutocompleteFilterParams,
} from '@gridsuite/commons-ui';
import { IntlShape } from 'react-intl';
import { CustomAggridBooleanFilter } from 'shared/components/ag-grid/custom-aggrid-boolean-filter';
import { ProcessStatusCellRenderer } from './renderers/process-status-cell-renderer';
import { ProcessDetailCellRenderer } from './renderers/process-detail-cell-renderer';
import { ProcessDateCellRenderer } from './renderers/process-date-cell-renderer';
import { ProcessTypeCellRenderer } from './renderers/process-type-cell-renderer';
import { ProcessUserCellRenderer } from './renderers/process-user-cell-renderer';
import { ProcessRetainedCellRenderer } from './renderers/process-retained-cell-renderer';
import { booleanFilterParams } from './boolean-filter-params';
import { PROCESS_EXECUTION_LIST, PROCESS_EXECUTION_LIST_STORE } from './store/process-execution-list.constants';

interface TableParams {
    sortParams: SortParams;
    filterParams: {
        type: TableType;
        tab: string;
    };
}

const createTableParams = (): TableParams => {
    return {
        sortParams: {
            table: PROCESS_EXECUTION_LIST_STORE,
            tab: PROCESS_EXECUTION_LIST,
        },
        filterParams: {
            type: PROCESS_EXECUTION_LIST_STORE,
            tab: PROCESS_EXECUTION_LIST,
        },
    };
};

const createEnumFilterParams = (): any => {
    return {
        filterOptions: [
            {
                displayKey: 'customInRange',
                displayName: 'customInRange', // translation key
                predicate: (filterValues: (string | number)[][], cellValue: string | number) => {
                    const allowedValues = filterValues[0];
                    // if allowedValues is empty there is no filter
                    if (!allowedValues || allowedValues.length === 0) {
                        return true;
                    }
                    // allowedValues contains the list of selected enum values.
                    return allowedValues.map(String).includes(String(cellValue));
                },
            },
        ] as IFilterOptionDef[],
    };
};

export const processExecutionListColumnsDefinition = (
    intl: IntlShape,
    filterEnums: FilterEnumsType,
    getEnumLabel: (value: string) => string // Used for translation of enum values in the filter
): ColDef[] => {
    const { sortParams, filterParams } = createTableParams();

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
            filterParams: createEnumFilterParams(),
            context: {
                filterComponent: CustomAggridAutocompleteFilter,
                filterComponentParams: {
                    filterParams: {
                        dataType: FilterDataTypes.TEXT,
                        ...filterParams,
                    },
                    options: filterEnums.processType ?? [],
                    getOptionLabel: getEnumLabel,
                },
            },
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
            filterParams: createEnumFilterParams(),
            context: {
                filterComponent: CustomAggridAutocompleteFilter,
                filterComponentParams: {
                    filterParams: {
                        dataType: FilterDataTypes.TEXT,
                        ...filterParams,
                    },
                    options: filterEnums.processStatus ?? [],
                    getOptionLabel: getEnumLabel,
                },
            },
            valueGetter: (params) => params.data.status,
            valueFormatter: (params: ValueFormatterParams) => getEnumLabel(params.data.status),
        }),

        // Process launched by
        makeAgGridCustomHeaderColumn({
            headerName: intl.formatMessage({ id: 'processExecution.column.launchedBy' }),
            colId: 'processLaunchedBy',
            field: 'userIdentity',
            minWidth: 174,
            maxWidth: 174,
            resizable: false,
            cellRenderer: ProcessUserCellRenderer,
            cellRendererParams: (params: any) => ({
                backgroundColor: 'text.secondary',
                id: params.data.id,
            }),
            context: {
                sortParams,
                filterComponent: CustomAggridComparatorFilter,
                filterComponentParams: {
                    filterParams: {
                        dataType: FilterDataTypes.TEXT,
                        comparators: [FilterTextComparators.STARTS_WITH, FilterTextComparators.CONTAINS],
                        debounceMs: 500,
                        ...filterParams,
                    },
                },
            },
            valueGetter: (params) => params.data.userIdentity ?? params.data.userId,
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
            context: {
                sortParams,
            },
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
            context: {
                sortParams,
            },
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
            context: {
                sortParams,
            },
            valueGetter: (params) => params.data.completedAt,
        }),

        makeAgGridCustomHeaderColumn({
            headerName: '',
            colId: 'retained',
            field: 'retained',
            minWidth: 95,
            maxWidth: 95,
            resizable: false,
            cellRenderer: ProcessRetainedCellRenderer,
            filterParams: booleanFilterParams,
            context: {
                sortParams,
                forceDisplayFilterIcon: true,
                filterComponent: CustomAggridBooleanFilter,
                filterComponentParams: {
                    filterParams: {
                        dataType: FilterDataTypes.BOOLEAN,
                        ...filterParams,
                    },
                },
            },
            valueGetter: (params) => params.data.retained === true,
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
