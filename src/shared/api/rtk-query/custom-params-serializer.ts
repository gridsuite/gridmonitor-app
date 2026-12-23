/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export function customParamsSerializer(params: Record<string, unknown>) {
    const serializedParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value === undefined) {
            return;
        }
        if (Array.isArray(value)) {
            // array `param` is in format ['key1,value1', 'key2,value2']
            // and we want to send them as multiple query parameters like ?param=key1,value1&param=key2,value2
            value.forEach((v) => {
                serializedParams.append(key, String(v));
            });
        } else {
            serializedParams.append(key, String(value));
        }
    });
    return serializedParams.toString();
}
