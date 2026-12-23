// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    keyNameForEvent,
} from '../lib/keyboard.js';
import { keyboardAction } from '../lib/keypad.js';

test('printable keys fall back to their keysym when unicode is empty', () => {
    assert.equal(keyNameForEvent(0x30, ''), '0');
    assert.equal(keyNameForEvent(0x39, null), '9');
    assert.equal(keyNameForEvent(0x2b, ''), '+');
    assert.equal(keyNameForEvent(0x2e, undefined), '.');
    assert.equal(keyNameForEvent(0x5e, ''), '^');
    assert.equal(keyNameForEvent(0x70, ''), 'p');
});

test('named editing and enter keys are normalised', () => {
    assert.equal(keyNameForEvent(0xff0d, null), 'Enter');
    assert.equal(keyNameForEvent(0xff8d, null), 'Enter');
    assert.equal(keyNameForEvent(0xff08, null), 'Backspace');
    assert.equal(keyNameForEvent(0xff1b, null), 'Escape');
    assert.equal(keyNameForEvent(0xffff, null), 'Delete');
});

test('numeric keypad keys are normalised', () => {
    assert.equal(keyNameForEvent(0xffb0, null), '0');
    assert.equal(keyNameForEvent(0xffb7, null), '7');
    assert.equal(keyNameForEvent(0xffab, null), '+');
    assert.equal(keyNameForEvent(0xffad, null), '-');
    assert.equal(keyNameForEvent(0xffaa, null), '*');
    assert.equal(keyNameForEvent(0xffaf, null), '/');
    assert.equal(keyNameForEvent(0xffae, null), '.');
    assert.equal(keyNameForEvent(0xffbd, null), '=');
});

test('unicode wins for layouts that produce a different character', () => {
    assert.equal(keyNameForEvent(0x7a, 'y'), 'y');
    assert.equal(keyNameForEvent(0x1008ff00, '€'), '€');
    assert.equal(keyNameForEvent(0x37, '\0'), '7');
});

test('non-printable unknown keys are ignored', () => {
    assert.equal(keyNameForEvent(0xffe1, ''), null);
    assert.equal(keyNameForEvent(0, null), null);
});

test('normalised keys resolve to keypad actions', () => {
    assert.deepEqual(keyboardAction(keyNameForEvent(0x37, '')), {
        type: 'digit',
        value: '7',
    });
    assert.deepEqual(keyboardAction(keyNameForEvent(0xff0d, null)), {
        type: 'enter',
    });
    assert.deepEqual(keyboardAction(keyNameForEvent(0x2b, '+')), {
        type: 'binary',
        value: 'add',
    });
    assert.deepEqual(keyboardAction(keyNameForEvent(0xffab, null)), {
        type: 'binary',
        value: 'add',
    });
});
