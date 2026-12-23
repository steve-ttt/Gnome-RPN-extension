// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import {
    formatNumber,
    RpnEngine,
    RpnError,
} from './rpn-engine.js';

const MAX_ENTRY_LENGTH = 16;

export const SCIENCE_CONSTANTS = Object.freeze({
    k_B: 1.380649e-23,
    h: 6.62607015e-34,
    electron: 1.602176634e-19,
    c: 299792458,
    pi: Math.PI,
});

const TRIG_OPERATIONS = {
    sin: {
        regular: 'sin',
        inverse: 'asin',
        hyperbolic: 'sinh',
        inverseHyperbolic: 'asinh',
    },
    cos: {
        regular: 'cos',
        inverse: 'acos',
        hyperbolic: 'cosh',
        inverseHyperbolic: 'acosh',
    },
    tan: {
        regular: 'tan',
        inverse: 'atan',
        hyperbolic: 'tanh',
        inverseHyperbolic: 'atanh',
    },
};

function parseEntry(entry) {
    const normalised = entry.replace(/[eE][+-]?$/, '');
    const value = Number(normalised);

    if (!Number.isFinite(value)) {
        throw new RpnError('Invalid entry');
    }

    return value;
}

function prettifyEntry(entry) {
    return entry.replace(/-/g, '−');
}

export class Calculator {
    constructor({
        engine = new RpnEngine(),
        decimals = 4,
        formatMode = 'FIX',
        angleMode = 'RAD',
    } = {}) {
        this.engine = engine;
        this.decimals = decimals;
        this.formatMode = formatMode;
        this.angleMode = angleMode;
        this.lastX = 0;
        this.inverse = false;
        this.hyperbolic = false;
        this._entry = null;
        this._error = null;
    }

    get stack() {
        return this.engine.values;
    }

    get entry() {
        return this._entry;
    }

    get error() {
        return this._error;
    }

    get displayText() {
        if (this._error) {
            return 'Error';
        }

        if (this._entry !== null) {
            return prettifyEntry(this._entry);
        }

        if (this.engine.depth === 0) {
            return formatNumber(0, { mode: this.formatMode, decimals: this.decimals });
        }

        return formatNumber(this.engine.x, {
            mode: this.formatMode,
            decimals: this.decimals,
        });
    }

    get modeLabel() {
        const modes = [this.angleMode];

        if (this.inverse) {
            modes.push('INV');
        }
        if (this.hyperbolic) {
            modes.push('HYP');
        }

        modes.push(`${this.formatMode} ${this.decimals}`);
        return modes.join('  ');
    }

    inputDigit(digit) {
        if (!/^[0-9]$/.test(digit)) {
            throw new RpnError('Not a digit');
        }

        this._recoverFromError();

        if (this._entry === null) {
            this._entry = digit;
            return;
        }

        if (this._entry === '0') {
            this._entry = digit;
        } else if (this._entry === '-0') {
            this._entry = `-${digit}`;
        } else if (this._entry.length < MAX_ENTRY_LENGTH) {
            this._entry += digit;
        }
    }

    inputDecimal() {
        this._recoverFromError();

        if (this._entry === null) {
            this._entry = '0.';
        } else if (!this._entry.includes('.') && !this._entry.includes('e')) {
            this._entry += '.';
        }
    }

    exponent() {
        this._recoverFromError();

        if (this._entry === null) {
            this._entry = '1e';
        } else if (!this._entry.includes('e') && this._entry.length < MAX_ENTRY_LENGTH) {
            this._entry += 'e';
        }
    }

    toggleSign() {
        this._recoverFromError();

        if (this._entry !== null) {
            if (this._entry.includes('e')) {
                const [mantissa, exponent] = this._entry.split('e');
                let nextExponent;

                if (exponent.startsWith('-')) {
                    nextExponent = exponent.slice(1);
                } else if (exponent.startsWith('+')) {
                    nextExponent = `-${exponent.slice(1)}`;
                } else {
                    nextExponent = `-${exponent}`;
                }

                this._entry = `${mantissa}e${nextExponent}`;
            } else if (this._entry.startsWith('-')) {
                this._entry = this._entry.slice(1);
            } else {
                this._entry = `-${this._entry}`;
            }

            return;
        }

        if (this.engine.depth > 0) {
            this._guard(() => this.engine.unary('negate'));
        }
    }

