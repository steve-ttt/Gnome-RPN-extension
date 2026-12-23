// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    RpnEngine,
    RpnError,
} from '../lib/rpn-engine.js';

function engineWith(...values) {
    const engine = new RpnEngine();
    for (const value of values) {
        engine.push(value);
    }
    return engine;
}

function closeTo(actual, expected, epsilon = 1e-9) {
    assert.ok(
        Math.abs(actual - expected) <= epsilon,
        `expected ${actual} to be within ${epsilon} of ${expected}`,
    );
}

test('power and base-log binary operators respect y then x order', () => {
    assert.equal(engineWith(2, 10).binary('power'), 1024);
    closeTo(engineWith(2, 8).binary('logBase'), 3);
});

test('percent change compares x against y', () => {
    assert.equal(engineWith(100, 110).binary('percentChange'), 10);
    assert.throws(() => engineWith(0, 10).binary('percentChange'), RpnError);
});

test('square, roots, reciprocal and logs are available', () => {
    assert.equal(engineWith(9).unary('sqrt'), 3);
    assert.equal(engineWith(3).unary('square'), 9);
    assert.equal(engineWith(4).unary('reciprocal'), 0.25);
    assert.equal(engineWith(1).unary('exp'), Math.E);
    assert.equal(engineWith(3).unary('tenPower'), 1000);
    closeTo(engineWith(Math.E).unary('ln'), 1);
    assert.equal(engineWith(1000).unary('log10'), 3);
    assert.equal(engineWith(-7).unary('abs'), 7);
});

test('invalid domains are calculator errors and leave the stack untouched', () => {
    assert.throws(() => engineWith(-1).unary('sqrt'), RpnError);
    assert.throws(() => engineWith(0).unary('reciprocal'), RpnError);
    assert.throws(() => engineWith(-1).unary('ln'), RpnError);
    assert.throws(() => engineWith(-1).unary('log10'), RpnError);

    const engine = engineWith(-1);
    assert.throws(() => engine.unary('sqrt'), RpnError);
    assert.deepEqual(engine.values, [-1]);
});

test('trigonometry honours degrees and radians', () => {
    closeTo(engineWith(30).unary('sin', { angleMode: 'DEG' }), 0.5);
    closeTo(engineWith(Math.PI / 2).unary('sin', { angleMode: 'RAD' }), 1);
    closeTo(engineWith(0.5).unary('asin', { angleMode: 'DEG' }), 30);
    assert.throws(() => engineWith(2).unary('asin', { angleMode: 'RAD' }), RpnError);
    assert.throws(() => engineWith(90).unary('tan', { angleMode: 'DEG' }), RpnError);
});

test('hyperbolic and inverse-hyperbolic functions work', () => {
    closeTo(engineWith(0).unary('sinh'), 0);
    closeTo(engineWith(1).unary('cosh'), Math.cosh(1));
    closeTo(engineWith(2).unary('asinh'), Math.asinh(2));
    closeTo(engineWith(2).unary('acosh'), Math.acosh(2));
    assert.throws(() => engineWith(0.5).unary('acosh'), RpnError);
    assert.throws(() => engineWith(1).unary('atanh'), RpnError);
});

test('factorial, gamma and erf are numerical', () => {
    assert.equal(engineWith(5).unary('factorial'), 120);
    closeTo(engineWith(0.5).unary('factorial'), Math.sqrt(Math.PI) / 2);
    closeTo(engineWith(5).unary('lnGamma'), Math.log(24));
    closeTo(engineWith(1).unary('erf'), 0.8427007929497149, 1e-7);
    assert.throws(() => engineWith(-1).unary('factorial'), RpnError);
    assert.throws(() => engineWith(0).unary('lnGamma'), RpnError);
});

test('swap and stack rolls rotate registers', () => {
    const swap = engineWith(1, 2);
    swap.swap();
    assert.deepEqual(swap.values, [2, 1]);

    const up = engineWith(1, 2, 3, 4);
    up.rollUp();
    assert.deepEqual(up.values, [2, 3, 4, 1]);

    const down = engineWith(1, 2, 3, 4);
    down.rollDown();
    assert.deepEqual(down.values, [4, 1, 2, 3]);
});

test('log base accepts an arbitrary base above one', () => {
    const engine = engineWith(2, 8);
    closeTo(engine.binary('logBase'), 3);
});
