// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    Calculator,
    SCIENCE_CONSTANTS,
} from '../lib/calculator.js';

function type(calculator, text) {
    for (const char of text) {
        if (char === '.') {
            calculator.inputDecimal();
        } else {
            calculator.inputDigit(char);
        }
    }
}

function enter(calculator, text) {
    type(calculator, text);
    calculator.enter();
}

test('inverse and hyperbolic flags transform the next trig operation once', () => {
    const calculator = new Calculator();
    calculator.angleMode = 'DEG';
    calculator.toggleInverse();
    enter(calculator, '0.5');

    calculator.trig('sin');

    assert.equal(calculator.displayText, '30.0000');
    assert.equal(calculator.inverse, false);

    calculator.toggleHyperbolic();
    enter(calculator, '0');
    calculator.trig('sin');
    assert.equal(calculator.displayText, '0.0000');
    assert.equal(calculator.hyperbolic, false);
});

test('inverse and hyperbolic can be combined', () => {
    const calculator = new Calculator();
    calculator.toggleInverse();
    calculator.toggleHyperbolic();
    enter(calculator, '2');

    calculator.trig('cos');

    assert.equal(calculator.displayText, '1.3170');
});

test('EEX enters an exponent and the sign key edits it', () => {
    const calculator = new Calculator();

    type(calculator, '2');
    calculator.exponent();
    type(calculator, '3');
    assert.equal(calculator.displayText, '2e3');

    calculator.toggleSign();
    assert.equal(calculator.displayText, '2e−3');

    calculator.enter();
    assert.deepEqual(calculator.stack, [0.002]);
});

test('constants push their exact SI values', () => {
    const calculator = new Calculator();

    calculator.constant('c');
    calculator.constant('h');

    assert.deepEqual(calculator.stack, [
        SCIENCE_CONSTANTS.c,
        SCIENCE_CONSTANTS.h,
    ]);
});

test('swap and roll keys are safe on a shallow stack', () => {
    const calculator = new Calculator();
    enter(calculator, '1');

    calculator.swap();
    assert.equal(calculator.error, 'Need two numbers');

    calculator.clear();
    enter(calculator, '1');
    enter(calculator, '2');
    calculator.swap();
    assert.deepEqual(calculator.stack, [2, 1]);
});

test('last-x pushes the saved operand', () => {
    const calculator = new Calculator();
    enter(calculator, '9');
    enter(calculator, '4');
    calculator.binary('divide');

    calculator.lastXRegister();

    assert.deepEqual(calculator.stack, [2.25, 4]);
});

test('roll up and down rotate the whole stack', () => {
    const calculator = new Calculator();
    enter(calculator, '1');
    enter(calculator, '2');
    enter(calculator, '3');
    enter(calculator, '4');

    calculator.rollUp();
    assert.deepEqual(calculator.stack, [2, 3, 4, 1]);

    calculator.rollDown();
    assert.deepEqual(calculator.stack, [1, 2, 3, 4]);
});

test('percent change is a binary operator wired through the controller', () => {
    const calculator = new Calculator();
    enter(calculator, '200');
    enter(calculator, '250');
    calculator.binary('percentChange');

    assert.equal(calculator.displayText, '25.0000');
});

test('tangent in degrees at a right angle raises a visible error', () => {
    const calculator = new Calculator();
    calculator.angleMode = 'DEG';
    enter(calculator, '90');
    calculator.trig('tan');

    assert.equal(calculator.displayText, 'Error');
    assert.equal(calculator.error, 'Undefined tangent');
});