    backspace() {
        this._recoverFromError();

        if (this._entry === null) {
            return;
        }

        this._entry = this._entry.slice(0, -1);
        if (this._entry === '' || this._entry === '-') {
            this._entry = null;
        }
    }

    clear() {
        this.engine.clear();
        this._entry = null;
        this._error = null;
        this.lastX = 0;
        this.inverse = false;
        this.hyperbolic = false;
    }

    enter() {
        this._recoverFromError();

        if (this._entry !== null) {
            this._guard(() => this._commitEntry());
            return;
        }

        if (this.engine.depth > 0) {
            this._guard(() => this.engine.push(this.engine.x));
        }
    }

    binary(operation) {
        this._recoverFromError();

        this._guard(() => {
            this._commitEntry();
            this.lastX = this.engine.x;
            this.engine.binary(operation);
        });
    }

    unary(operation) {
        this._recoverFromError();

        this._guard(() => {
            this._commitEntry();
            this.lastX = this.engine.x;
            this.engine.unary(operation, { angleMode: this.angleMode });
        });
    }

    trig(operation) {
        const names = TRIG_OPERATIONS[operation];
        if (!names) {
            throw new RpnError(`Unknown trig operation: ${operation}`);
        }

        const inverse = this.inverse;
        const hyperbolic = this.hyperbolic;
        this.inverse = false;
        this.hyperbolic = false;
        this._recoverFromError();

        let selected = names.regular;
        if (inverse && hyperbolic) {
            selected = names.inverseHyperbolic;
        } else if (inverse) {
            selected = names.inverse;
        } else if (hyperbolic) {
            selected = names.hyperbolic;
        }

        this._guard(() => {
            this._commitEntry();
            this.lastX = this.engine.x;
            this.engine.unary(selected, { angleMode: this.angleMode });
        });
    }

    constant(name) {
        const value = SCIENCE_CONSTANTS[name];
        if (value === undefined) {
            throw new RpnError(`Unknown constant: ${name}`);
        }

        this._recoverFromError();
        this._guard(() => {
            this._commitEntry();
            this.engine.push(value);
        });
    }

    swap() {
        this._recoverFromError();
        this._guard(() => {
            this._commitEntry();
            this.engine.swap();
        });
    }

    rollUp() {
        this._recoverFromError();
        this._guard(() => {
            this._commitEntry();
            this.engine.rollUp();
        });
    }

    rollDown() {
        this._recoverFromError();
        this._guard(() => {
            this._commitEntry();
            this.engine.rollDown();
        });
    }

    lastXRegister() {
        this._recoverFromError();
        this._guard(() => {
            this._commitEntry();
            this.engine.push(this.lastX);
        });
    }

    toggleAngleMode() {
        this.angleMode = this.angleMode === 'RAD' ? 'DEG' : 'RAD';
    }

    toggleInverse() {
        this.inverse = !this.inverse;
    }

    toggleHyperbolic() {
        this.hyperbolic = !this.hyperbolic;
    }

    toggleFormatMode() {
        this.formatMode = this.formatMode === 'FIX' ? 'SCI' : 'FIX';
    }

    _commitEntry() {
        if (this._entry === null) {
            return false;
        }

        const value = parseEntry(this._entry);
        this.engine.push(value);
        this._entry = null;
        return true;
    }

    _guard(action) {
        try {
            action();
        } catch (error) {
            if (!(error instanceof RpnError)) {
                throw error;
            }

            this._entry = null;
            this._error = error.message;
        }
    }

    _recoverFromError() {
        if (!this._error) {
            return;
        }

        this.engine.clear();
        this._entry = null;
        this._error = null;
        this.lastX = 0;
    }
}
