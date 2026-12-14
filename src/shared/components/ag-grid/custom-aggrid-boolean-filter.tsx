/**
 * Copyright (c) 2024, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { IconButton, MenuItem, Select, SelectChangeEvent } from '@mui/material';
import { Clear as ClearIcon } from '@mui/icons-material';
import { useIntl } from 'react-intl';
import {
    BooleanFilterValue,
    useCustomAggridColumnFilter,
    CustomAggridFilterParams,
    mergeSx,
    type MuiStyles,
    FilterDataTypes,
} from '@gridsuite/commons-ui';

const styles = {
    input: {
        minWidth: '250px',
        maxWidth: '40%',
        paddingRight: '0px',
    },
} as const satisfies MuiStyles;

export function CustomAggridBooleanFilter({ colId, filterParams }: Readonly<CustomAggridFilterParams>) {
    const intl = useIntl();

    const { selectedFilterData, handleChangeFilterValue } = useCustomAggridColumnFilter(colId, filterParams);

    const handleValueChange = (event: SelectChangeEvent) => {
        const newValue = event.target.value;
        handleChangeFilterValue({
            value: newValue,
            type: 'booleanMatches',
            dataType: FilterDataTypes.BOOLEAN,
        });
    };

    const handleClearFilter = () => {
        handleChangeFilterValue({
            value: undefined,
        });
    };

    return (
        <Select
            fullWidth
            size="small"
            value={typeof selectedFilterData === 'string' ? selectedFilterData : ''}
            onChange={handleValueChange}
            sx={mergeSx(styles.input, {
                '& .MuiSelect-outlined ~ .MuiSelect-icon': {
                    display: selectedFilterData ? 'none' : '',
                },
            })}
            endAdornment={
                typeof selectedFilterData === 'string' && (
                    <IconButton onClick={handleClearFilter}>
                        <ClearIcon fontSize="small" />
                    </IconButton>
                )
            }
        >
            {Object.values(BooleanFilterValue).map((option) => (
                <MenuItem key={option} value={option}>
                    {intl.formatMessage({
                        id: option,
                    })}
                </MenuItem>
            ))}
        </Select>
    );
}
