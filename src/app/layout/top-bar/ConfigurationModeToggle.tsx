/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { FormControlLabel, Switch } from '@mui/material';
import type { ChangeEvent } from 'react';
import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router';
import { APP_PATHS } from '../../router/paths';

export function ConfigurationModeToggle({ isConfigurationMode }: { readonly isConfigurationMode: boolean }) {
    const intl = useIntl();
    const navigate = useNavigate();

    const handleToggle = (_event: ChangeEvent<HTMLInputElement>, checked: boolean) => {
        navigate(checked ? APP_PATHS.processConfig.root : APP_PATHS.home, { replace: true }); // NOSONAR : with BrowserRouter, navigate is a synchronous function
    };

    return (
        <FormControlLabel
            control={<Switch color="secondary" checked={isConfigurationMode} onChange={handleToggle} />}
            label={intl.formatMessage({ id: 'topBar.configurationMode' })}
            labelPlacement="start"
            slotProps={{ typography: { variant: 'subtitle2', sx: { color: 'secondary.main' } } }}
            sx={{ mx: 0, flexShrink: 0, whiteSpace: 'nowrap' }}
        />
    );
}
