/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ReactNode, useCallback } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Divider, ListItemIcon, ListItemText, Menu, MenuProps, styled } from '@mui/material';
import { CustomMenuItem, CustomNestedMenuItem, type MuiStyles } from '@gridsuite/commons-ui';

const StyledMenu = styled((props: MenuProps) => <Menu elevation={0} {...props} />)({
    '.MuiMenu-paper': {
        border: '1px solid #d3d4d5',
    },
});

const styles = {
    nestedItem: {
        '.MuiMenuItem-root, .MuiTypography-root': {
            paddingLeft: 0.5,
        },
        '.MuiMenuItem-root, .MuiSvgIcon-root': {
            marginTop: '2px',
        },
        paddingLeft: 2,
    },
} as const satisfies MuiStyles;

export type MenuItemType =
    | {
          isDivider: true;
      }
    | {
          isDivider?: false;
          messageDescriptorId: string;
          callback?: () => void;
          icon?: ReactNode;
          disabled?: boolean;
          subMenuItems?: MenuItemType[];
      };

export interface CommonContextualMenuProps extends MenuProps {
    menuItems?: MenuItemType[];
}

export default function CommonContextualMenu({ menuItems, ...menuProps }: Readonly<CommonContextualMenuProps>) {
    const intl = useIntl();

    const renderMenuItems = useCallback(
        (items: MenuItemType[] | undefined) => {
            let dividerCount = 0;
            return items?.map((menuItem) => {
                if (menuItem.isDivider) {
                    dividerCount += 1;
                    return <Divider key={`divider${dividerCount}`} />;
                }
                if (menuItem.subMenuItems === undefined) {
                    return (
                        <CustomMenuItem
                            key={menuItem.messageDescriptorId}
                            onClick={() => menuItem.callback?.()}
                            disabled={menuItem.disabled ?? false}
                        >
                            {menuItem.icon && <ListItemIcon sx={{ minWidth: '25px' }}>{menuItem.icon}</ListItemIcon>}
                            <ListItemText primary={<FormattedMessage id={menuItem.messageDescriptorId} />} />
                        </CustomMenuItem>
                    );
                }
                return (
                    <CustomNestedMenuItem
                        key={menuItem.messageDescriptorId}
                        label={intl.formatMessage({ id: menuItem.messageDescriptorId })}
                        disabled={menuItem.disabled}
                        leftIcon={menuItem.icon}
                        sx={styles.nestedItem}
                    >
                        {renderMenuItems(menuItem.subMenuItems)}
                    </CustomNestedMenuItem>
                );
            });
        },
        [intl]
    );

    return (
        <StyledMenu keepMounted {...menuProps}>
            {renderMenuItems(menuItems)}
        </StyledMenu>
    );
}
