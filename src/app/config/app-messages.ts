/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    cardErrorBoundaryEn,
    cardErrorBoundaryFr,
    descriptionEn,
    descriptionFr,
    genericValidationEn,
    genericValidationFr,
    processConfigEn,
    processConfigFr,
    parametersEn,
    parametersFr,
    networkModificationsEn,
    networkModificationsFr,
    filterEn,
    filterFr,
    treeviewFinderEn,
    treeviewFinderFr,
    GsLangUser,
    loginEn,
    loginFr,
    topBarEn,
    topBarFr,
    tableEn,
    tableFr,
    reportViewerEn,
    reportViewerFr,
    businessErrorsEn,
    businessErrorsFr,
    errorsFr,
    errorsEn,
} from '@gridsuite/commons-ui';
import type { IntlConfig } from 'react-intl';
import pluginMessagesEn from 'plugins/translations/en.json';
import pluginMessagesFr from 'plugins/translations/fr.json';
import commonsEn from 'shared/translations/en/common.json';
import commonsFr from 'shared/translations/fr/common.json';
import backendMessageFr from 'shared/translations/fr/backend.json';
import backendMessageEn from 'shared/translations/en/backend.json';
import commonsUiMessageFr from 'shared/translations/fr/commons-ui.json';
import commonsUiMessageEn from 'shared/translations/en/commons-ui.json';
import processExecutionFr from '../../shared/translations/fr/process-execution.json';
import processExecutionEn from '../../shared/translations/en/process-execution.json';
import processConfigsFr from '../../shared/translations/fr/process-config.json';
import processConfigsEn from '../../shared/translations/en/process-config.json';

export const appMessages: Record<GsLangUser, IntlConfig['messages']> = {
    en: {
        ...loginEn,
        ...topBarEn,
        ...cardErrorBoundaryEn,
        ...descriptionEn,
        ...genericValidationEn,
        ...processConfigEn,
        ...treeviewFinderEn,
        ...parametersEn,
        ...networkModificationsEn,
        ...filterEn,
        ...tableEn,
        ...reportViewerEn,
        ...businessErrorsEn,
        ...errorsEn,
        ...commonsUiMessageEn,
        ...commonsEn,
        ...backendMessageEn,
        ...processExecutionEn,
        ...processConfigsEn,
        ...pluginMessagesEn, // keep it at the end to allow translation overwriting
    },
    fr: {
        ...loginFr,
        ...topBarFr,
        ...cardErrorBoundaryFr,
        ...descriptionFr,
        ...genericValidationFr,
        ...processConfigFr,
        ...treeviewFinderFr,
        ...parametersFr,
        ...networkModificationsFr,
        ...filterFr,
        ...tableFr,
        ...reportViewerFr,
        ...businessErrorsFr,
        ...errorsFr,
        ...commonsUiMessageFr,
        ...commonsFr,
        ...backendMessageFr,
        ...processExecutionFr,
        ...processConfigsFr,
        ...pluginMessagesFr, // keep it at the end to allow translation overwriting
    },
};
