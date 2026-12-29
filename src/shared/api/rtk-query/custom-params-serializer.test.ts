/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { describe, expect, it } from 'vitest';
import { customParamsSerializer } from './custom-params-serializer';

describe('customParamsSerializer', () => {
    it('serializes each array item as a repeated query parameter', () => {
        const query = customParamsSerializer({
            sort: ['col1,asc', 'col2,desc'],
        });
        const params = new URLSearchParams(query);

        expect(params.getAll('sort')).toEqual(['col1,asc', 'col2,desc']);
    });

    it('preserves scalar parameters and omits undefined values', () => {
        const query = customParamsSerializer({
            page: 0,
            enabled: false,
            filters: undefined,
        });
        const params = new URLSearchParams(query);

        expect(params.get('page')).toBe('0');
        expect(params.get('enabled')).toBe('false');
        expect(params.has('filters')).toBe(false);
    });

    it('omits empty arrays', () => {
        const params = new URLSearchParams(
            customParamsSerializer({
                sort: [],
                page: 1,
            })
        );

        expect(params.has('sort')).toBe(false);
        expect(params.get('page')).toBe('1');
    });

    it('URL-encodes values and decodes them back unchanged', () => {
        const params = new URLSearchParams(
            customParamsSerializer({
                sort: ['column name,asc', 'other&column,desc'],
            })
        );

        expect(params.getAll('sort')).toEqual(['column name,asc', 'other&column,desc']);
    });
});
