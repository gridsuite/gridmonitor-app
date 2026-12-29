/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { IntlProvider, useIntl } from 'react-intl';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    type ProcessExecution,
    ProcessExecutionTriggerType,
    ProcessStatus,
    ProcessType,
    StepStatus,
} from '../../../shared/api/monitor-api';
import { renderWithProviders } from '../../../test-utils/render-with-providers';
import { ProcessExecutionDetailsView } from './ProcessExecutionDetailsView';
import type { ProcessStepModel } from '../models/process-execution';
import { server } from '../../../test-utils/msw/server';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return {
        ...actual,
        fetchElementNames: vi.fn().mockResolvedValue({
            'process-config-1': 'Load-flow configuration',
        }),
        UserAvatar: ({ label }: { label: string }) => <span>{label}</span>,
    };
});

vi.mock('../results/ExecutionResultPanel', () => ({
    ExecutionResultPanel: ({ processType }: { processType: string }) => (
        <div data-testid="execution-result-panel">{processType}</div>
    ),
}));
class ResizeObserverMock {
    observe = vi.fn();

    disconnect = vi.fn();
}

const execution: ProcessExecution = {
    id: 'execution-1',
    type: ProcessType.Loadflow,
    caseUuid: 'case-1',
    caseName: 'Test case',
    processConfigId: 'process-config-1',
    status: ProcessStatus.Running,
    triggerType: ProcessExecutionTriggerType.Manual,
    executionEnvName: 'test',
    scheduledAt: '2026-01-01T09:55:00Z',
    startedAt: '2026-01-01T10:00:00Z',
    completedAt: '2026-01-01T10:05:00Z',
    userId: 'test-user',
};

const steps: ProcessStepModel[] = [
    {
        id: 'step-1',
        stepType: 'LOAD_NETWORK',
        stepOrder: 0,
        status: StepStatus.Completed,
        completedAt: new Date('2026-01-01T09:53:00Z'),
    },
    {
        id: 'step-2',
        stepType: 'APPLY_MODIFICATIONS',
        stepOrder: 1,
        status: StepStatus.Failed,
        startedAt: new Date('2026-01-01T09:53:00Z'),
        completedAt: new Date('2026-01-01T09:53:00Z'),
    },
    {
        id: 'step-3',
        stepType: 'RUN_LF_COMPUTATION',
        stepOrder: 2,
        status: StepStatus.Running,
        startedAt: new Date('2026-01-01T09:54:00Z'),
    },
    {
        id: 'step-4',
        stepType: 'RUN_SA_COMPUTATION',
        stepOrder: 3,
        status: StepStatus.Scheduled,
    },
];

function TestMessages({ children }: Readonly<{ children: ReactNode }>) {
    const intl = useIntl();
    return (
        <IntlProvider locale={intl.locale} messages={{ ...intl.messages, UNKNOWN: 'Unknown' }}>
            {children}
        </IntlProvider>
    );
}

