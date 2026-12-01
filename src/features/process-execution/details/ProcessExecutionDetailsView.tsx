/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Breadcrumbs,
    Button,
    Grid,
    Link,
    Stack,
    Typography,
    useTheme,
} from '@mui/material';

import { ExpandMore, RotateRightOutlined } from '@mui/icons-material';
import { grey } from '@mui/material/colors';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link as RouterLink } from 'react-router';
import { fetchElementNames } from '@gridsuite/commons-ui';
import { ExecutionStatus } from '../../../shared/ui/ExecutionStatus';
import { ProcessExecution, ProcessStatus } from '../../../shared/api/monitor-api';
import { getFormattedDate } from '../../../shared/lib/date-time-formatter';
import { APP_PATHS } from '../../../app/router/paths';
import ResponsiveStepper from './steps/ResponsiveStepper';
import { ProcessStepModel } from '../models/process-execution';
import { InfoItem, InfoItemType } from './InfoItem';
import { ExecutionResultPanel } from '../results/ExecutionResultPanel';

type ProcessExecutionDetailsProps = {
    execution: ProcessExecution;
    steps: ProcessStepModel[];
};

export function ProcessExecutionDetailsView({ execution, steps }: Readonly<ProcessExecutionDetailsProps>) {
    const executionCompleted = execution.status?.toUpperCase() === ProcessStatus.Completed;
    const [isOpen, setIsOpen] = useState(!executionCompleted);

    const [names, setNames] = useState<Record<string, string>>({});

    const intl = useIntl();

    const theme = useTheme();

    const caseName = names[execution.caseUuid];
    const processConfigName = names[execution.processConfigId];

    useEffect(() => {
        let active = true;
        fetchElementNames(new Set([execution.processConfigId, execution.caseUuid]))
            .then((result) => {
                if (active) setNames(result);
            })
            .catch(() => {
                if (active) setNames({});
            });
        return () => {
            active = false;
        };
    }, [execution.processConfigId, execution.caseUuid]);

    const boxBackground = theme.palette.mode === 'dark' ? grey[900] : grey[100];

    const handleAccordionChange = (_event: React.SyntheticEvent, expanded: boolean) => {
        setIsOpen(expanded);
    };

    return (
        <Box
            sx={{
                p: 3,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: 0,
                minWidth: 0,
                width: '100%',
            }}
        >
            <Breadcrumbs separator="/">
                <Link component={RouterLink} to={APP_PATHS.process.results} underline="hover">
                    <Typography variant="subtitle1">
                        <FormattedMessage id="process.execution.history.title" />
                    </Typography>
                </Link>

                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    <FormattedMessage id={execution.type} />
                </Typography>
            </Breadcrumbs>
            <Stack
                spacing={3}
                sx={{
                    mt: 1,
                    flex: 1,
                    minHeight: 0,
                    minWidth: 0,
                }}
            >
                <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
                >
                    <Stack direction="row" spacing={1}>
                        <Typography variant="h6" noWrap>
                            <FormattedMessage id={execution.type} />
                        </Typography>

                        {execution.status && <ExecutionStatus value={execution.status} />}
                    </Stack>

                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            flex: '0 0 auto',
                        }}
                    >
                        <Button
                            component={RouterLink}
                            to="logs"
                            variant="outlined"
                            disabled={execution.status === ProcessStatus.Scheduled}
                        >
                            <FormattedMessage id="Logs" />
                        </Button>

                        <Button variant="contained" disabled>
                            <FormattedMessage id="process.execution.details.compareAggregate" />
                        </Button>
                    </Stack>
                </Stack>
                {!executionCompleted && (
                    <Box sx={{ p: 1, bgcolor: boxBackground }}>
                        <Typography variant="subtitle1" sx={{ px: 1, mb: 2 }}>
                            <FormattedMessage id="process.execution.details.analysisProgress" />
                        </Typography>
                        <ResponsiveStepper steps={steps} />
                    </Box>
                )}
                <Accordion
                    expanded={isOpen}
                    elevation={theme.palette.mode === 'dark' ? 0 : 1}
                    onChange={handleAccordionChange}
                    sx={{
                        flexShrink: 0,
                        '&.Mui-expanded': {
                            mb: 0,
                        },
                    }}
                >
                    <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography component="span" variant="body1">
                            <FormattedMessage id="processConfigGeneralInformation" />
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ mb: 0 }}>
                        <Grid
                            container
                            columns={{ xs: 6, sm: 12 }}
                            columnSpacing={2}
                            rowSpacing={2}
                            sx={{
                                width: '100%',
                                boxSizing: 'border-box',
                            }}
                        >
                            <InfoItem
                                label="process.execution.details.launchedBy"
                                value={execution.userIdentity ?? execution.userId}
                                infoType={InfoItemType.User}
                            />

                            <InfoItem
                                label="process.execution.details.scheduledAt"
                                value={getFormattedDate(intl.locale, execution.scheduledAt).formattedDate}
                            />

                            <InfoItem
                                label="process.execution.details.startedAt"
                                value={getFormattedDate(intl.locale, execution.startedAt).formattedDate}
                            />

                            <InfoItem
                                label="process.execution.details.completedAt"
                                value={getFormattedDate(intl.locale, execution.completedAt).formattedDate}
                            />

                            <InfoItem
                                label="process.execution.details.configuration"
                                value={processConfigName}
                                infoType={InfoItemType.Url}
                            />

                            <InfoItem label="process.execution.details.case" value={caseName} />
                        </Grid>
                    </AccordionDetails>
                </Accordion>
                {executionCompleted ? (
                    <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, width: '100%', display: 'flex' }}>
                        <ExecutionResultPanel
                            executionId={execution.id}
                            processType={execution.type}
                            executionStatus={execution.status}
                        />
                    </Box>
                ) : (
                    <Stack
                        sx={{
                            padding: 5,
                            bgcolor: boxBackground,
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 0.8,
                        }}
                    >
                        <RotateRightOutlined sx={{ fontSize: 24 }} />
                        <Typography variant="body1">
                            <FormattedMessage id="table.resultsNotAvailable" />
                        </Typography>
                    </Stack>
                )}
            </Stack>
        </Box>
    );
}
