// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
/**
 * Pure stack engine and display formatting for the RPN calculator.
 *
 * Registers are stored bottom-to-top: index 0 is T, the last index is X.
 * Binary operations receive (y, x), matching the order a person reads an
 * RPN expression from left to right.
 */

export class RpnError extends Error {
    constructor(message) {
        super(message);
        this.name = 'RpnError';
    }
}

const DEGREES_PER_RADIAN = 180 / Math.PI;

const LANCZOS_COEFFICIENTS = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
];

function toRadians(value, angleMode) {
    return angleMode === 'DEG' ? value / DEGREES_PER_RADIAN : value;
}

function fromRadians(value, angleMode) {
    return angleMode === 'DEG' ? value * DEGREES_PER_RADIAN : value;
}

function requireRange(condition, message) {
    if (!condition) {
        throw new RpnError(message);
    }
}

function gamma(value) {
    if (value < 0.5) {
        return Math.PI / (Math.sin(Math.PI * value) * gamma(1 - value));
    }

    const z = value - 1;
    let series = LANCZOS_COEFFICIENTS[0];
    for (let i = 1; i < LANCZOS_COEFFICIENTS.length; i++) {
        series += LANCZOS_COEFFICIENTS[i] / (z + i);
    }

    const t = z + LANCZOS_COEFFICIENTS.length - 1.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) *
        Math.exp(-t) * series;
}

function logGamma(value) {
    requireRange(value > 0, 'Gamma needs a positive number');

    const z = value - 1;
    let series = LANCZOS_COEFFICIENTS[0];
    for (let i = 1; i < LANCZOS_COEFFICIENTS.length; i++) {
        series += LANCZOS_COEFFICIENTS[i] / (z + i);
    }

    const t = z + LANCZOS_COEFFICIENTS.length - 1.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) -
        t + Math.log(series);
}

