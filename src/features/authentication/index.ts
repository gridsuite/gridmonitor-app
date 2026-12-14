/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export {
    selectAuthenticationRouterError,
    selectShowAuthenticationRouterLogin,
    selectSignInCallbackError,
} from './store/authentication.selectors';
export { authenticationReducer } from './store/authentication.slice';
export type { UserProfile } from './store/authentication.type';
export { useStableUserProfile } from './hooks/use-stable-user-profile';