describe('ProcessExecutionDetailsView', () => {
    beforeEach(() => {
        vi.stubGlobal('ResizeObserver', ResizeObserverMock);
    });
    it('renders the execution details of a running process', async () => {
        renderWithProviders(<ProcessExecutionDetailsView execution={execution} steps={steps} />);

        expect(screen.getAllByText('LoadFlow')[0]).toBeInTheDocument();
        expect(screen.getByText('Running')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Logs' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Compare / Aggregate' })).toBeDisabled();
        expect(screen.getAllByText('Load case')[0]).toBeInTheDocument();
        expect(screen.getAllByText('Apply modifications')[0]).toBeInTheDocument();
        expect(screen.getByText('General informations')).toBeInTheDocument();
        expect(screen.getByText('Results not available.')).toBeInTheDocument();

        expect(await screen.findByText('Load-flow configuration')).toBeInTheDocument();
        expect(screen.getByText('Test case')).toBeInTheDocument();
    });

    it('renders the execution details of a finished', async () => {
        renderWithProviders(
            <ProcessExecutionDetailsView execution={{ ...execution, status: ProcessStatus.Completed }} steps={steps} />
        );

        expect(screen.getAllByText('LoadFlow')[0]).toBeInTheDocument();
        expect(screen.getAllByText('Finished')[0]).toBeInTheDocument();
        expect(screen.getByTestId('execution-result-panel')).toHaveTextContent('LOADFLOW');
        expect(screen.queryByText('Results not available.')).not.toBeInTheDocument();
        expect(await screen.findByText('Load-flow configuration')).toBeInTheDocument();
    });

    it('renders the execution details of a failed process', async () => {
        renderWithProviders(
            <ProcessExecutionDetailsView execution={{ ...execution, status: ProcessStatus.Failed }} steps={steps} />
        );

        expect(screen.getAllByText('LoadFlow')[0]).toBeInTheDocument();
        expect(screen.getAllByText('Failed')[0]).toBeInTheDocument();
        expect(screen.queryByTestId('execution-result-panel')).not.toBeInTheDocument();
        expect(screen.getByText('Results not available.')).toBeInTheDocument();
        expect(await screen.findByText('Load-flow configuration')).toBeInTheDocument();
    });

    describe('retain execution', () => {
        const completed = { ...execution, status: ProcessStatus.Completed };

        it('retains the execution from the menu', async () => {
            const onRetain = vi.fn();
            server.use(
                http.put('*/v1/executions/execution-1', async ({ request }) => {
                    onRetain(await request.json());
                    return new HttpResponse(null, { status: 200 });
                })
            );
            const { user } = renderWithProviders(
                <TestMessages>
                    <ProcessExecutionDetailsView execution={completed} steps={steps} />
                </TestMessages>
            );

            expect(screen.queryByTestId('SafetyCheckIcon')).not.toBeInTheDocument();
            await user.click(screen.getByRole('button', { name: 'more' }));
            expect(await screen.findByRole('menuitem', { name: 'Delete' })).not.toHaveAttribute(
                'aria-disabled',
                'true'
            );
            await user.click(screen.getByRole('menuitem', { name: 'Retain' }));

            await waitFor(() => expect(onRetain).toHaveBeenCalledWith({ retained: true }));
        });

        it('shows the retained icon, offers to stop retaining and disables delete', async () => {
            const onRetain = vi.fn();
            server.use(
                http.put('*/v1/executions/execution-1', async ({ request }) => {
                    onRetain(await request.json());
                    return new HttpResponse(null, { status: 200 });
                })
            );
            const { user } = renderWithProviders(
                <TestMessages>
                    <ProcessExecutionDetailsView execution={{ ...completed, retained: true }} steps={steps} />
                </TestMessages>
            );

            const icon = screen.getByLabelText('Retained (protected from deletion)');
            expect(icon).toHaveAttribute('data-testid', 'SafetyCheckIcon');
            await user.hover(icon);
            expect(await screen.findByRole('tooltip')).toHaveTextContent('Retained');
            await user.click(screen.getByRole('button', { name: 'more' }));
            expect(await screen.findByRole('menuitem', { name: 'Delete' })).toHaveAttribute('aria-disabled', 'true');
            expect(screen.queryByRole('menuitem', { name: 'Retain' })).not.toBeInTheDocument();
            await user.click(screen.getByRole('menuitem', { name: 'Stop retaining' }));

            await waitFor(() => expect(onRetain).toHaveBeenCalledWith({ retained: false }));
        });
    });

    describe('delete execution', () => {
        it.each([
            [ProcessStatus.Completed, false],
            [ProcessStatus.Failed, false],
            [ProcessStatus.Canceled, false],
            [ProcessStatus.Running, true],
            [ProcessStatus.Scheduled, true],
            ['UNKNOWN' as ProcessStatus, true],
        ])('sets delete disabled for status %s to %s', async (status, disabled) => {
            const { user } = renderWithProviders(
                <TestMessages>
                    <ProcessExecutionDetailsView execution={{ ...execution, status }} steps={steps} />
                </TestMessages>
            );

            await user.click(screen.getByRole('button', { name: 'more' }));
            const deleteItem = await screen.findByRole('menuitem', { name: 'Delete' });
            if (disabled) {
                expect(deleteItem).toHaveAttribute('aria-disabled', 'true');
                expect(screen.queryByText('Delete the execution and its results ?')).not.toBeInTheDocument();
            } else {
                expect(deleteItem).not.toHaveAttribute('aria-disabled', 'true');
                await user.click(deleteItem);
                expect(await screen.findByText('Delete the execution and its results ?')).toBeInTheDocument();
            }
        });

        const renderWithRoutes = () =>
            renderWithProviders(
                <Routes>
                    <Route
                        path="/process/results/:id"
                        element={
                            <ProcessExecutionDetailsView
                                execution={{ ...execution, status: ProcessStatus.Completed }}
                                steps={steps}
                            />
                        }
                    />
                    <Route path="/process/results" element={<div>executions list</div>} />
                </Routes>,
                { initialEntries: ['/process/results/execution-1'] }
            );

        it('deletes the execution after confirmation and goes back to the list', async () => {
            const onDelete = vi.fn();
            server.use(
                http.delete('*/v1/executions/execution-1', () => {
                    onDelete();
                    return new HttpResponse(null, { status: 200 });
                })
            );
            const { user } = renderWithRoutes();

            await user.click(screen.getByRole('button', { name: 'more' }));
            await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));

            expect(await screen.findByText('Delete the execution and its results ?')).toBeInTheDocument();
            await user.click(screen.getByRole('button', { name: 'Delete' }));

            expect(await screen.findByText('executions list')).toBeInTheDocument();
            expect(onDelete).toHaveBeenCalledTimes(1);
        });

        it('does not delete the execution when the confirmation is cancelled', async () => {
            const onDelete = vi.fn();
            server.use(
                http.delete('*/v1/executions/execution-1', () => {
                    onDelete();
                    return new HttpResponse(null, { status: 200 });
                })
            );
            const { user } = renderWithRoutes();

            await user.click(screen.getByRole('button', { name: 'more' }));
            await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
            await user.click(await screen.findByRole('button', { name: 'Cancel' }));

            await waitFor(() => {
                expect(screen.queryByText('Delete the execution and its results ?')).not.toBeInTheDocument();
            });
            expect(onDelete).not.toHaveBeenCalled();
            expect(screen.queryByText('executions list')).not.toBeInTheDocument();
        });
    });
});
