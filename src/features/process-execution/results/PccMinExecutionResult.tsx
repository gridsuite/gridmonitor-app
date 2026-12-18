/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback, useMemo, useState } from 'react';
import {
    ManagedExportCsvButton,
    PccMinResultView,
    RunningStatus,
    snackWithFallback,
    TableType,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { Box } from '@mui/material';
import { useIntl } from 'react-intl';
import type { ColDef, GridReadyEvent } from 'ag-grid-community';
import { downloadExecutionResultsCsv, ProcessStatus } from 'shared/api/monitor-api';
import { PCC_MIN_RESULT_TYPE } from 'shared/api/monitor-api/result-subtypes';
import { usePccMinExecutionResults } from './hooks/use-execution-results';
import { useResultPagination } from './hooks/use-result-pagination';
import { EMPTY_RESULT_FILTERS, EMPTY_RESULT_SORT, makeResultFilterColumn } from './result-column-filters';
import { preparePccMinQuery, serializeResultQuery } from './result-query-adapters';
import { useAppSelector } from '../../../app/store/hooks';
import { ExecutionResultProvider } from './ExecutionResultProvider';

const COLUMN_FIELDS = ['busId', 'voltageLevelId', 'limitingEquipment', 'pccMinTri', 'iccMinTri', 'r', 'x'];
const noopGridReady = (_event: GridReadyEvent) => undefined;

export function PccMinExecutionResultTable({
    executionId,
    executionStatus,
}: Readonly<{ executionId: string; executionStatus?: ProcessStatus }>) {
    const intl = useIntl();
    const { snackError } = useSnackMessage();
    const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
    const [isCsvButtonDisabled, setIsCsvButtonDisabled] = useState(true);
    const filters = useAppSelector(
        (state) =>
            state.processExecutionResult.tableFilters[TableType.PccMin]?.[PCC_MIN_RESULT_TYPE] ?? EMPTY_RESULT_FILTERS
    );
    const sort = useAppSelector(
        (state) => state.processExecutionResult.tableSort[TableType.PccMin]?.[PCC_MIN_RESULT_TYPE] ?? EMPTY_RESULT_SORT
    );
    const query = useMemo(() => preparePccMinQuery(filters, sort), [filters, sort]);
    const { page, rowsPerPage, setPage, setRowsPerPage } = useResultPagination(
        JSON.stringify([executionId, PCC_MIN_RESULT_TYPE, query])
    );
    const { result, isError, isFetching } = usePccMinExecutionResults(executionId, true, {
        page,
        size: rowsPerPage,
        ...query,
    });
    const columns = useMemo<ColDef[]>(
        () =>
            COLUMN_FIELDS.map((field) =>
                makeResultFilterColumn(
                    field,
                    intl.formatMessage({ id: `processExecution.results.column.${field}`, defaultMessage: field }),
                    TableType.PccMin,
                    PCC_MIN_RESULT_TYPE,
                    intl
                )
            ),
        [intl]
    );

    const exportCsv = useCallback(async () => {
        await downloadExecutionResultsCsv({
            executionId,
            fileName: 'pccMin-results.zip',
            resultType: PCC_MIN_RESULT_TYPE,
            ...serializeResultQuery(query),
            csvExportRequest: {
                headers: csvHeaders,
                enumValueTranslations: {},
                language: intl.locale,
            },
        });
    }, [csvHeaders, executionId, intl.locale, query]);

    const handleExportError = useCallback(
        (error: unknown) => {
            snackWithFallback(snackError, error, { headerId: 'processExecution.results.pccMin.csvDownloadError' });
        },
        [snackError]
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
                        resetKey={`${executionId}-${PCC_MIN_RESULT_TYPE}`}
                        disabled={isFetching || isError || isCsvButtonDisabled}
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
                    }}
                >
                    <PccMinResultView
                        result={result?.content}
                        columnDefs={columns}
                        isFetching={isFetching}
                        computationStatus={
                            isError || executionStatus === ProcessStatus.Failed
                                ? RunningStatus.FAILED
                                : RunningStatus.SUCCEED
                        }
                        hasColumnFilters={filters.length > 0}
                        pagination={{
                            count: result?.totalElements ?? 0,
                            page,
                            rowsPerPage,
                            onPageChange: (_event, newPage) => setPage(newPage),
                            onRowsPerPageChange: (event) => {
                                setRowsPerPage(Number.parseInt(event.target.value, 10));
                                setPage(0);
                            },
                        }}
                        onCsvHeadersChange={setCsvHeaders}
                        onCsvButtonDisabledChange={setIsCsvButtonDisabled}
                        onGridReady={noopGridReady}
                    />
                </Box>
            </Box>
        </ExecutionResultProvider>
    );
}
