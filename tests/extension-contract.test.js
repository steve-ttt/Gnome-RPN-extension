// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const metadata = JSON.parse(fs.readFileSync(new URL('../metadata.json', import.meta.url)));
const extensionSource = fs.readFileSync(new URL('../extension.js', import.meta.url), 'utf8');
const viewSource = fs.readFileSync(new URL('../lib/calculatorView.js', import.meta.url), 'utf8');
const indicatorSource = fs.readFileSync(new URL('../lib/indicator.js', import.meta.url), 'utf8');
const stylesheet = fs.readFileSync(new URL('../stylesheet.css', import.meta.url), 'utf8');

test('extension metadata targets the running Shell and has a stable uuid', () => {
    assert.equal(metadata.uuid, 'rpn-scientific@stephen.dev');
    assert.ok(metadata['shell-version'].includes('51'));
    assert.match(metadata.name, /RPN Scientific/);
});

test('extension adds and destroys the panel indicator', () => {
    assert.match(extensionSource, /addToStatusArea\('rpn-scientific'/);
    assert.match(extensionSource, /this\._indicator\?\.destroy\(\)/);
});

test('the Shell view uses Clutter orientation, not the removed vertical property', () => {
    assert.doesNotMatch(viewSource, /\bvertical:\s*true/);
    assert.match(viewSource, /Clutter\.Orientation\.VERTICAL/);
});

test('the titlebar does not include decorative window-control dots', () => {
    assert.doesNotMatch(viewSource, /rpn-window-dot/);
    assert.doesNotMatch(viewSource, /rpn-window-lights/);
    assert.doesNotMatch(stylesheet, /\.rpn-window-dot/);
    assert.doesNotMatch(stylesheet, /\.rpn-title-spacer/);
});

test('keyboard entry focuses the menu and keeps key buttons out of the focus chain', () => {
    assert.match(indicatorSource, /menu\.actor\.grab_key_focus\(\)/);
    assert.match(indicatorSource, /menu\.actor\.connect\('key-press-event'/);
    assert.doesNotMatch(indicatorSource, /captured-event/);
    assert.match(viewSource, /can_focus: false/);
});

test('stylesheet contains the calculator shell, screen, panel and key variants', () => {
    for (const className of [
        'rpn-panel-value',
        'rpn-calculator',
        'rpn-screen',
        'rpn-display',
        'rpn-key',
        'rpn-key-number',
        'rpn-key-operator',
        'rpn-key-enter',
        'rpn-key-active',
    ]) {
        assert.ok(stylesheet.includes(`.${className}`), className);
    }
});

test('shadows stay within the single-shadow St CSS parser limit', () => {
    const shadows = [...stylesheet.matchAll(/box-shadow:\s*([^;]+);/g)]
        .map(match => match[1]);

    assert.ok(shadows.length > 0);
    for (const shadow of shadows) {
        const flattened = shadow.replace(/\([^)]*\)/g, '');
        assert.ok(!flattened.includes(','), `multi-shadow: ${shadow}`);
    }
});
