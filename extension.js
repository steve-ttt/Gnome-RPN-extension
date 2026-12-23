// SPDX-FileCopyrightText: 2026 Stephen
// SPDX-License-Identifier: GPL-3.0-or-later
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import { RpnIndicator } from './lib/indicator.js';

export default class RpnScientificExtension extends Extension {
    enable() {
        this._indicator = new RpnIndicator();
        Main.panel.addToStatusArea('rpn-scientific', this._indicator, 0, 'right');
    }

    disable() {
        this._indicator?.destroy();
        this._indicator = null;
    }
}
