// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import St from 'gi://St';

import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import { Calculator } from './calculator.js';
import { CalculatorView } from './calculatorView.js';
import { keyNameForEvent } from './keyboard.js';
import { keyboardAction } from './keypad.js';

const MODIFIER_MASK = Clutter.ModifierType.CONTROL_MASK |
    Clutter.ModifierType.ALT_MASK |
    Clutter.ModifierType.SUPER_MASK;

export const RpnIndicator = GObject.registerClass(
    class RpnIndicator extends PanelMenu.Button {
        constructor() {
            super(0.5, 'RPN Scientific', false);

            this._calculator = new Calculator();

            const panelBox = new St.BoxLayout({
                style_class: 'rpn-panel-box',
                y_align: Clutter.ActorAlign.CENTER,
            });
            const panelTitle = new St.Label({
                text: 'RPN',
                style_class: 'rpn-panel-title',
                y_align: Clutter.ActorAlign.CENTER,
            });
            this._panelValue = new St.Label({
                text: '0.0000',
                style_class: 'rpn-panel-value',
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.CENTER,
            });

            panelBox.add_child(panelTitle);
            panelBox.add_child(this._panelValue);
            this.add_child(panelBox);

            this.menu.actor.add_style_class_name('rpn-popup');
            this.menu.box.add_style_class_name('rpn-menu-content');
            this.menu.actor.can_focus = true;
            this.menu.actor.connect('key-press-event',
                (_actor, event) => this._onKeyPress(event));

            this._view = new CalculatorView(this._calculator, () => this._syncPanel());

            const menuItem = new PopupMenu.PopupBaseMenuItem({
                reactive: false,
                can_focus: false,
                hover: false,
                style_class: 'rpn-menu-item',
            });
            menuItem.add_child(this._view.actor);
            this.menu.addMenuItem(menuItem);

            this.menu.connect('open-state-changed',
                (_menu, isOpen) => this._onOpenStateChanged(isOpen));

            this._syncPanel();
        }

        _syncPanel() {
            const display = this._calculator.displayText;

            this._panelValue.text = display;
            if (this._calculator.error) {
                this._panelValue.add_style_class_name('rpn-panel-value-error');
            } else {
                this._panelValue.remove_style_class_name('rpn-panel-value-error');
            }

            this.accessible_name = `RPN Scientific, ${display}`;
        }

        _onOpenStateChanged(isOpen) {
            if (isOpen) {
                this._view.refresh();
                this.menu.actor.grab_key_focus();
            }
        }

        _onKeyPress(event) {
            if (event.get_state() & MODIFIER_MASK) {
                return Clutter.EVENT_PROPAGATE;
            }

            const key = keyNameForEvent(
                event.get_key_symbol(),
                event.get_key_unicode(),
            );
            const action = key ? keyboardAction(key) : null;

            if (!action) {
                return Clutter.EVENT_PROPAGATE;
            }

            this._view.activate(action);
            return Clutter.EVENT_STOP;
        }
    });
