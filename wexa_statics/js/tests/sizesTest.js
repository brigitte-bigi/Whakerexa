/**
:filename: tests.js.sizesTest.js
:author: Brigitte Bigi
:contact: contact@sppas.org
:summary: Test file of the sizes which follow the text.

.. _This file is part of Whakerexa: https://github.com/brigitte-bigi/Whakerexa ,
.. on 2026-12-27.
    -------------------------------------------------------------------------

    Copyright (C) 2026 Brigitte Bigi
    Laboratoire Parole et Langage, Aix-en-Provence, France

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <https://www.gnu.org/licenses/>.

    This banner notice must not be removed.

    -------------------------------------------------------------------------

*/

// instantiate unit tests class
let sizes_tests = new UnitTest();


/**
 * What holds a text, or is drawn beside it: the sheet, the selector as it is
 * written, and the property whose size follows the size of the text.
 */
const SIZES_OF_TEXT = [
    ['wexa.css', ':is(nav.nav-wexa, aside.appmenu nav)', 'min-height'],
    ['wexa.css', 'input[name=search]', 'background-size'],
    ['wexa.css', 'input:not([type=checkbox],[type=radio],[type=range])', 'height'],
    ['layout.css', '.card .card-header', 'min-height'],
    ['layout.css', '.card .card-header', 'max-height'],
    ['layout.css', '.card .card-footer', 'min-height'],
    ['layout.css', '.card .card-footer', 'max-height'],
    ['dialog.css', 'dialog[role=alertdialog]', 'min-width'],
    ['dialog.css', 'dialog[role=alertdialog] > div', 'flex'],
    ['extras/keypiano.css', '.wexa-key-piano-control svg', 'height'],
    ['extras/keypiano.css', '.wexa-key-piano-control svg', 'width'],
    ['extras/sortatable.css', '.sortatable', 'min-height'],
    ['extras/sortatable.css', '.sortatable::after', 'width'],
    ['extras/sortatable.css', '.sortatable::after', 'height'],
    ['extras/sortatable.css', '.sortatable:not(.sort-asc):not(.sort-desc)::after', 'width'],
    ['extras/sortatable.css', '.sortatable:not(.sort-asc):not(.sort-desc)::after', 'border-top'],
    ['extras/sortatable.css', '.sort-asc::after', 'border-width'],
    ['extras/sortatable.css', '.sort-desc::after', 'border-width']
];


/**
 * Give the values a sheet declares for a property of a selector.
 *
 * The text of the sheet is read, and not what a browser computes: a computed
 * size is in pixels, and no longer says what it was written with.
 *
 * @param text {String} The content of the stylesheet.
 * @param selector {String} The end of the list of selectors of the rule.
 * @param property {String} The name of the property.
 * @returns {String[]} The declared values, in the order they are written.
 */
function sizes_declared(text, selector, property) {
    const values = [];
    const rules = text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{};]+)\{([^{}]*)\}/g);

    for (const rule of rules) {
        const written = rule[1].trim();
        const last = written.split('\n').pop().trim();
        if (written !== selector && last !== selector) {
            continue;
        }

        for (const declaration of rule[2].split(';')) {
            const colon = declaration.indexOf(':');
            if (declaration.slice(0, colon).trim() === property) {
                values.push(declaration.slice(colon + 1).trim());
            }
        }
    }

    return values;
}


// -----------------------------------------------------------------------
// The mode "contrast" enlarges the text with --font-size, which a size in
// rem ignores: what holds a text is measured with --font-size.
// -----------------------------------------------------------------------

sizes_tests.add_test(async () => {
    for (const [sheet, selector, property] of SIZES_OF_TEXT) {
        const response = await fetch('../../css/' + sheet, { cache: 'no-store' });
        const values = sizes_declared(await response.text(), selector, property);
        const following = values.filter(value => value.includes('var(--font-size)') === true
            && /\drem\b/.test(value) === false);

        const name = (sheet + '_' + selector + '_' + property).replace(/[^a-z]+/g, '_');
        UnitTest.assert_values_equals(true, values.length > 0, 'sizes_declared_' + name + '_test');
        UnitTest.assert_values_equals(values.length, following.length, 'sizes_follow_' + name + '_test');
    }
});


// -----------------------------------------------------------------------
// The classes of width all declare the same property: an element has the
// proportion its class says, and not a minimum its content goes beyond.
// -----------------------------------------------------------------------

sizes_tests.add_test(async () => {
    const response = await fetch('../../css/layout.css', { cache: 'no-store' });
    const text = await response.text();

    for (const size of ['10', '20', '30', '40', '50', '60', '70', '80', '90', '95', 'full']) {
        const selector = '.width_' + size;
        UnitTest.assert_values_equals(1, sizes_declared(text, selector, 'width').length,
            'sizes_width_' + size + '_test');
        UnitTest.assert_values_equals(0, sizes_declared(text, selector, 'min-width').length,
            'sizes_width_' + size + '_no_minimum_test');
    }
});

// -----------------------------------------------------------------------
// The items of a flex-panel stay on one line: the ones of a wrap-panel are
// those which go to the next line.
// -----------------------------------------------------------------------

sizes_tests.add_test(async () => {
    const response = await fetch('../../css/layout.css', { cache: 'no-store' });
    const text = await response.text();

    UnitTest.assert_values_equals(0, sizes_declared(text, '.flex-panel', 'flex-wrap').length,
        'sizes_flex_panel_is_one_line_test');
    UnitTest.assert_values_equals('wrap', sizes_declared(text, '.wrap-panel', 'flex-wrap').join(),
        'sizes_wrap_panel_wraps_test');
});


// launch all unit tests added
sizes_tests.launch_unit_test();
