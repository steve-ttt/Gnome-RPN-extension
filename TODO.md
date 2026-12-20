# RPN Scientific — build log

Goal: ship a scientific RPN calculator in the GNOME Shell 51 top panel with the
warm-grey, LCD-green and beveled-key look of a classic bench calculator.

Every cycle below was developed test-first and closed with `npm run lint`
(zero warnings) before the next cycle began.

## TDD cycles

- [x] Scaffold metadata, npm scripts, ESLint and test harness
- [x] Stack engine and display formatting — 7 tests
- [x] Entry/controller state, chaining and error recovery — 17 tests
- [x] Scientific functions, stack rotation, modes and constants — 35 tests
- [x] Keypad descriptors and keyboard map — 42 tests
- [x] GNOME Shell panel indicator, popup view and stylesheet — 48 tests
- [x] Keyboard entry through the focused popup actor — 55 tests
- [x] Remove decorative window-control dots — 56 tests

## Definition of done

- [x] Panel always shows the current X register or an error state
- [x] Popup has the reference's pale LCD, mode strip and five-row key grid
- [x] `Enter` spans two rows and `0` is double width
- [x] Mouse and keyboard entry both use the same action dispatcher
- [x] Trig/angle mode, logs, powers, roots, factorial, gamma, erf, constants,
      roll up/down, swap and last-X all work
- [x] No linter warnings and all tests pass
- [x] No decorative window-control dots in the title strip

## Runtime fixes verified in GNOME Shell

- [x] `St.BoxLayout` uses `Clutter.Orientation.VERTICAL`
- [x] One shadow per `box-shadow` declaration for St's CSS parser
- [x] Popup grabs keyboard focus on open
- [x] Key buttons stay out of the focus chain so they cannot consume Return
      or Space
- [x] Clutter keysym fallback covers number row, keypad, Enter, Escape and
      Backspace, with and without unicode
- [x] Injected Clutter key events produced `10.0000` for
      `7 Enter 3 +`
- [x] Final visual check passed in a clean GNOME Shell 51 session
