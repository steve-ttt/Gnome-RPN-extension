// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {
    BUTTON_ROWS,
    dispatchAction,
} from './keypad.js';

export class CalculatorView {
    constructor(calculator, onChange = () => {}) {
        this.calculator = calculator;
        this._onChange = onChange;
        this._toggleButtons = new Map();

        this.actor = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'rpn-calculator',
        });

        this.actor.add_child(this._buildTitlebar());
        this.actor.add_child(this._buildScreen());
        this.actor.add_child(this._buildKeypad());

        this.refresh();
    }

    activate(action) {
        dispatchAction(this.calculator, action);
        this.refresh();
    }

    refresh() {
        const calculator = this.calculator;

        this._display.text = calculator.displayText;
        this._angleLabel.text = calculator.angleMode;
        this._formatLabel.text = calculator.formatMode === 'FIX'
            ? `FIX ${calculator.decimals}`
            : `SCI ${calculator.decimals}`;

        this._status.remove_style_class_name('rpn-mode-status-error');
        if (calculator.error) {
            this._status.text = calculator.error.toUpperCase();
            this._status.add_style_class_name('rpn-mode-status-error');
        } else if (calculator.inverse || calculator.hyperbolic) {
            this._status.text = [
                calculator.inverse ? 'INV' : null,
                calculator.hyperbolic ? 'HYP' : null,
            ].filter(Boolean).join(' ');
        } else {
            this._status.text = `STK ${calculator.stack.length}`;
        }

        for (const [name, button] of this._toggleButtons) {
            const active = name === 'inverse'
                ? calculator.inverse
                : calculator.hyperbolic;

            if (active) {
                button.add_style_class_name('rpn-key-active');
            } else {
                button.remove_style_class_name('rpn-key-active');
            }
        }

        this._onChange();
    }

    _buildTitlebar() {
        const titlebar = new St.BoxLayout({
            style_class: 'rpn-titlebar',
            y_align: Clutter.ActorAlign.CENTER,
        });

        titlebar.add_child(new St.Label({
            text: 'RPN Scientific',
            style_class: 'rpn-title',
            x_expand: true,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
        }));

        return titlebar;
    }

    _buildScreen() {
        const frame = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style_class: 'rpn-screen-frame',
        });

        this._display = new St.Label({
            text: '0.0000',
            style_class: 'rpn-display',
            x_expand: true,
            x_align: Clutter.ActorAlign.START,
            y_align: Clutter.ActorAlign.CENTER,
        });

        const screen = new St.Bin({
            style_class: 'rpn-screen',
            child: this._display,
            x_expand: true,
        });

        const modeStrip = new St.BoxLayout({
            style_class: 'rpn-mode-strip',
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._angleLabel = new St.Label({ text: 'RAD' });
        this._angleButton = new St.Button({
            style_class: 'rpn-mode-button',
            child: this._angleLabel,
            accessible_name: 'Angle mode',
            can_focus: false,
        });
        this._angleButton.connect('clicked', () => {
            this.calculator.toggleAngleMode();
            this.refresh();
        });

        this._formatLabel = new St.Label({ text: 'FIX 4' });
        this._formatButton = new St.Button({
            style_class: 'rpn-mode-button',
            child: this._formatLabel,
            accessible_name: 'Display format',
            can_focus: false,
        });
        this._formatButton.connect('clicked', () => {
            this.calculator.toggleFormatMode();
            this.refresh();
        });

        this._status = new St.Label({
            text: 'STK 0',
            style_class: 'rpn-mode-status',
            x_expand: true,
            x_align: Clutter.ActorAlign.END,
        });

        modeStrip.add_child(this._angleButton);
        modeStrip.add_child(this._formatButton);
        modeStrip.add_child(this._status);

        frame.add_child(screen);
        frame.add_child(modeStrip);
        return frame;
    }

    _buildKeypad() {
        const grid = new Clutter.GridLayout({
            column_homogeneous: true,
            row_homogeneous: true,
            column_spacing: 4,
            row_spacing: 4,
        });

        const keypad = new St.Widget({
            layout_manager: grid,
            style_class: 'rpn-keypad',
            x_expand: true,
        });

        BUTTON_ROWS.forEach((row, rowIndex) => {
            let column = 0;

            for (const key of row) {
                const button = this._buildKey(key);
                grid.attach(
                    button,
                    column,
                    rowIndex,
                    key.span ?? 1,
                    key.rowSpan ?? 1,
                );
                column += key.span ?? 1;
            }
        });

        return keypad;
    }

    _buildKey(key) {
        const vertical = Boolean(key.vertical);
        const label = new St.Label({
            text: vertical ? key.label.split('').join('\n') : key.label,
            style_class: vertical ? 'rpn-key-label-vertical' : null,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
            x_expand: true,
            y_expand: true,
        });

        const button = new St.Button({
            style_class: `rpn-key rpn-key-${key.variant}`,
            child: label,
            can_focus: false,
            reactive: true,
            track_hover: true,
            accessible_name: key.accessibleName,
            x_expand: true,
            y_expand: true,
        });

        button.connect('clicked', () => this.activate(key.action));

        if (key.action.type === 'toggle') {
            this._toggleButtons.set(key.action.value, button);
        }

        return button;
    }
}
