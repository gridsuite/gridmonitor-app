import { monitorBaseApi as api } from 'shared/api/monitor-api/monitor-base-api';
const injectedRtkApi = api.injectEndpoints({
    endpoints: (build) => ({
        getProcessConfig: build.query<GetProcessConfigApiResponse, GetProcessConfigApiArg>({
            query: (queryArg) => ({ url: `/v1/process-configs/${queryArg.uuid}` }),
        }),
        updateProcessConfig: build.mutation<UpdateProcessConfigApiResponse, UpdateProcessConfigApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs/${queryArg.uuid}`,
                method: 'PUT',
                body: queryArg.body,
            }),
        }),
        deleteProcessConfig: build.mutation<DeleteProcessConfigApiResponse, DeleteProcessConfigApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs/${queryArg.uuid}`,
                method: 'DELETE',
            }),
        }),
        updateExecutionRetained: build.mutation<UpdateExecutionRetainedApiResponse, UpdateExecutionRetainedApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/retained`,
                method: 'PUT',
                body: queryArg.body,
            }),
        }),
        updateAutomaticProcessConfig: build.mutation<
            UpdateAutomaticProcessConfigApiResponse,
            UpdateAutomaticProcessConfigApiArg
        >({
            query: (queryArg) => ({
                url: `/v1/automatic-process-configs/${queryArg.processType}`,
                method: 'PUT',
                body: queryArg.body,
            }),
        }),
        getProcessConfigs: build.query<GetProcessConfigsApiResponse, GetProcessConfigsApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs`,
                params: {
                    processType: queryArg.processType,
                },
            }),
        }),
        createProcessConfig: build.mutation<CreateProcessConfigApiResponse, CreateProcessConfigApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs`,
                method: 'POST',
                body: queryArg.body,
            }),
        }),
        duplicateProcessConfig: build.mutation<DuplicateProcessConfigApiResponse, DuplicateProcessConfigApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs/${queryArg.uuid}/duplicate`,
                method: 'POST',
            }),
        }),
        exportExecutionResultsCsv: build.mutation<
            ExportExecutionResultsCsvApiResponse,
            ExportExecutionResultsCsvApiArg
        >({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/results/csv`,
                method: 'POST',
                body: queryArg.csvExportRequest,
                params: {
                    resultType: queryArg.resultType,
                    page: queryArg.page,
                    size: queryArg.size,
                    sort: queryArg.sort,
                    filters: queryArg.filters,
                },
            }),
        }),
        cancelProcess: build.mutation<CancelProcessApiResponse, CancelProcessApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/cancel`,
                method: 'POST',
            }),
        }),
        executeProcess: build.mutation<ExecuteProcessApiResponse, ExecuteProcessApiArg>({
            query: (queryArg) => ({
                url: `/v1/execute`,
                method: 'POST',
                params: {
                    caseUuid: queryArg.caseUuid,
                    caseName: queryArg.caseName,
                    processConfigUuid: queryArg.processConfigUuid,
                    isDebug: queryArg.isDebug,
                },
            }),
        }),
        getProcessConfigsMetadata: build.query<GetProcessConfigsMetadataApiResponse, GetProcessConfigsMetadataApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs/metadata`,
                params: {
                    ids: queryArg.ids,
                },
            }),
        }),
        compareProcessConfigs: build.query<CompareProcessConfigsApiResponse, CompareProcessConfigsApiArg>({
            query: (queryArg) => ({
                url: `/v1/process-configs/compare`,
                params: {
                    uuid1: queryArg.uuid1,
                    uuid2: queryArg.uuid2,
                },
            }),
        }),
        getProcessExecutions: build.query<GetProcessExecutionsApiResponse, GetProcessExecutionsApiArg>({
            query: () => ({ url: `/v1/executions` }),
        }),
        getExecution: build.query<GetExecutionApiResponse, GetExecutionApiArg>({
            query: (queryArg) => ({ url: `/v1/executions/${queryArg.executionId}` }),
        }),
        deleteExecution: build.mutation<DeleteExecutionApiResponse, DeleteExecutionApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}`,
                method: 'DELETE',
            }),
        }),
        getStepsInfos: build.query<GetStepsInfosApiResponse, GetStepsInfosApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/step-infos`,
            }),
        }),
        getExecutionResults: build.query<GetExecutionResultsApiResponse, GetExecutionResultsApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/results`,
                params: {
                    resultType: queryArg.resultType,
                    page: queryArg.page,
                    size: queryArg.size,
                    sort: queryArg.sort,
                    filters: queryArg.filters,
                },
            }),
        }),
        getExecutionReports: build.query<GetExecutionReportsApiResponse, GetExecutionReportsApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/reports`,
            }),
        }),
        getExecutionReportsSeverities: build.query<
            GetExecutionReportsSeveritiesApiResponse,
            GetExecutionReportsSeveritiesApiArg
        >({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/reports/aggregated-severities`,
            }),
        }),
        getExecutionLogs: build.query<GetExecutionLogsApiResponse, GetExecutionLogsApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/logs`,
                params: {
                    reportId: queryArg.reportId,
                    messageFilter: queryArg.messageFilter,
                    severityLevelsFilter: queryArg.severityLevelsFilter,
                    page: queryArg.page,
                    size: queryArg.size,
                },
            }),
        }),
        getExecutionLogsSearch: build.query<GetExecutionLogsSearchApiResponse, GetExecutionLogsSearchApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/logs/search`,
                params: {
                    reportId: queryArg.reportId,
                    messageFilter: queryArg.messageFilter,
                    severityLevelsFilter: queryArg.severityLevelsFilter,
                    searchTerm: queryArg.searchTerm,
                    pageSize: queryArg.pageSize,
                },
            }),
        }),
        getDebugInfos: build.query<GetDebugInfosApiResponse, GetDebugInfosApiArg>({
            query: (queryArg) => ({
                url: `/v1/executions/${queryArg.executionId}/debug-infos`,
            }),
        }),
        getAutomaticProcessConfigs: build.query<
            GetAutomaticProcessConfigsApiResponse,
            GetAutomaticProcessConfigsApiArg
        >({
            query: () => ({ url: `/v1/automatic-process-configs` }),
        }),
        getAutomaticProcessConfigsHistory: build.query<
            GetAutomaticProcessConfigsHistoryApiResponse,
            GetAutomaticProcessConfigsHistoryApiArg
        >({
            query: () => ({ url: `/v1/automatic-process-configs/history` }),
        }),
        getAutomaticProcessExecutions: build.query<
            GetAutomaticProcessExecutionsApiResponse,
            GetAutomaticProcessExecutionsApiArg
        >({
            query: () => ({ url: `/v1/automatic-executions` }),
        }),
    }),
    overrideExisting: false,
});
export { injectedRtkApi as monitorGeneratedApi };
export type GetProcessConfigApiResponse = /** status 200 process config was returned */ PersistedProcessConfig;
export type GetProcessConfigApiArg = {
    /** process config UUID */
    uuid: string;
};
export type UpdateProcessConfigApiResponse = unknown;
export type UpdateProcessConfigApiArg = {
    /** process config UUID */
    uuid: string;
    body: LoadFlowConfig | PccMinConfig | SecurityAnalysisConfig | ShortCircuitConfig;
};
export type DeleteProcessConfigApiResponse = unknown;
export type DeleteProcessConfigApiArg = {
    /** process config UUID */
    uuid: string;
};
export type UpdateExecutionRetainedApiResponse = unknown;
export type UpdateExecutionRetainedApiArg = {
    /** Execution UUID */
    executionId: string;
    body: string;
};
export type UpdateAutomaticProcessConfigApiResponse = unknown;
export type UpdateAutomaticProcessConfigApiArg = {
    /** process type */
    processType: ProcessType;
    body: string;
};
export type GetProcessConfigsApiResponse =
    /** status 200 The process configs of the given type were returned */ PersistedProcessConfig[];
