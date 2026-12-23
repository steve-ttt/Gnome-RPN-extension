// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import { Calculator } from '../lib/calculator.js';

function type(calculator, text) {
    for (const char of text) {
        if (char === '.') {
            calculator.inputDecimal();
        } else {
            calculator.inputDigit(char);
        }
    }
}

test('digits are collected as a fresh entry and committed by enter', () => {
    const calculator = new Calculator();

    type(calculator, '12.5');
    assert.equal(calculator.displayText, '12.5');

    calculator.enter();
    assert.deepEqual(calculator.stack, [12.5]);
    assert.equal(calculator.displayText, '12.5000');

    type(calculator, '2');
    calculator.enter();
    assert.deepEqual(calculator.stack, [12.5, 2]);
});

test('an RPN chain uses the result of the previous operation', () => {
    const calculator = new Calculator();

    type(calculator, '2');
    calculator.enter();
    type(calculator, '3');
    calculator.binary('add');
    type(calculator, '4');
    calculator.binary('multiply');

    assert.equal(calculator.displayText, '20.0000');
    assert.deepEqual(calculator.stack, [20]);
});

test('enter with no pending entry duplicates the x register', () => {
    const calculator = new Calculator();

    type(calculator, '7');
    calculator.enter();
    calculator.enter();

    assert.deepEqual(calculator.stack, [7, 7]);
});

test('decimal input cannot add a second decimal point', () => {
    const calculator = new Calculator();

    type(calculator, '1.2');
    calculator.inputDecimal();
    type(calculator, '3');

    assert.equal(calculator.displayText, '1.23');
});

test('backspace edits the current entry and never removes committed values', () => {
    const calculator = new Calculator();

    type(calculator, '123');
    calculator.backspace();
    calculator.backspace();
    assert.equal(calculator.displayText, '1');

    calculator.backspace();
    assert.equal(calculator.entry, null);
    assert.deepEqual(calculator.stack, []);
});

test('sign toggles the entry, then a committed x register', () => {
    const calculator = new Calculator();

    type(calculator, '5');
    calculator.toggleSign();
    assert.equal(calculator.displayText, '−5');

    calculator.enter();
    assert.deepEqual(calculator.stack, [-5]);

    calculator.toggleSign();
    assert.deepEqual(calculator.stack, [5]);
});

test('clear resets both entry and stack', () => {
    const calculator = new Calculator();

    type(calculator, '9');
    calculator.enter();
    type(calculator, '8');
    calculator.clear();

    assert.equal(calculator.entry, null);
    assert.deepEqual(calculator.stack, []);
    assert.equal(calculator.displayText, '0.0000');
    assert.equal(calculator.error, null);
});

test('errors are visible and the next digit starts a clean calculation', () => {
    const calculator = new Calculator();

    type(calculator, '1');
    calculator.enter();
    type(calculator, '0');
    calculator.binary('divide');

    assert.equal(calculator.displayText, 'Error');
    assert.equal(calculator.error, 'Division by zero');

    type(calculator, '4');
    assert.equal(calculator.displayText, '4');
    assert.equal(calculator.error, null);
    assert.deepEqual(calculator.stack, []);
});

test('a committed x register can be operated on without a pending entry', () => {
    const calculator = new Calculator();

    type(calculator, '4');
    calculator.enter();
    calculator.unary('sqrt');
    assert.equal(calculator.displayText, '2.0000');

    type(calculator, '8');
    calculator.enter();
    type(calculator, '2');
    calculator.binary('add');
    assert.equal(calculator.displayText, '10.0000');
});

test('last x remembers the x operand used by an operation', () => {
    const calculator = new Calculator();

    type(calculator, '8');
    calculator.enter();
    type(calculator, '3');
    calculator.binary('subtract');

    assert.equal(calculator.lastX, 3);
});

test('mode label exposes calculation modes', () => {
    const calculator = new Calculator();

    assert.equal(calculator.modeLabel, 'RAD  FIX 4');

    calculator.toggleAngleMode();
    calculator.toggleInverse();
    calculator.toggleHyperbolic();
    calculator.toggleFormatMode();

    assert.equal(calculator.modeLabel, 'DEG  INV  HYP  SCI 4');
});
