/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
    getPccMinResultColumns,
    LimitViolationResultProps,
    PccMinResultViewProps,
    RunningStatus,
    SecurityAnalysisResultNmkProps,
    ShortCircuitAnalysisResultViewProps,
    SortWay,
    TableType,
} from '@gridsuite/commons-ui';
import { createIntl } from 'react-intl';
import commonsUiFr from 'shared/translations/fr/commons-ui.json';
import { ProcessStatus } from 'shared/api/monitor-api';
import { renderWithProviders } from 'test-utils/render-with-providers';
import { LoadFlowExecutionResultTable } from './LoadFlowExecutionResult';
import { SecurityAnalysisExecutionResultTable } from './SecurityAnalysisExecutionResult';
import { ShortCircuitExecutionResultTable } from './ShortCircuitExecutionResult';
import { PccMinExecutionResultTable } from './PccMinExecutionResult';
import { setTableFilters, setTableSort } from './store/process-execution-result.slice';

const { loadFlowResults, securityAnalysisResults, shortCircuitResults, pccMinResults, pccMinView } = vi.hoisted(() => ({
    loadFlowResults: vi.fn(),
    securityAnalysisResults: vi.fn(),
    shortCircuitResults: vi.fn(),
    pccMinResults: vi.fn(),
    pccMinView: vi.fn(),
}));

vi.mock('./hooks/use-execution-results', () => ({
    useLoadFlowExecutionResults: loadFlowResults,
    useSecurityAnalysisExecutionResults: securityAnalysisResults,
    useShortCircuitExecutionResults: shortCircuitResults,
    usePccMinExecutionResults: pccMinResults,
}));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return {
        ...actual,
        LimitViolationResult: ({ result, computationStatus }: Partial<LimitViolationResultProps>) => (
            <div data-testid="load-flow-view">
                {result?.[0]?.subjectId}:{computationStatus}
            </div>
        ),
        SecurityAnalysisResultNmk: ({ result, securityAnalysisStatus }: Partial<SecurityAnalysisResultNmkProps>) => (
            <div data-testid="security-analysis-view">
                {result?.content?.length}:{securityAnalysisStatus}
            </div>
        ),
        ShortCircuitAnalysisResultView: ({
            result,
            computationStatus,
        }: Partial<ShortCircuitAnalysisResultViewProps>) => (
            <div data-testid="short-circuit-view">
                {result?.[0]?.fault?.id}:{computationStatus}
            </div>
        ),
        PccMinResultView: (props: PccMinResultViewProps) => {
            pccMinView(props);
            const { columnDefs } = props;
            return <div data-testid="pcc-min-view">{columnDefs.map((column) => column.headerName).join('|')}</div>;
        },
        useSnackMessage: () => ({ snackError: vi.fn() }),
        useIntlResultStatusMessages: () => ({}),
    };
});

describe('execution result tables', () => {
    it('shows load-flow violations and marks a failed execution as failed', () => {
        loadFlowResults.mockReturnValue({
            result: [{ subjectId: 'LINE_1' }],
            isError: false,
            isFetching: false,
        });

        renderWithProviders(
            <LoadFlowExecutionResultTable executionId="execution-1" executionStatus={ProcessStatus.Failed} />
        );

        expect(screen.getByTestId('load-flow-view')).toHaveTextContent(`LINE_1:${RunningStatus.FAILED}`);
    });

    it('shows security-analysis results and marks a result request error as failed', () => {
        securityAnalysisResults.mockReturnValue({
            result: { content: [[{ contingency: { contingencyId: 'CONTINGENCY_1' } }]], totalElements: 1 },
            isError: true,
            isFetching: false,
        });

        renderWithProviders(<SecurityAnalysisExecutionResultTable executionId="execution-1" />);

        expect(screen.getByTestId('security-analysis-view')).toHaveTextContent(`1:${RunningStatus.FAILED}`);
    });

    it('shows short-circuit results and marks a completed execution as successful', () => {
        shortCircuitResults.mockReturnValue({
            result: { content: [{ fault: { id: 'BUS_1' } }], totalElements: 1 },
            isError: false,
            isFetching: false,
        });

        renderWithProviders(
            <ShortCircuitExecutionResultTable executionId="execution-1" executionStatus={ProcessStatus.Completed} />
        );

        expect(screen.getByTestId('short-circuit-view')).toHaveTextContent(`BUS_1:${RunningStatus.SUCCEED}`);
    });

    it('uses shared PCC min columns and applies their filters and sorting to the results query', () => {
        pccMinResults.mockReturnValue({
            result: { content: [], totalElements: 0 },
            isError: false,
            isFetching: false,
        });
        const { store } = renderWithProviders(<PccMinExecutionResultTable executionId="execution-1" />);
        expect(screen.getByTestId('pcc-min-view')).toHaveTextContent(
            'Bus|Voltage level|Contingency|Pcc min (MVA)|Icc min (kA)|R (Ω)|X (Ω)'
        );
        const props: PccMinResultViewProps = pccMinView.mock.lastCall![0];
        const busColumn = props.columnDefs.find((column) => column.colId === 'busId');
        expect(busColumn?.context.sortParams).toEqual({ table: TableType.PccMin, tab: 'pccMinResults' });
        expect(busColumn?.context.filterComponentParams.filterParams).toMatchObject({
            type: TableType.PccMin,
            tab: 'pccMinResults',
        });

        const filters = [{ column: 'busId', dataType: 'text', type: 'contains', value: 'BUS_1' }];
        const sorts = [{ colId: 'pccMinTri', sort: SortWay.DESC }];
        act(() => {
            store.dispatch(setTableFilters({ filterType: TableType.PccMin, filterSubType: 'pccMinResults', filters }));
            store.dispatch(setTableSort({ table: TableType.PccMin, tab: 'pccMinResults', sorts }));
        });
        expect(pccMinResults).toHaveBeenLastCalledWith('execution-1', true, {
            page: 0,
            size: 25,
            filters,
            sort: sorts,
        });
        expect(pccMinView.mock.lastCall![0].hasColumnFilters).toBe(true);
    });

    it('provides French labels for the shared PCC min columns', () => {
        const intl = createIntl({ locale: 'fr', messages: commonsUiFr });
        const columns = getPccMinResultColumns(intl, TableType.PccMin, TableType.PccMin, undefined);
        expect(columns.map((column) => column.headerName)).toEqual([
            'Nœud électrique',
            'Poste',
            'Aléa',
            'Pcc min (MVA)',
            'Icc min (kA)',
            'R (Ω)',
            'X (Ω)',
        ]);
    });
});
