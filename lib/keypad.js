// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Declarative keypad used by the Shell UI. Keeping layout and keyboard
 * bindings here makes them testable without a running compositor.
 */

const fn = (id, label, action, options = {}) => ({
    id,
    label,
    action,
    variant: 'function',
    accessibleName: label,
    ...options,
});

const digit = value => ({
    id: `digit-${value}`,
    label: value,
    action: { type: 'digit', value },
    variant: 'number',
    accessibleName: `Digit ${value}`,
});

const operator = (id, label, action, accessibleName) => ({
    id,
    label,
    action,
    variant: 'operator',
    accessibleName,
});

export const BUTTON_ROWS = [
    [
        fn('square', 'x²', { type: 'unary', value: 'square' }, { accessibleName: 'Square x' }),
        fn('exp', 'eˣ', { type: 'unary', value: 'exp' }, { accessibleName: 'e to the power x' }),
        fn('ten-power', '10ˣ', { type: 'unary', value: 'tenPower' }, { accessibleName: '10 to the power x' }),
        fn('power', 'yˣ', { type: 'binary', value: 'power' }, { accessibleName: 'y to the power x' }),
        fn('reciprocal', '1/x', { type: 'unary', value: 'reciprocal' }, { accessibleName: 'Reciprocal' }),
        fn('backspace', '←', { type: 'backspace' }, { variant: 'control', accessibleName: 'Backspace' }),
        fn('clear', 'clr', { type: 'clear' }, { variant: 'danger', accessibleName: 'Clear all' }),
        fn('negate', '±', { type: 'negate' }, { variant: 'control', accessibleName: 'Change sign' }),
        operator('divide', '÷', { type: 'binary', value: 'divide' }, 'Divide'),
        operator('multiply', '×', { type: 'binary', value: 'multiply' }, 'Multiply'),
    ],
    [
        fn('sqrt', '√x', { type: 'unary', value: 'sqrt' }, { accessibleName: 'Square root' }),
        fn('ln', 'ln x', { type: 'unary', value: 'ln' }, { accessibleName: 'Natural logarithm' }),
        fn('log10', 'log x', { type: 'unary', value: 'log10' }, { accessibleName: 'Base ten logarithm' }),
        fn('log-base', 'logᵧx', { type: 'binary', value: 'logBase' }, { accessibleName: 'Logarithm of x in base y' }),
        fn('abs', '|x|', { type: 'unary', value: 'abs' }, { accessibleName: 'Absolute value' }),
        fn('eex', 'EEX', { type: 'exponent' }, { accessibleName: 'Enter exponent' }),
        digit('7'),
        digit('8'),
        digit('9'),
        operator('subtract', '−', { type: 'binary', value: 'subtract' }, 'Subtract'),
    ],
    [
        fn('sin', 'sin', { type: 'trig', value: 'sin' }, { accessibleName: 'Sine' }),
        fn('cos', 'cos', { type: 'trig', value: 'cos' }, { accessibleName: 'Cosine' }),
        fn('tan', 'tan', { type: 'trig', value: 'tan' }, { accessibleName: 'Tangent' }),
        fn('ln-gamma', 'lnΓ', { type: 'unary', value: 'lnGamma' }, { accessibleName: 'Log gamma' }),
        fn('erf', 'erf', { type: 'unary', value: 'erf' }, { accessibleName: 'Error function' }),
        fn('roll-up', 'R↑', { type: 'roll', value: 'up' }, { accessibleName: 'Roll stack up' }),
        digit('4'),
        digit('5'),
        digit('6'),
        operator('add', '+', { type: 'binary', value: 'add' }, 'Add'),
    ],
    [
        fn('inverse', 'inv', { type: 'toggle', value: 'inverse' }, {
            variant: 'toggle',
            accessibleName: 'Inverse function',
        }),
        fn('hyperbolic', 'hyp', { type: 'toggle', value: 'hyperbolic' }, {
            variant: 'toggle',
            accessibleName: 'Hyperbolic function',
        }),
        fn('pi', 'π', { type: 'constant', value: 'pi' }, { accessibleName: 'Pi' }),
        fn('factorial', 'x!', { type: 'unary', value: 'factorial' }, { accessibleName: 'Factorial' }),
        fn('percent-change', 'Δ%', { type: 'binary', value: 'percentChange' }, {
            accessibleName: 'Percent change',
        }),
        fn('roll-down', 'R↓', { type: 'roll', value: 'down' }, { accessibleName: 'Roll stack down' }),
        digit('1'),
        digit('2'),
        digit('3'),
        {
            id: 'enter',
            label: 'ENTER',
            action: { type: 'enter' },
            variant: 'enter',
            accessibleName: 'Enter',
            rowSpan: 2,
            vertical: true,
        },
    ],
    [
        fn('k-b', 'k_B', { type: 'constant', value: 'k_B' }, {
            variant: 'constant',
            accessibleName: 'Boltzmann constant',
        }),
        fn('planck', 'h', { type: 'constant', value: 'h' }, {
            variant: 'constant',
            accessibleName: 'Planck constant',
        }),
        fn('electron', 'e⁻', { type: 'constant', value: 'electron' }, {
            variant: 'constant',
            accessibleName: 'Elementary charge',
        }),
        fn('light', 'c', { type: 'constant', value: 'c' }, {
            variant: 'constant',
            accessibleName: 'Speed of light',
        }),
        fn('last-x', 'lst.x', { type: 'last-x' }, {
            variant: 'constant',
            accessibleName: 'Last x register',
        }),
        fn('swap', 'x⇄y', { type: 'swap' }, {
            variant: 'control',
            accessibleName: 'Swap x and y',
        }),
        {
            ...digit('0'),
            span: 2,
            accessibleName: 'Digit 0',
        },
        {
            id: 'decimal',
            label: '.',
            action: { type: 'decimal' },
            variant: 'number',
            accessibleName: 'Decimal point',
        },
    ],
];

