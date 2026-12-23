// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    RpnEngine,
    RpnError,
    formatNumber,
} from '../lib/rpn-engine.js';

test('binary addition consumes two registers and leaves the result', () => {
    const engine = new RpnEngine();

    engine.push(2);
    engine.push(3);

    assert.equal(engine.binary('add'), 5);
    assert.deepEqual(engine.values, [5]);
});

test('binary subtraction follows RPN operand order', () => {
    const engine = new RpnEngine();

    engine.push(9);
    engine.push(4);

    assert.equal(engine.binary('subtract'), 5);
});

test('division by zero raises a calculator error', () => {
    const engine = new RpnEngine();

    engine.push(1);
    engine.push(0);

    assert.throws(() => engine.binary('divide'), RpnError);
    assert.deepEqual(engine.values, [1, 0]);
});

test('a unary operation needs one register', () => {
    const engine = new RpnEngine();

    assert.throws(() => engine.unary('square'), RpnError);
    engine.push(3.5);
    assert.equal(engine.unary('square'), 12.25);
});

test('fixed display always keeps the configured decimal places', () => {
    assert.equal(formatNumber(2), '2.0000');
    assert.equal(formatNumber(-0), '0.0000');
    assert.equal(formatNumber(1 / 3), '0.3333');
});

test('scientific display is used for very large and very small values', () => {
    assert.equal(formatNumber(123456789012), '1.2346e+11');
    assert.equal(formatNumber(0.000000123), '1.2300e-7');
});

test('scientific mode can be requested explicitly', () => {
    assert.equal(formatNumber(42, { mode: 'SCI' }), '4.2000e+1');
});
