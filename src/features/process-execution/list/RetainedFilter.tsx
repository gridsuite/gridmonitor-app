/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { FormControl, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import {
    FilterTextComparators,
    useCustomAggridColumnFilter,
    type CustomAggridFilterParams,
} from '@gridsuite/commons-ui';
import { useIntl } from 'react-intl';

export function RetainedFilter({ colId, filterParams }: Readonly<CustomAggridFilterParams>) {
    const intl = useIntl();
    const { selectedFilterData, handleChangeFilterValue } = useCustomAggridColumnFilter(colId, filterParams);
    const value = Array.isArray(selectedFilterData) && selectedFilterData.length === 1 ? selectedFilterData[0] : 'all';

    return (
        <FormControl sx={{ px: 2, py: 1 }}>
            <RadioGroup
                value={value}
                onChange={(_, selected) =>
                    handleChangeFilterValue({
                        value: selected === 'all' ? undefined : [selected],
                        type: FilterTextComparators.EQUALS,
                    })
                }
            >
                {['all', 'true', 'false'].map((option) => (
                    <FormControlLabel
                        key={option}
                        value={option}
                        control={<Radio size="small" />}
                        label={intl.formatMessage({ id: `processExecution.filter.retained.${option}` })}
                    />
                ))}
            </RadioGroup>
        </FormControl>
    );
}
