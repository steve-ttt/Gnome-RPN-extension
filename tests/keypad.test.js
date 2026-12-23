// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    BUTTON_ROWS,
    dispatchAction,
    GRID_COLUMNS,
    GRID_ROWS,
    KEYS,
    keyboardAction,
    rowWidth,
} from '../lib/keypad.js';
import { Calculator } from '../lib/calculator.js';

test('the keypad is a five by ten grid', () => {
    assert.equal(BUTTON_ROWS.length, GRID_ROWS);

    for (const row of BUTTON_ROWS.slice(0, 4)) {
        assert.equal(rowWidth(row), GRID_COLUMNS);
    }

    // The last row stops before the Enter key, which spans down from row 4.
    assert.equal(rowWidth(BUTTON_ROWS[4]), GRID_COLUMNS - 1);
});

test('enter spans two rows and zero is double width', () => {
    const enter = KEYS.find(key => key.id === 'enter');
    const zero = KEYS.find(key => key.id === 'digit-0');

    assert.equal(enter.rowSpan, 2);
    assert.equal(enter.vertical, true);
    assert.equal(zero.span, 2);
});

test('all key ids are unique and every key has accessible text', () => {
    const ids = new Set(KEYS.map(key => key.id));

    assert.equal(ids.size, KEYS.length);
    for (const key of KEYS) {
        assert.ok(key.accessibleName.length > 0, key.id);
        assert.ok(key.action.type.length > 0, key.id);
    }
});

test('the reference key labels are present', () => {
    assert.deepEqual(
        BUTTON_ROWS[0].map(key => key.label),
        ['x²', 'eˣ', '10ˣ', 'yˣ', '1/x', '←', 'clr', '±', '÷', '×'],
    );
    assert.deepEqual(
        BUTTON_ROWS[3].map(key => key.label),
        ['inv', 'hyp', 'π', 'x!', 'Δ%', 'R↓', '1', '2', '3', 'ENTER'],
    );
    assert.deepEqual(
        BUTTON_ROWS[4].map(key => key.label),
        ['k_B', 'h', 'e⁻', 'c', 'lst.x', 'x⇄y', '0', '.'],
    );
});

test('keyboard bindings cover arithmetic, enter, delete and stack controls', () => {
    assert.deepEqual(keyboardAction('7'), { type: 'digit', value: '7' });
    assert.deepEqual(keyboardAction('.'), { type: 'decimal' });
    assert.deepEqual(keyboardAction('*'), { type: 'binary', value: 'multiply' });
    assert.deepEqual(keyboardAction('Return'), { type: 'enter' });
    assert.deepEqual(keyboardAction('Backspace'), { type: 'backspace' });
    assert.deepEqual(keyboardAction('Escape'), { type: 'clear' });
    assert.deepEqual(keyboardAction('R'), { type: 'roll', value: 'up' });
    assert.equal(keyboardAction('z'), null);
});

test('dispatchAction drives a full calculation through descriptors', () => {
    const calculator = new Calculator();

    for (const action of [
        { type: 'digit', value: '9' },
        { type: 'enter' },
        { type: 'digit', value: '4' },
        { type: 'binary', value: 'divide' },
    ]) {
        dispatchAction(calculator, action);
    }

    assert.equal(calculator.displayText, '2.2500');

    dispatchAction(calculator, { type: 'constant', value: 'pi' });
    assert.equal(calculator.stack.length, 2);
    assert.equal(calculator.stack[1], Math.PI);
});

test('dispatchAction can toggle inverse and compute a trig result', () => {
    const calculator = new Calculator();
    calculator.angleMode = 'DEG';

    dispatchAction(calculator, { type: 'digit', value: '0' });
    dispatchAction(calculator, { type: 'decimal' });
    dispatchAction(calculator, { type: 'digit', value: '5' });
    dispatchAction(calculator, { type: 'toggle', value: 'inverse' });
    dispatchAction(calculator, { type: 'trig', value: 'sin' });

    assert.equal(calculator.displayText, '30.0000');
});
