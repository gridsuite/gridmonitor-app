/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback, useMemo, useState } from 'react';
import {
    getShortCircuitResultColumns,
    ManagedExportCsvButton,
    mappingTabs,
    RunningStatus,
    ShortCircuitAnalysisResultView,
    ShortCircuitAnalysisType,
    snackWithFallback,
    TableType,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { Box } from '@mui/material';
import { IntlShape, useIntl } from 'react-intl';
import type {
    ColDef,
    DisplayedColumnsChangedEvent,
    GridApi,
    GridReadyEvent,
    RowDataUpdatedEvent,
} from 'ag-grid-community';
import { downloadExecutionResultsCsv, ProcessStatus } from 'shared/api/monitor-api';
import { SHORT_CIRCUIT_RESULT_TYPES } from 'shared/api/monitor-api/result-subtypes';
import { useShortCircuitExecutionResults } from './hooks/use-execution-results';
import { EMPTY_RESULT_FILTERS, EMPTY_RESULT_SORT } from './result-column-filters';
import { prepareShortCircuitQuery, serializeResultQuery } from './result-query-adapters';
import { useResultPagination } from './hooks/use-result-pagination';
import { useAppSelector } from '../../../app/store/hooks';
import { ExecutionResultProvider } from './ExecutionResultProvider';

const RESULT_TYPE = SHORT_CIRCUIT_RESULT_TYPES.AllBuses;
const FILTER_TAB = mappingTabs(ShortCircuitAnalysisType.ALL_BUSES);
// FIXME need to fetch effective values present in result from the server, take several values are hardcoded now for demo
const FILTER_ENUMS = {
    faultType: ['THREE_PHASE', 'SINGLE_PHASE'], // FaultType in powsybl-core
    limitType: ['LOW_SHORT_CIRCUIT_CURRENT', 'HIGH_SHORT_CIRCUIT_CURRENT'], // LimitViolationType in powsybl-core
};
const noopGridReady = (_event: GridReadyEvent) => undefined;
const noopRowDataUpdated = (_event: RowDataUpdatedEvent) => undefined;
// shared from study shortcircuit-analysis-result-tab.tsx
const getDisplayedColumns = (gridApi: GridApi) => {
    return (
        (gridApi
            ?.getColumnDefs()
            ?.filter((col: ColDef) => !col.hide)
            ?.map((col) => col.headerName) as string[]) ?? []
    );
};
// shared from study /components/utils/contants.ts
export enum BranchSide {
    ONE = 'ONE',
    TWO = 'TWO',
}
// extracted from study shortcircuit-analysis-result-tab.tsx
const makeEnumValueTranslations = (intl: IntlShape) => {
    const enumValuesToTranslate = [
        // FaultType
        'THREE_PHASE',
        'SINGLE_PHASE',
        // LimitViolationType
        'ACTIVE_POWER',
        'APPARENT_POWER',
        'CURRENT',
        'LOW_VOLTAGE',
        'HIGH_VOLTAGE',
        'LOW_SHORT_CIRCUIT_CURRENT',
        'HIGH_SHORT_CIRCUIT_CURRENT',
        'OTHER',
        // BranchSide
        BranchSide.ONE,
        BranchSide.TWO,
    ];

    return Object.fromEntries(
        enumValuesToTranslate.map((value) => [value, intl.formatMessage({ id: value, defaultMessage: value })])
    );
};
export function ShortCircuitExecutionResultTable({
    executionId,
    executionStatus,
}: Readonly<{ executionId: string; executionStatus?: ProcessStatus }>) {
    const intl = useIntl();
    const { snackError } = useSnackMessage();
    const sort = useAppSelector(
        (state) =>
            state.processExecutionResult.tableSort[TableType.ShortcircuitAnalysis]?.[FILTER_TAB] ?? EMPTY_RESULT_SORT
    );
    const filters = useAppSelector(
        (state) =>
            state.processExecutionResult.tableFilters[TableType.ShortcircuitAnalysis]?.[FILTER_TAB] ??
            EMPTY_RESULT_FILTERS
    );
    const query = useMemo(() => prepareShortCircuitQuery(filters, sort), [filters, sort]);
    const { page, rowsPerPage, setPage, setRowsPerPage } = useResultPagination(
        JSON.stringify([executionId, RESULT_TYPE, query])
    );
    const { result, isError, isFetching } = useShortCircuitExecutionResults(executionId, true, {
        page,
        size: rowsPerPage,
        ...query,
    });
    const rows = result?.content ?? [];
    const count = result?.totalElements ?? 0;
    const isExportDisabled = isFetching || isError || rows.length === 0;

    const [csvHeader, setCsvHeader] = useState<string[]>([]);
    const handleDisplayedColumnsChanged = useCallback((event: DisplayedColumnsChangedEvent) => {
        if (event?.api) {
            setCsvHeader(getDisplayedColumns(event.api));
        }
    }, []);
    const enumValueTranslations = useMemo(() => makeEnumValueTranslations(intl), [intl]);

    const exportCsv = useCallback(async () => {
        await downloadExecutionResultsCsv({
            executionId,
            fileName: 'allBuses-results.zip',
            resultType: RESULT_TYPE,
            ...serializeResultQuery(query),
            csvExportRequest: {
                headers: csvHeader,
                enumValueTranslations,
                language: intl.locale,
            },
        });
    }, [executionId, intl.locale, query, csvHeader, enumValueTranslations]);

    const handleExportError = useCallback(
        (error: unknown) => {
            snackWithFallback(snackError, error, { headerId: 'processExecution.results.sc.csvDownloadError' });
        },
        [snackError]
    );

    const columnDefs = getShortCircuitResultColumns(
        intl,
        ShortCircuitAnalysisType.ALL_BUSES,
        TableType.ShortcircuitAnalysis,
        TableType.ShortcircuitAnalysis,
        FILTER_ENUMS,
        undefined
    );

    return (
        <ExecutionResultProvider>
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minWidth: 0,
                    minHeight: 0,
                    width: '100%',
                    overflow: 'hidden',
                }}
            >
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0, mb: 1 }}>
                    <ManagedExportCsvButton
                        exportCsv={exportCsv}
                        resetKey={`${executionId}-${RESULT_TYPE}`}
                        disabled={isExportDisabled}
                        onError={handleExportError}
                    />
                </Box>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        minWidth: 0,
                        minHeight: 0,
                        width: '100%',
                        overflow: 'hidden',
                        '& > .MuiBox-root:first-of-type': { flexShrink: 0 },
                        '& > .MuiBox-root:nth-of-type(2)': {
                            display: 'flex',
                            flex: '1 1 0%',
                            minWidth: 0,
                            minHeight: 0,
                            width: '100%',
                            overflow: 'hidden',
                        },
                        '& > .MuiBox-root:nth-of-type(2) > .MuiBox-root': {
                            flex: '1 1 0%',
                            minWidth: 0,
                            minHeight: 0,
                            width: '100%',
                        },
                    }}
                >
                    <ShortCircuitAnalysisResultView
                        result={rows}
                        columnDefs={columnDefs}
                        analysisType={ShortCircuitAnalysisType.ALL_BUSES}
                        isFetching={isFetching}
                        hasColumnFilters={filters?.length > 0}
                        computationStatus={
                            isError || executionStatus === ProcessStatus.Failed
                                ? RunningStatus.FAILED
                                : RunningStatus.SUCCEED
                        }
                        pagination={{
                            count,
                            page,
                            rowsPerPage,
                            onPageChange: (_event, newPage) => setPage(newPage),
                            onRowsPerPageChange: (event) => {
                                setRowsPerPage(Number.parseInt(event.target.value, 10));
                                setPage(0);
                            },
                        }}
                        onRowDataUpdated={noopRowDataUpdated}
                        onDisplayedColumnsChanged={handleDisplayedColumnsChanged}
                        onGridReady={noopGridReady}
                    />
                </Box>
            </Box>
        </ExecutionResultProvider>
    );
}
