/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { FormattedMessage, useIntl } from 'react-intl';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import {
    AutomaticProcessConfigInfos,
    ProcessType,
    useGetAutomaticProcessConfigsQuery,
} from '../../../../shared/api/monitor-api';
import { getActiveColumns } from '../process-config-util';
import { ChangeAutomaticProcessConfigDialog } from './ChangeAutomaticProcessConfigDialog';
import { MonitorAGGrid } from '../../../../shared/components/ag-grid/MonitorAGGrid';
import { MONITOR_DEFAULT_COL_DEF } from '../../../../shared/components/ag-grid/ag-grid-default-col-def';
import { useEnumLabel } from '../../../../shared/hooks/use-enum-label';
import { ProcessConfigListProvider } from '../ProcessConfigListProvider';
import { useAgGridTableState } from '../../../../shared/hooks/use-ag-grid-table-state';
import { PROCESS_CONFIG_ACTIVE, PROCESS_CONFIG_LIST_STORE } from '../store/process-config-list.constants';
import { useAppSelector } from '../../../../app/store/hooks';

// if a ProcessType does not have any associated active config, we display an empty row for it
function addMissingProcessConfig(activeConfigs: AutomaticProcessConfigInfos[]) {
    const activeProcessTypes =
        activeConfigs?.map((config) => config.processType).filter((type) => type !== undefined) ?? [];

    const missingConfigs: AutomaticProcessConfigInfos[] = Object.values(ProcessType)
        .filter((processType) => !activeProcessTypes.includes(processType))
        .map((processType) => ({
            processType,
        }));

    return [...activeConfigs, ...missingConfigs];
}

export function ActiveProcessConfigTable() {
    const { data: activeConfigs = [] } = useGetAutomaticProcessConfigsQuery();
    const displayedConfigs = useMemo(() => addMissingProcessConfig(activeConfigs), [activeConfigs]);
    const gridRef = useRef<AgGridReact>(null);

    const intl = useIntl();
    const getEnumLabel = useEnumLabel();
    const [editedProcessType, setEditedProcessType] = useState<ProcessType | undefined>();

    const handleModify = useCallback((config: AutomaticProcessConfigInfos) => {
        setEditedProcessType(config.processType);
    }, []);

    const columns = useMemo(
        () => getActiveColumns(intl, getEnumLabel, handleModify),
        [intl, getEnumLabel, handleModify]
    );
    const tableSort = useAppSelector((state) => state.processConfigList.tableSort);

    const { onGridReady } = useAgGridTableState({
        gridRef,
        tableSort,
        sortStore: PROCESS_CONFIG_LIST_STORE,
        tab: PROCESS_CONFIG_ACTIVE,
    });

    return (
        <>
            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
                <FormattedMessage id="processConfig.actives" />
            </Typography>
            {/* makeAgGridCustomHeaderColumn requires this provider even when filtering and sorting are not used. */}{' '}
            <ProcessConfigListProvider>
                <Box
                    sx={{
                        minHeight: 300,
                        maxHeight: 300,
                    }}
                >
                    <MonitorAGGrid
                        gridRef={gridRef}
                        onGridReady={onGridReady}
                        rowData={displayedConfigs}
                        columnDefs={columns}
                        defaultColDef={MONITOR_DEFAULT_COL_DEF}
                    />
                </Box>
            </ProcessConfigListProvider>
            {editedProcessType && (
                <ChangeAutomaticProcessConfigDialog
                    open
                    processType={editedProcessType}
                    onClose={() => setEditedProcessType(undefined)}
                />
            )}
        </>
    );
}
