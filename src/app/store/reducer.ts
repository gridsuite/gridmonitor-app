/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { combineReducers } from '@reduxjs/toolkit';
import { authenticationReducer } from 'features/authentication/store/authentication.slice';
import { configApi } from 'shared/api/config-api';
import { exploreApi } from 'shared/api/explore-api';
import { studyApi } from 'shared/api/study-api';
import { monitorApi } from 'shared/api/monitor-api';
import { processConfigListReducer } from '../../features/process-config/list/store/process-config-list.slice';
import { processExecutionListReducer } from '../../features/process-execution/list/store/process-execution-list.slice';
import { processLogsReducer } from '../../features/process-execution/logs/store/process-logs.slice';
import { processExecutionResultReducer } from '../../features/process-execution/results/store/process-execution-result.slice';

export const reducer = combineReducers({
    authentication: authenticationReducer,
    [monitorApi.reducerPath]: monitorApi.reducer,
    [configApi.reducerPath]: configApi.reducer,
    [studyApi.reducerPath]: studyApi.reducer,
    processExecutionList: processExecutionListReducer,
    processLogs: processLogsReducer,
    processExecutionResult: processExecutionResultReducer,
    processConfigList: processConfigListReducer,
    [exploreApi.reducerPath]: exploreApi.reducer,
});