export type GetProcessConfigsApiArg = {
    /** Process type */
    processType: ProcessType;
};
export type CreateProcessConfigApiResponse = /** status 200 process config was created */ string;
export type CreateProcessConfigApiArg = {
    body: LoadFlowConfig | PccMinConfig | SecurityAnalysisConfig | ShortCircuitConfig;
};
export type DuplicateProcessConfigApiResponse = /** status 200 process config was duplicated */ string;
export type DuplicateProcessConfigApiArg = {
    /** UUID of the process config to duplicate */
    uuid: string;
};
export type ExportExecutionResultsCsvApiResponse = unknown;
export type ExportExecutionResultsCsvApiArg = {
    /** Execution UUID */
    executionId: string;
    resultType: string;
    /** Zero-based page index (0..N) */
    page?: number;
    /** The size of the page to be returned */
    size?: number;
    /** Sorting criteria in the format: property,(asc|desc). Default sort order is ascending. Multiple sort criteria are supported. */
    sort?: string[];
    filters?: string;
    csvExportRequest: CsvExportRequest;
};
export type CancelProcessApiResponse = unknown;
export type CancelProcessApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type ExecuteProcessApiResponse = /** status 200 The process execution has been started */ string;
export type ExecuteProcessApiArg = {
    /** Case uuid */
    caseUuid: string;
    /** Case name */
    caseName: string;
    /** Process config uuid */
    processConfigUuid: string;
    isDebug?: boolean;
};
export type GetProcessConfigsMetadataApiResponse =
    /** status 200 process configs metadata were returned */ MetadataInfos[];
