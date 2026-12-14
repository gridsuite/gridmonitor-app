/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { combineReducers } from '@reduxjs/toolkit';
import { configApi } from 'shared/api/config-api';
import { exploreApi } from 'shared/api/explore-api';
import { studyApi } from 'shared/api/study-api';
import { monitorApi } from 'shared/api/monitor-api';
import {
    processExecutionListReducer,
    processLogsReducer,
    processExecutionResultReducer,
} from 'features/process-execution';
import { authenticationReducer } from 'features/authentication';
import { processConfigListReducer } from 'features/process-config';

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
