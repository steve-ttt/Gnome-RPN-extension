# RPN Scientific

A scientific reverse-Polish-notation calculator for the GNOME Shell top panel.
The interface borrows the warm grey case, pale LCD and beveled keys of a classic
bench calculator.

![RPN Scientific open from the top panel](docs/screenshot.png)

## Features

- Four-register RPN workflow with a live X-register chip in the panel
- Full scientific keypad: trig, inverse/hyperbolic, logs, powers, roots,
  factorial, gamma, erf and physical constants
- Stack swap, roll up/down, last-X and percent change
- `RAD`/`DEG` angle mode and `FIX`/`SCI` display mode
- Mouse and keyboard entry, including the numeric keypad
- Visible error state with clean recovery on the next entry

## Install

Requires GNOME Shell 51. Developed and tested against 51.2 on Wayland.

```bash
./scripts/install.sh
```

The script installs to:

```text
~/.local/share/gnome-shell/extensions/rpn-scientific@stephen.dev
```

GNOME scans extension directories at login, so log out and back in once if the
panel chip does not appear immediately.

Useful commands:

```bash
gnome-extensions info rpn-scientific@stephen.dev
gnome-extensions disable rpn-scientific@stephen.dev
gnome-extensions uninstall rpn-scientific@stephen.dev
```

If the extension fails to appear, inspect the Shell journal:

```bash
journalctl -b -f _COMM=gnome-shell -o cat | grep -i rpn
```

## Controls

Click the **RPN** chip in the top-right panel to open the calculator.

### Modes and registers

- `RAD` / `DEG` toggles angle mode.
- `FIX 4` / `SCI 4` toggles display notation.
- `inv` and `hyp` modify the next trig operation only.
- `R↑` / `R↓` roll the stack; `x⇄y` swaps X and Y.
- `lst.x` recalls the X operand from the latest operation.
- `Δ%` computes `(X − Y) / Y × 100`.
- `k_B`, `h`, `e⁻` and `c` push exact SI constants; `π` pushes pi.
- `EEX` starts an exponent. For example, `2 EEX 3` is `2 × 10³`; after
  `EEX`, `±` switches the exponent sign.

### Keyboard

Keyboard input is active while the popup is open. Both the number row and the
numeric keypad work.

| Keys | Action |
| --- | --- |
| `0`–`9`, `.` | Number entry |
| `+`, `-`, `*`, `/` | Arithmetic |
| `^` | Power |
| `%` | Percent change |
| `Enter`, `Return` or `=` | Push / duplicate X |
| `Backspace` | Delete a digit |
| `Esc` or `Delete` | Clear all |
| `p` | Pi |
| `r` / `R` | Roll down / up |
| `s` | Swap X and Y |
| `i` / `h` | Inverse / hyperbolic |

## Development

The calculator engine, controller, keypad map and keyboard normaliser are plain
ES modules and run under Node's built-in test runner. The Shell layer is a thin
St/Clutter view.

```bash
npm install
npm test          # 56 unit/integration tests
npm run lint      # ESLint, zero warnings
npm run check     # lint + tests
```

The TDD checkpoints and runtime verification are recorded in `TODO.md`.

## Project layout

```text
extension.js              Shell entry point and extension lifecycle
lib/rpn-engine.js         RPN stack, maths and number formatting
lib/calculator.js         Entry state, modes, operations and errors
lib/keypad.js             Key grid, keyboard map and action dispatcher
lib/keyboard.js           Clutter keysym to keypad-key normalisation
lib/calculatorView.js     St/Clutter calculator view
lib/indicator.js          Panel menu button, popup and keyboard focus
stylesheet.css            Case, LCD, keypad and panel styles
tests/                    Node test suites
docs/                     Reference image and screenshot
scripts/install.sh        Local extension installer
```

## License

GPL-3.0-or-later.
