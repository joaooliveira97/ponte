# Design

Based on Apple's Human Interface Guidelines, adapted to the web. The calendar is the content; everything else steps back.

## Rules
- **Type:** the system font (`system-ui`), which is San Francisco on Apple devices. San Francisco and SF Symbols are not bundled: their license doesn't allow use on the web. Icons are our own SVGs.
- **No third parties:** no external requests, cookies or analytics.
- **Color carries meaning:** blue for actions, red for holidays and warnings, yellow only for days when everyone is off, one color per person. Never color alone: text, a pattern or a label says the same.
- **Surfaces:** gray background, white cards without shadows. Only what has content scrolling under it floats and is translucent (top bar and bottom bar).
- **Grouped lists:** name on the left, value on the right, a thin line between rows.
- **Touch targets:** 44 px tall. Days are about 38 px wide on a phone. Fields use 16 px or more, so iPhones don't zoom the page.
- **Suggestions on phones:** they open from the floating bar and from a button above the calendar, because the bar alone was hard to find.

## Tokens
They live in `css/style.css`, in `:root`, with light and dark values through `light-dark()`.

| Group | Tokens |
| --- | --- |
| Surfaces | `--bg` `--card` `--fill` `--raise` `--glass` |
| Text and lines | `--ink` `--soft` `--line` |
| Meaning | `--tint` `--red` `--good` `--sun` |
| People | `--p0` to `--p3` |
| Corners | `--r-s` 8, `--r-m` 12, `--r-l` 18 |
| Motion | `--ease-out`, `--ease-drawer` |

## Motion
Follows Emil Kowalski's criteria: only occasional things with a purpose are animated.

| Element | Decision |
| --- | --- |
| Marking days, switching person or tool | No animation: repeated dozens of times |
| Pressing a button | `scale(.97)`, 140 ms |
| Menu | Grows from its button, 160 ms |
| Dialog | `scale(.96)` and opacity, 200 ms |
| New suggestions | Rise 8 px, 220 ms, only when calculated |
| Sheet on phones | Rises in 380 ms, drops in 260 ms, follows the finger and closes with a flick |

With "reduce motion" on, only opacity changes remain. "Reduce transparency" and "increase contrast" are respected too.