export type GetProcessConfigsMetadataApiArg = {
    ids: string[];
};
export type CompareProcessConfigsApiResponse = /** status 200 Comparison result returned */ ProcessConfigComparison;
export type CompareProcessConfigsApiArg = {
    /** First process config UUID */
    uuid1: string;
    /** Second process config UUID */
    uuid2: string;
};
export type GetProcessExecutionsApiResponse = /** status 200 The process executions */ ProcessExecution[];
export type GetProcessExecutionsApiArg = void;
export type GetExecutionApiResponse = /** status 200 The process execution */ ProcessExecution;
export type GetExecutionApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type DeleteExecutionApiResponse = unknown;
export type DeleteExecutionApiArg = {
    executionId: string;
};
export type GetStepsInfosApiResponse = /** status 200 The execution steps statuses */ ProcessExecutionStep[];
export type GetStepsInfosApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type GetExecutionResultsApiResponse = /** status 200 The execution results */ string;
export type GetExecutionResultsApiArg = {
    /** Execution UUID */
    executionId: string;
    resultType?: string;
    /** Zero-based page index (0..N) */
    page?: number;
    /** The size of the page to be returned */
    size?: number;
    /** Sorting criteria in the format: property,(asc|desc). Default sort order is ascending. Multiple sort criteria are supported. */
    sort?: string[];
    filters?: string;
};
export type GetExecutionReportsApiResponse = /** status 200 The execution reports */ Report;
export type GetExecutionReportsApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type GetExecutionReportsSeveritiesApiResponse = /** status 200 The execution reports' severities */ string[];
export type GetExecutionReportsSeveritiesApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type GetExecutionLogsApiResponse = /** status 200 The execution logs */ ReportPage;
export type GetExecutionLogsApiArg = {
    /** Execution UUID */
    executionId: string;
    /** Report UUID */
    reportId: string;
    /** Filter on message. Will only return elements containing the filter message in them. */
    messageFilter?: string;
    /** Filter on severity levels */
    severityLevelsFilter?: string[];
    page?: number;
    size?: number;
};
export type GetExecutionLogsSearchApiResponse =
    /** status 200 Get the positions of the search term matches in the logs */ MatchPosition[];
export type GetExecutionLogsSearchApiArg = {
    /** Execution UUID */
    executionId: string;
    /** Report UUID */
    reportId: string;
    /** Filter on message. Will only return elements containing the filter message in them. */
    messageFilter?: string;
    /** Filter on severity levels */
    severityLevelsFilter?: string[];
    /** The search term to look for in the logs */
    searchTerm: string;
    /** The page size for the search results */
    pageSize: number;
};
export type GetDebugInfosApiResponse = /** status 200 Debug file downloaded */ string;
export type GetDebugInfosApiArg = {
    /** Execution UUID */
    executionId: string;
};
export type GetAutomaticProcessConfigsApiResponse =
    /** status 200 Current automatic process configs */ AutomaticProcessConfigInfos[];
export type GetAutomaticProcessConfigsApiArg = void;
export type GetAutomaticProcessConfigsHistoryApiResponse =
    /** status 200 Automatic process configs history */ AutomaticProcessConfigInfos[];
export type GetAutomaticProcessConfigsHistoryApiArg = void;
export type GetAutomaticProcessExecutionsApiResponse =
    /** status 200 The process executions automatically launched */ ProcessExecution[];
export type GetAutomaticProcessExecutionsApiArg = void;
export type ProcessConfigBase = {
    processType: string;
};
export type ModificationInfo = {
    modificationUuid?: string;
    description?: string;
    active?: boolean;
};
export type LoadFlowConfig = {
    processType: 'LoadFlowConfig';
} & ProcessConfigBase & {
        loadflowParametersUuid: string;
        modifications: ModificationInfo[];
    };
export type PccMinConfig = {
    processType: 'PccMinConfig';
} & ProcessConfigBase & {
        shortCircuitParametersUuid: string;
        pccMinParametersUuid: string;
        modifications: ModificationInfo[];
        watchedGenerators: string[];
    };
export type SecurityAnalysisConfig = {
    processType: 'SecurityAnalysisConfig';
} & ProcessConfigBase & {
        securityAnalysisParametersUuid: string;
        modifications: ModificationInfo[];
        loadflowParametersUuid: string;
    };
export type ShortCircuitConfig = {
    processType: 'ShortCircuitConfig';
} & ProcessConfigBase & {
        shortCircuitParametersUuid: string;
        modifications: ModificationInfo[];
    };
