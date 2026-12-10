/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor } from '@testing-library/react';
import { AllCommunityModule, createGrid, type GridApi } from 'ag-grid-community';
import { FilterDataTypes, FilterTextComparators, type FilterConfig } from '@gridsuite/commons-ui';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '../../../test-utils/render-with-providers';
import { RetainedFilter } from './RetainedFilter';
import { ProcessExecutionListProvider } from './ProcessExecutionListProvider';
import { PROCESS_EXECUTION_LIST, PROCESS_EXECUTION_LIST_STORE } from './store/process-execution-list.constants';

describe('RetainedFilter', () => {
    let api: GridApi | undefined;

    afterEach(() => {
        api?.destroy();
    });

    function renderFilter(filters: FilterConfig[] = []) {
        api = createGrid(document.createElement('div'), { theme: 'legacy' }, { modules: [AllCommunityModule] });
        const result = renderWithProviders(
            <ProcessExecutionListProvider>
                <RetainedFilter
                    api={api}
                    colId="retained"
                    filterParams={{
                        type: PROCESS_EXECUTION_LIST_STORE,
                        tab: PROCESS_EXECUTION_LIST,
                        dataType: FilterDataTypes.TEXT,
                        debounceMs: 0,
                    }}
                />
            </ProcessExecutionListProvider>,
            {
                state: {
                    processExecutionList: {
                        tableSort: {},
                        tableFilters: {
                            [PROCESS_EXECUTION_LIST_STORE]: { [PROCESS_EXECUTION_LIST]: filters },
                        },
                    },
                },
            }
        );
        return {
            ...result,
            getFilters: () =>
                result.store.getState().processExecutionList.tableFilters[PROCESS_EXECUTION_LIST_STORE][
                    PROCESS_EXECUTION_LIST
                ],
        };
    }

    it.each([
        [undefined, 'All'],
        [['true'], 'True only'],
        [['false'], 'False only'],
        [['true', 'false'], 'All'],
    ])('restores selection %j as %s', (value, label) => {
        renderFilter(
            value === undefined
                ? []
                : [{ column: 'retained', value, type: FilterTextComparators.EQUALS, dataType: FilterDataTypes.TEXT }]
        );

        expect(screen.getByRole('radio', { name: label })).toBeChecked();
    });

    it.each([
        ['True only', 'true'],
        ['False only', 'false'],
    ])('stores an equality filter when selecting %s', async (label, value) => {
        const { user, getFilters } = renderFilter();

        await user.click(screen.getByRole('radio', { name: label }));

        await waitFor(() => {
            expect(screen.getByRole('radio', { name: label })).toBeChecked();
            expect(getFilters()).toEqual([
                expect.objectContaining({ column: 'retained', value: [value], type: FilterTextComparators.EQUALS }),
            ]);
        });
    });

    it('clears retention filtering with All and preserves other column filters', async () => {
        const otherFilter: FilterConfig = {
            column: 'processStatus',
            value: ['FAILED'],
            type: FilterTextComparators.EQUALS,
            dataType: FilterDataTypes.TEXT,
        };
        const { user, getFilters } = renderFilter([
            otherFilter,
            { column: 'retained', value: ['true'], type: FilterTextComparators.EQUALS, dataType: FilterDataTypes.TEXT },
        ]);

        await user.click(screen.getByRole('radio', { name: 'All' }));

        await waitFor(() => {
            expect(screen.getByRole('radio', { name: 'All' })).toBeChecked();
            expect(getFilters()).toEqual([otherFilter]);
        });
    });
});
