/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { backendFetchFile } from '@gridsuite/commons-ui';

export async function downloadDebugFile(executionId: string): Promise<void> {
    const blob = await backendFetchFile(
        `${import.meta.env.VITE_API_GATEWAY}/monitor/v1/executions/${encodeURIComponent(executionId)}/debug-infos`,
        {
            method: 'GET',
        }
    );
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(blob);
    try {
        anchor.href = url;
        anchor.download = 'monitor_debug_archive.zip';
        document.body.appendChild(anchor);
        anchor.click();
    } finally {
        anchor.remove();
        URL.revokeObjectURL(url);
    }
}