export type PersistedProcessConfig = {
    id?: string;
    processConfig?: LoadFlowConfig | PccMinConfig | SecurityAnalysisConfig | ShortCircuitConfig;
};
export type CsvExportRequest = {
    headers?: string[];
    enumValueTranslations?: {
        [key: string]: string;
    };
    language?: string;
    oneBusCase?: boolean;
};
export type MetadataInfos = {
    id?: string;
    type?: ProcessType;
};
export type ProcessConfigFieldComparison = {
    field?: string;
    identical?: boolean;
    value1?: any;
    value2?: any;
};
export type ProcessConfigComparison = {
    processConfigUuid1?: string;
    processConfigUuid2?: string;
    identical?: boolean;
    differences?: ProcessConfigFieldComparison[];
};
export type ProcessExecution = {
    id: string;
    type: string;
    caseUuid: string;
    caseName: string;
    processConfigId: string;
    status: ProcessStatus;
    triggerType: ProcessExecutionTriggerType;
    executionEnvName: string;
    scheduledAt?: string;
    startedAt?: string;
    completedAt?: string;
    reportId?: string;
    userId: string;
    userIdentity?: string;
    isDebug?: boolean;
    retained?: boolean;
};
export type ProcessExecutionStep = {
    id: string;
    stepType: string;
    stepOrder: number;
    status: StepStatus;
    resultId?: string;
    resultType?: ResultType;
    startedAt?: string;
    completedAt?: string;
};
export type Report = {
    id?: string;
    parentId?: string;
    message?: string;
    severity?: Severity;
    depth?: number;
    subReports?: Report[];
};
export type ReportLog = {
    message?: string;
    severity?: Severity;
    depth?: number;
    parentId?: string;
};
export type ReportPage = {
    number?: number;
    content?: ReportLog[];
    totalElements?: number;
    totalPages?: number;
};
export type MatchPosition = {
    page?: number;
    rowIndex?: number;
};
export type AutomaticProcessConfigInfos = {
    processConfigUuid?: string;
    processConfigName?: string;
    processType?: ProcessType;
    changedAt?: string;
    changedBy?: string;
};
export enum ProcessType {
    SecurityAnalysis = 'SECURITY_ANALYSIS',
    Loadflow = 'LOADFLOW',
    ShortCircuit = 'SHORT_CIRCUIT',
    PccMin = 'PCC_MIN',
}
export enum ProcessStatus {
    Scheduled = 'SCHEDULED',
    Running = 'RUNNING',
    Canceling = 'CANCELING',
    Canceled = 'CANCELED',
    Completed = 'COMPLETED',
    Failed = 'FAILED',
}
export enum ProcessExecutionTriggerType {
    Manual = 'MANUAL',
    Auto = 'AUTO',
}
export enum StepStatus {
    Scheduled = 'SCHEDULED',
    Running = 'RUNNING',
    Completed = 'COMPLETED',
    Failed = 'FAILED',
    Skipped = 'SKIPPED',
    Canceled = 'CANCELED',
}
export enum ResultType {
    SecurityAnalysis = 'SECURITY_ANALYSIS',
    Loadflow = 'LOADFLOW',
    ShortCircuit = 'SHORT_CIRCUIT',
}
export enum Severity {
    Unknown = 'UNKNOWN',
    Trace = 'TRACE',
    Debug = 'DEBUG',
    Detail = 'DETAIL',
    Info = 'INFO',
    Warn = 'WARN',
    Error = 'ERROR',
    Fatal = 'FATAL',
}
export const {
    useGetProcessConfigQuery,
    useUpdateProcessConfigMutation,
    useDeleteProcessConfigMutation,
    useUpdateExecutionRetainedMutation,
    useUpdateAutomaticProcessConfigMutation,
    useGetProcessConfigsQuery,
    useCreateProcessConfigMutation,
    useDuplicateProcessConfigMutation,
    useExportExecutionResultsCsvMutation,
    useCancelProcessMutation,
    useExecuteProcessMutation,
    useGetProcessConfigsMetadataQuery,
    useCompareProcessConfigsQuery,
    useGetProcessExecutionsQuery,
    useGetExecutionQuery,
    useDeleteExecutionMutation,
    useGetStepsInfosQuery,
    useGetExecutionResultsQuery,
    useGetExecutionReportsQuery,
    useGetExecutionReportsSeveritiesQuery,
    useGetExecutionLogsQuery,
    useGetExecutionLogsSearchQuery,
    useGetDebugInfosQuery,
    useGetAutomaticProcessConfigsQuery,
    useGetAutomaticProcessConfigsHistoryQuery,
    useGetAutomaticProcessExecutionsQuery,
} = injectedRtkApi;
