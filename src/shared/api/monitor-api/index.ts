/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export * from './monitor.enhanced';
export * from './result-subtypes';
export { downloadExecutionResultsCsv } from './download-execution-results';
export {
    useCancelProcessMutation,
    useGetProcessConfigsQuery,
    useGetProcessConfigQuery,
    useGetAutomaticProcessConfigsQuery,
    useGetAutomaticProcessConfigsHistoryQuery,
    useGetAutomaticProcessExecutionsQuery,
    useGetStepsInfosQuery,
    useGetProcessExecutionsQuery,
    useExecuteProcessMutation,
    useUpdateAutomaticProcessConfigMutation,
    useGetExecutionQuery,
    useDeleteExecutionMutation,
    useUpdateExecutionRetainedMutation,
    useGetExecutionResultsQuery,
    useGetExecutionReportsQuery,
    useGetExecutionReportsSeveritiesQuery,
    useGetExecutionLogsQuery,
    useGetExecutionLogsSearchQuery,
    ProcessType,
    ProcessStatus,
    ResultType,
    Severity,
    StepStatus,
    ProcessExecutionTriggerType,
} from './monitor.generated';

export type {
    ExecuteProcessApiResponse,
    ProcessExecution,
    ProcessExecutionStep,
    GetExecutionResultsApiResponse,
    ExportExecutionResultsCsvApiResponse,
    ExportExecutionResultsCsvApiArg,
    ExecuteProcessApiArg,
    AutomaticProcessConfigInfos,
} from './monitor.generated';

export type { PersistedProcessConfig, ProcessConfig } from './monitor.type';
export * from './monitor.notification.type';
