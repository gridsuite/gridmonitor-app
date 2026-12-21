/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { describe, expect, it } from 'vitest';
import { createIntl, createIntlCache } from 'react-intl';
import { automaticProcessExecutionListColumnsDefinition } from './automatic-process-execution-list-util';

describe('automaticProcessExecutionListColumnsDefinition', () => {
    it('defines the automatic execution columns and uses the case name renderer', () => {
        const intl = createIntl(
            {
                locale: 'en',
                messages: {
                    'processExecution.column.processType': 'Type',
                    'processExecution.column.processStatus': 'Status',
                    'processExecution.column.case': 'Case',
                    'processExecution.column.scheduledAt': 'Scheduled',
                    'processExecution.column.startedAt': 'Started',
                    'processExecution.column.completedAt': 'Finished',
                },
            },
            createIntlCache()
        );
        const columns = automaticProcessExecutionListColumnsDefinition(intl, {}, (value) => value);

        expect(columns.map((column) => column.colId)).toEqual([
            'processType',
            'processStatus',
            'caseName',
            'processScheduledAt',
            'processStartedAt',
            'processCompletedAt',
            'ProcessShowDetails',
        ]);
    });
});
