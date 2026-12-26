# fnF — UI design

Every screen of the platform, desktop and phone, drawn from one set of tokens.
Nothing here needs a build step, a server or an internet connection: open any
`.html` file directly in a browser.

## Start here

| | |
|---|---|
| **[html/index.html](html/index.html)** | Gallery of all 36 screens. Click a card to open it full size. |
| **[pdf/fnF-UI-desktop.pdf](pdf/fnF-UI-desktop.pdf)** | 21 desktop screens, one per page, with a cover. |
| **[pdf/fnF-UI-mobile.pdf](pdf/fnF-UI-mobile.pdf)** | 15 phone screens, one per page, with a cover. |
| **fnF-UI-design.zip** | This whole folder, for sending to someone. |

## What is in it

```
ui-design/
├── html/
│   ├── index.html            the gallery
│   ├── desktop/              21 standalone screens (1280–1440 wide)
│   ├── mobile/               15 standalone screens (390 × 844)
│   ├── desktop-print.html    all desktop screens on one scrolling page
│   └── mobile-print.html     all phone screens on one scrolling page
├── pdf/
│   ├── fnF-UI-desktop.pdf
│   └── fnF-UI-mobile.pdf
└── README.md
```

## The desktop set, in four phases

**Phase 1 · Foundation and shell** — 01 tokens and components · 02 sign in ·
03 first run · 04 app shell and workspace home · 05 settings, members and roles ·
06 the state set.

**Phase 2 · Build** — 07 workflow library · 08 canvas editor and node inspector ·
09 mapping, expressions and validation · 10 version history and publish ·
11 AI assistant and n8n import.

**Phase 3 · Operate** — 12 runs console · 13 run detail and recovery · 14 triggers ·
15 connections and OAuth · 16 approvals and simulation lab.

**Phase 4 · Scale** — 17 analytics · 18 usage, quotas and billing ·
19 admin console and agency portfolio · 20 marketplace and embedded SDK ·
21 dark theme and phone layout.

## The mobile set

M01 foundation · M02 sign in · M03 first run · M04 nav drawer and switcher ·
M05 workspace home · M06 workflow library · M07 workflow, read-only, with the
inspector sheet · M08 runs · M09 run detail and recovery · M10 approvals inbox ·
M11 connections and reconnect · M12 analytics · M13 usage and billing ·
M14 settings and members · M15 the state set.

**The phone is not the desktop shrunk.** On a phone people monitor, approve and
recover; they do not build. So each desktop screen maps to one of three things:

- **Kept whole** — runs, run detail, approvals, connections, analytics, billing,
  home, library, settings. These are why someone opens the app away from a desk.
- **Read-only** — the canvas editor. The graph pans and a node opens as a bottom
  sheet, but nothing can be rewired. A 390px canvas cannot hold a mapping grid
  without lying about it.
- **Not on the phone at all** — admin console, marketplace, embed SDK, mapping and
  expression editor, version diff, simulation lab. Each needs width to be honest.
  Tapping through to them would be worse than saying "open a laptop".

## The design language

A teal → blue → violet mesh gradient sits under every screen. Panels are frosted
glass at 60% white with a 22px radius (18px on the phone), a bright 1px rim and an
inset top highlight. Primary actions are a teal gradient carrying a glow rather
than a grey shadow. Status chips are tinted glass with a matching halo.

- **Radius** — control 12 · panel 18 · card 22 · pill 20
- **Type** — display 38/700 · heading 26/700 · card 15/650 · body 13.5 · meta 11.5 · label 11 caps
- **Ink** — `#10242E` foreground · `#4D646D` muted · `#5F7681` subtle · `#8BA0A8` disabled
- **Primary** — `#007561`, lifting to `#19B394` in dark so it still clears 4.5:1
- **Status** — Succeeded, Running, Waiting, Failed, Canceled. Five words, never more,
  with lightness differences as well as hue so they are told apart without colour.
- **Touch** — nothing tappable under 44 × 44 on the phone; the primary action sits
  in the thumb zone, never a top corner.

Dark mode is proven on board 21, not assumed: the same runs component re-coloured,
with no screen re-laid-out. No board outside the token layer holds a colour without
a dark counterpart, which is what makes dark free for every screen.

## Two notes on fidelity

- The PDFs are flattened snapshots, so `backdrop-filter` is stripped from them; the
  glass reads as its background colour. The HTML keeps the real blur.
- A phone screen is captured at rest. Where a list scrolls, the PDF shows what fits
  above the fold, which is what the user actually sees first.

---

36 artboards · generated 26 December 2026