export const KEYS = BUTTON_ROWS.flat();
export const KEY_BY_ID = Object.freeze(Object.fromEntries(
    KEYS.map(key => [key.id, key]),
));

export const GRID_COLUMNS = 10;
export const GRID_ROWS = 5;

export const KEYBOARD_BINDINGS = Object.freeze({
    0: { type: 'digit', value: '0' },
    1: { type: 'digit', value: '1' },
    2: { type: 'digit', value: '2' },
    3: { type: 'digit', value: '3' },
    4: { type: 'digit', value: '4' },
    5: { type: 'digit', value: '5' },
    6: { type: 'digit', value: '6' },
    7: { type: 'digit', value: '7' },
    8: { type: 'digit', value: '8' },
    9: { type: 'digit', value: '9' },
    '.': { type: 'decimal' },
    ',': { type: 'decimal' },
    '+': { type: 'binary', value: 'add' },
    '-': { type: 'binary', value: 'subtract' },
    '*': { type: 'binary', value: 'multiply' },
    'x': { type: 'binary', value: 'multiply' },
    '/': { type: 'binary', value: 'divide' },
    '^': { type: 'binary', value: 'power' },
    '%': { type: 'binary', value: 'percentChange' },
    '=': { type: 'enter' },
    'Enter': { type: 'enter' },
    'Return': { type: 'enter' },
    'Backspace': { type: 'backspace' },
    'Escape': { type: 'clear' },
    'Delete': { type: 'clear' },
    'p': { type: 'constant', value: 'pi' },
    'r': { type: 'roll', value: 'down' },
    'R': { type: 'roll', value: 'up' },
    's': { type: 'swap' },
    'i': { type: 'toggle', value: 'inverse' },
    'h': { type: 'toggle', value: 'hyperbolic' },
});

export function keyboardAction(key) {
    return KEYBOARD_BINDINGS[key] ?? null;
}

export function rowWidth(row) {
    return row.reduce((width, key) => width + (key.span ?? 1), 0);
}

export function dispatchAction(calculator, action) {
    switch (action.type) {
        case 'digit':
            calculator.inputDigit(action.value);
            break;
        case 'decimal':
            calculator.inputDecimal();
            break;
        case 'exponent':
            calculator.exponent();
            break;
        case 'negate':
            calculator.toggleSign();
            break;
        case 'backspace':
            calculator.backspace();
            break;
        case 'clear':
            calculator.clear();
            break;
        case 'enter':
            calculator.enter();
            break;
        case 'binary':
            calculator.binary(action.value);
            break;
        case 'unary':
            calculator.unary(action.value);
            break;
        case 'trig':
            calculator.trig(action.value);
            break;
        case 'constant':
            calculator.constant(action.value);
            break;
        case 'swap':
            calculator.swap();
            break;
        case 'roll':
            if (action.value === 'up') {
                calculator.rollUp();
            } else {
                calculator.rollDown();
            }
            break;
        case 'last-x':
            calculator.lastXRegister();
            break;
        case 'toggle':
            if (action.value === 'inverse') {
                calculator.toggleInverse();
            } else if (action.value === 'hyperbolic') {
                calculator.toggleHyperbolic();
            } else {
                throw new Error(`Unknown toggle: ${action.value}`);
            }
            break;
        default:
            throw new Error(`Unknown action: ${action.type}`);
    }
}