function erf(value) {
    const sign = value < 0 ? -1 : 1;
    const x = Math.abs(value);

    if (x <= 3.5) {
        let term = x;
        let sum = x;
        for (let n = 1; n <= 100; n++) {
            term *= -x * x / n;
            sum += term / (2 * n + 1);
        }
        return sign * (2 / Math.sqrt(Math.PI)) * sum;
    }

    const t = 1 / (1 + 0.3275911 * x);
    const polynomial = 1 - (((((1.061405429 * t - 1.453152027) * t) +
        1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t * Math.exp(-x * x);
    return sign * polynomial;
}

const BINARY_OPERATIONS = {
    add: (y, x) => y + x,
    subtract: (y, x) => y - x,
    multiply: (y, x) => y * x,
    divide: (y, x) => {
        if (x === 0) {
            throw new RpnError('Division by zero');
        }
        return y / x;
    },
    power: (y, x) => Math.pow(y, x),
    logBase: (y, x) => {
        requireRange(y > 0 && y !== 1, 'Base must be positive and not 1');
        requireRange(x > 0, 'Log needs a positive number');
        return Math.log(x) / Math.log(y);
    },
    percentChange: (y, x) => {
        if (y === 0) {
            throw new RpnError('Cannot compare with zero');
        }
        return ((x - y) / y) * 100;
    },
};

const UNARY_OPERATIONS = {
    square: x => x * x,
    exp: x => Math.exp(x),
    tenPower: x => Math.pow(10, x),
    reciprocal: x => {
        if (x === 0) {
            throw new RpnError('Division by zero');
        }
        return 1 / x;
    },
    sqrt: x => {
        requireRange(x >= 0, 'Square root needs a non-negative number');
        return Math.sqrt(x);
    },
    ln: x => {
        requireRange(x > 0, 'Log needs a positive number');
        return Math.log(x);
    },
    log10: x => {
        requireRange(x > 0, 'Log needs a positive number');
        return Math.log10(x);
    },
    abs: x => Math.abs(x),
    negate: x => -x,
    sin: (x, { angleMode }) => Math.sin(toRadians(x, angleMode)),
    cos: (x, { angleMode }) => Math.cos(toRadians(x, angleMode)),
    tan: (x, { angleMode }) => {
        const radians = toRadians(x, angleMode);
        if (Math.abs(Math.cos(radians)) < 1e-12) {
            throw new RpnError('Undefined tangent');
        }
        return Math.tan(radians);
    },
    asin: (x, { angleMode }) => {
        requireRange(Math.abs(x) <= 1, 'Inverse sine needs |x| <= 1');
        return fromRadians(Math.asin(x), angleMode);
    },
    acos: (x, { angleMode }) => {
        requireRange(Math.abs(x) <= 1, 'Inverse cosine needs |x| <= 1');
        return fromRadians(Math.acos(x), angleMode);
    },
    atan: (x, { angleMode }) => fromRadians(Math.atan(x), angleMode),
    sinh: x => Math.sinh(x),
    cosh: x => Math.cosh(x),
    tanh: x => Math.tanh(x),
    asinh: x => Math.asinh(x),
    acosh: x => {
        requireRange(x >= 1, 'Inverse cosh needs x >= 1');
        return Math.acosh(x);
    },
    atanh: x => {
        requireRange(Math.abs(x) < 1, 'Inverse tanh needs |x| < 1');
        return Math.atanh(x);
    },
    lnGamma: x => logGamma(x),
    erf: x => erf(x),
    factorial: x => {
        requireRange(!(x < 0 && Number.isInteger(x)), 'Factorial needs a non-negative integer');
        requireRange(x <= 170, 'Factorial overflow');

        if (Number.isInteger(x)) {
            let result = 1;
            for (let factor = 2; factor <= x; factor++) {
                result *= factor;
            }
            return result;
        }

        return gamma(x + 1);
    },
};

function ensureFinite(value) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new RpnError('Not a finite number');
    }

    return value;
}

export class RpnEngine {
    constructor({ maxDepth = 64 } = {}) {
        this._maxDepth = maxDepth;
        this._stack = [];
    }

    get values() {
        return [...this._stack];
    }

    get depth() {
        return this._stack.length;
    }

    get x() {
        return this._stack.at(-1) ?? 0;
    }

    get y() {
        return this._stack.at(-2) ?? 0;
    }

    clear() {
        this._stack = [];
    }

    push(value) {
        ensureFinite(value);

        if (this._stack.length >= this._maxDepth) {
            throw new RpnError('Stack full');
        }

        this._stack.push(value);
        return this;
    }

    pop() {
        if (this._stack.length === 0) {
            throw new RpnError('Stack empty');
        }

        return this._stack.pop();
    }

    binary(operation) {
        const fn = BINARY_OPERATIONS[operation];
        if (!fn) {
            throw new RpnError(`Unknown operation: ${operation}`);
        }

        if (this._stack.length < 2) {
            throw new RpnError('Need two numbers');
        }

        const x = this._stack.at(-1);
        const y = this._stack.at(-2);
        const result = ensureFinite(fn(y, x));

        this._stack.splice(-2, 2, result);
        return result;
    }

    unary(operation, { angleMode = 'RAD' } = {}) {
        const fn = UNARY_OPERATIONS[operation];
        if (!fn) {
            throw new RpnError(`Unknown operation: ${operation}`);
        }

        if (this._stack.length < 1) {
            throw new RpnError('Need one number');
        }

        const result = ensureFinite(fn(this._stack.at(-1), { angleMode }));
        this._stack[this._stack.length - 1] = result;
        return result;
    }

    swap() {
        if (this._stack.length < 2) {
            throw new RpnError('Need two numbers');
        }

        const x = this._stack.at(-1);
        this._stack[this._stack.length - 1] = this._stack.at(-2);
        this._stack[this._stack.length - 2] = x;
    }

    rollUp() {
        if (this._stack.length < 2) {
            throw new RpnError('Need two numbers');
        }

        this._stack.push(this._stack.shift());
    }

    rollDown() {
        if (this._stack.length < 2) {
            throw new RpnError('Need two numbers');
        }

        this._stack.unshift(this._stack.pop());
    }
}

export function formatNumber(value, { mode = 'AUTO', decimals = 4 } = {}) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return 'Error';
    }

    const places = Math.max(0, Math.min(9, Math.trunc(decimals)));
    const magnitude = Math.abs(value);
    const useScientific = mode === 'SCI' ||
        (mode !== 'FIX' && (magnitude >= 1e10 || (magnitude > 0 && magnitude < 1e-4)));
    const fixedScientific = mode === 'FIX' &&
        (magnitude >= 1e10 || (magnitude > 0 && magnitude < 1e-4));

    if (useScientific || fixedScientific) {
        if (value === 0) {
            return (0).toFixed(places);
        }

        return value.toExponential(places);
    }

    if (Object.is(value, -0)) {
        return (0).toFixed(places);
    }

    return value.toFixed(places);
}
