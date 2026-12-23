// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Translate a Clutter key event into the string keys used by keypad.js.
 *
 * Numeric values are X11 keysyms, which is what Clutter's KEY_* constants
 * contain. Keeping this mapping dependency-free makes the tricky keypad and
 * editing-key cases testable without a compositor.
 */

const KEYPAD_ZERO = 0xffb0;
const KEYPAD_NINE = 0xffb9;

const NAMED_KEYSYMS = new Map([
    [0xff0d, 'Enter'], // Return
    [0xff8d, 'Enter'], // KP_Enter
    [0xff08, 'Backspace'],
    [0xff1b, 'Escape'],
    [0xffff, 'Delete'],
    [0xffab, '+'], // KP_Add
    [0xffad, '-'], // KP_Subtract
    [0xffaa, '*'], // KP_Multiply
    [0xffaf, '/'], // KP_Divide
    [0xffae, '.'], // KP_Decimal
    [0xffbd, '='], // KP_Equal
]);

export function keyNameForEvent(keyval, unicode) {
    const named = NAMED_KEYSYMS.get(keyval);
    if (named) {
        return named;
    }

    if (keyval >= KEYPAD_ZERO && keyval <= KEYPAD_NINE) {
        return String(keyval - KEYPAD_ZERO);
    }

    if (unicode) {
        const [first] = Array.from(unicode);
        if (first && first !== '\0') {
            return first;
        }
    }

    if (keyval >= 0x20 && keyval <= 0x7e) {
        return String.fromCodePoint(keyval);
    }

    return null;
}
