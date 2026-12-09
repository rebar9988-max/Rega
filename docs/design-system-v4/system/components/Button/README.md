# Button
Pill buttons for every action: one red primary per view, quiet secondary and ghost for the rest.

- **Primary** (`lg-btn lg-btn-primary`): soft 3D red: `brand` → `brand-hover` with an 8% light at the top (white label stays ≥ 4.56:1), `shadow-brand` (inner top light, inner lower shade, contact and ambient shadow). One per screen or sheet: the action the screen exists for.
- **Secondary** (`lg-btn-secondary`): soft 3D pearl: `card-top` → `surface`, a `line` → `line-strong` edge, `shadow-soft3d`. Directions, Call, Share.
- **Ghost** (`lg-btn-ghost`): `brand-text` label; "View all", inline actions.
- Size: every button is at least `tap-min` 44px tall; `lg-btn-sm` only narrows the padding and the label to 14px. Label 15px/600; in RTL the Vazirmatn label stays 600.
- Icon first, then label; directional icons get `.flip` so they mirror in RTL.
- Disabled: `disabled` attribute (45% opacity, no pointer). Never a grey primary.
- Press: the button sinks 1px (`translateY(1px) scale(.985)`) over `dur-fast`. Replaces the glossy `rega-control-primary` gradient + inset bevel of the current site: same red, soft natural depth, no bevel.
