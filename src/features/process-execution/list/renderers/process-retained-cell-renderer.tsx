/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { SafetyCheck as SafetyCheckIcon } from '@mui/icons-material';

export type ProcessRetainedCellRendererProps = { value?: boolean };

export function ProcessRetainedCellRenderer({ value }: Readonly<ProcessRetainedCellRendererProps>) {
    if (value !== true) {
        return null;
    }

    return <SafetyCheckIcon color="primary" fontSize="medium" sx={{ marginTop: '7px', marginLeft: '3px' }} />;
}
