/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CommonContextualMenu, { MenuItemType } from './CommonContextualMenu';

const messages = {
    action: 'Action',
    disabledAction: 'Disabled action',
    moreActions: 'More actions',
    nestedAction: 'Nested action',
};

function renderMenu(menuItems: MenuItemType[]) {
    return render(
        <IntlProvider locale="en" messages={messages}>
            <CommonContextualMenu open anchorEl={document.body} menuItems={menuItems} />
        </IntlProvider>
    );
}

describe('CommonContextualMenu', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders translated items, dividers, and nested items', () => {
        renderMenu([
            { messageDescriptorId: 'action' },
            { isDivider: true },
            {
                messageDescriptorId: 'moreActions',
                subMenuItems: [{ messageDescriptorId: 'nestedAction' }],
            },
        ]);

        expect(screen.getByRole('menu')).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'Action' })).toBeInTheDocument();
        expect(screen.getByRole('separator')).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'More actions' })).toBeInTheDocument();
    });

    it('calls enabled item callbacks and ignores disabled items', async () => {
        const user = userEvent.setup();
        const onAction = vi.fn();
        const onDisabledAction = vi.fn();
        renderMenu([
            { messageDescriptorId: 'action', callback: onAction },
            { messageDescriptorId: 'disabledAction', callback: onDisabledAction, disabled: true },
        ]);

        await user.click(screen.getByRole('menuitem', { name: 'Action' }));

        expect(onAction).toHaveBeenCalledOnce();
        expect(screen.getByRole('menuitem', { name: 'Disabled action' })).toHaveAttribute('aria-disabled', 'true');
        expect(onDisabledAction).not.toHaveBeenCalled();
    });
});
