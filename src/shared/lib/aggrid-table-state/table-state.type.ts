import { TableColumnFilter, TableSort } from '@gridsuite/commons-ui';

export interface TableState {
    tableSort: TableSort;
    tableFilters: TableColumnFilter;
}
