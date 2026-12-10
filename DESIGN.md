---
name: Pulse
description: API uptime and latency monitoring, read like a departures board.
colors:
  ink: "#0b0d10"
  ink-ground: "#111418"
  ink-panel: "#1b1f25"
  ink-raised: "#22272e"
  rail-active: "#1c2127"
  panel-light: "#e6e8eb"
  paper: "#f4f4f1"
  card-white: "#ffffff"
  chalk: "#f2f2ee"
  muted-light: "#d8dbdf"
  hairline: "#c4c8cd"
  hairline-paper: "#b9bdc2"
  hairline-dark: "#2a2f36"
  field-stroke: "#9aa0a7"
  slate-text: "#4d535b"
  slate-text-dark: "#a6abb2"
  alert-yellow: "#ffd400"
  alert-tint: "#fff4bf"
  alert-tint-dark: "#2b2610"
  up-green: "#1e7a46"
  up-green-dark: "#7ccb94"
  degraded-orange: "#a14a07"
  degraded-orange-dark: "#ff9f43"
  down-red: "#b42318"
  down-red-dark: "#ff6b5e"
  down-tint: "#f8e1de"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
  figure:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "0.1em"
  control:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    letterSpacing: "0.08em"
  mono:
    fontFamily: "ui-monospace, Cascadia Mono, SF Mono, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
rounded:
  sm: "2px"
  md: "3px"
  lg: "4px"
spacing:
  hair: "2px"
  xs: "8px"
  row-y: "10px"
  cell-x-compact: "8px"
  cell-x: "12px"
  tear: "16px"
  page-x: "28px"
  pass-x: "24px"
  rail: "200px"
  pass: "400px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card-white}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "8px 16px"
  button-outline:
    backgroundColor: "{colors.panel-light}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "8px 16px"
  input-field:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: "36px"
    padding: "0 12px"
  rail-nav-item:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.slate-text-dark}"
    typography: "{typography.control}"
    height: "40px"
    padding: "0 20px"
  rail-nav-item-active:
    backgroundColor: "{colors.rail-active}"
    textColor: "{colors.chalk}"
  change-marker:
    backgroundColor: "{colors.alert-yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    height: "28px"
    padding: "0 8px"
  board-row-changed:
    backgroundColor: "{colors.alert-tint}"
  monitor-pass:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "24px"
    width: "400px"
---

# Design System: Pulse

## Overview

**Creative North Star: "The Gate Board"**

Pulse reads like an airport departures board, not a dashboard of KPI cards. The monitor list is the board: hairline rows ordered by urgency, condensed uppercase labels, tabular figures, and a status word that is always spelled out next to its shape. Selecting a row issues a pass, a light paper slip divided by dashed tear lines, held beside the board in both color schemes.

Density is operational: a second-monitor glance must answer "is anything broken, what changed since I looked, which one do I open". The ground is either a cool light panel or an ink board, following the OS scheme; the left rail is always ink. Color is functional and scarce: one alert yellow means only "changed, not yet seen", red means only down, orange means only degraded.

The system refuses the category's default: a dark dashboard of four stat cards, a line chart and a dotted table. There are no rounded cards and no decorative shadows; structure comes from rules, rows and tear lines.

**Key Characteristics:**
- Ink rail and ink-or-panel ground; the monitor pass is always light paper.
- Barlow Condensed uppercase for every label, control and status word; Barlow for reading text; tabular figures everywhere.
- Hairline rows and heavy rules instead of cards; dashed tear lines divide the pass.
- One alert yellow, reserved for unseen changes, lit until acknowledged.
- State is always word plus icon, never color alone.

## Colors

A near-monochrome ink-and-panel board with three status hues and one reserved signal yellow.

### Primary
- **Gate Ink** (#0b0d10): the rail, the primary button, text on light grounds, focus rings in light. The board's structural color.

### Secondary
- **Signal Yellow** (#ffd400) with **Signal Tint** (#fff4bf light / #2b2610 dark): the change marker chip and the lit row behind it. Text on yellow is always Gate Ink, in both schemes.

### Tertiary (status)
- **Departed Green** (#1e7a46 light / #7ccb94 dark): Up.
- **Delay Orange** (#a14a07 light / #ff9f43 dark): Degraded.
- **Cancelled Red** (#b42318 light / #ff6b5e dark): Down, and destructive actions. **Cancelled Tint** (#f8e1de light / #2e1816 dark) is the reserved down background.

### Neutral
- **Panel Light** (#e6e8eb): page ground in light scheme.
- **Board Ground** (#111418) and **Board Panel** (#1b1f25): page ground and raised surface (selected row, inputs) in dark scheme; **Board Raised** (#22272e) for muted fills.
- **Card White** (#ffffff): inputs and the selected row in light scheme.
- **Pass Paper** (#f4f4f1): the monitor pass, in both schemes.
- **Chalk** (#f2f2ee): text on ink (rail, dark scheme).
- **Slate** (#4d535b light / #a6abb2 dark and rail): secondary text, labels, column heads.
- **Hairline** (#c4c8cd light / #2a2f36 dark / #b9bdc2 on paper): row dividers, tear lines, borders.
- **Field Stroke** (#9aa0a7 light / #4a5058 dark): input and demo-label outlines, scrollbar thumb.

### Named Rules
**The Reserved Yellow Rule.** Signal Yellow means "changed, not yet seen" and nothing else. Never use it for emphasis, hover, warnings or degraded state; once acknowledged it fades out.

**The One Meaning Per Hue Rule.** Red is only down (and destructive actions), orange only degraded, green only up. Paused and inactive are Slate.

**The Paper Pass Rule.** The monitor pass always renders on Pass Paper with light-scheme status colors, even on the dark board.

## Typography

**Display Font:** Barlow Condensed (fallback Barlow, ui-sans-serif)
**Body Font:** Barlow (fallback ui-sans-serif, system-ui)
**Label/Mono Font:** Barlow Condensed for labels; system ui-monospace stack (Cascadia Mono, SF Mono, Menlo, Consolas) for endpoints and URLs.

**Character:** Signage and reading split cleanly: condensed uppercase carries everything the eye scans (labels, status, controls, counts), plain Barlow carries names and sentences.

### Hierarchy
- **Display** (700, 56px, line-height 1, 0.04em, uppercase): the status word on the pass, with a 44px icon. One per pass.
- **Headline** (700, 30px, line-height 1, 0.04em, uppercase): the page title, with a Slate qualifier ("Monitors · by urgency").
- **Figure** (700, 28px condensed): the count strip numbers (Down, Degraded, Up, Paused). Pass values use 600 at 22px.
- **Title** (600, 22px, Barlow): the monitor name heading the pass.
- **Body** (400, 15px, Barlow): table cells, inputs, captions; 13px for footnotes and the demo label; monitor names in rows at 500.
- **Label** (600, 13px, 0.1em, uppercase, Slate): column heads, count labels, pass field labels. Controls and rail items use 600, 15px, 0.08em.
- **Mono** (400, 13–14px): method and URL lines.

### Named Rules
**The Tabular Board Rule.** `font-variant-numeric: tabular-nums` is set on body; figures in columns must align, so never override it.

**The Condensed Signage Rule.** Anything uppercase is Barlow Condensed with positive tracking (0.04–0.14em). Never uppercase plain Barlow.

## Layout

A three-zone board. A 200px ink rail on the left (sticky, full height from md; a horizontal scrolling strip on small screens), the board in the middle (24px top padding, 20px side padding, 28px from md), and from xl a 400px sticky pass column on the right; below xl the pass stacks under the board.

The board is a table with separated, zero-spaced borders: row dividers and row fills (selected, lit) live on the cells, not the row. Rows have 10px vertical padding; cell padding is 8px below sm and 12px from sm, first cell flush left. The monitor cell takes the remaining width; its mono endpoint sub-line is capped at 224px and wraps only after a "/" (hosts never split at a hyphen), with the full method and URL as a tooltip. The change-marker column sizes to its chip. Columns drop by breakpoint (p95 from sm, change marker from md, next check from xl); on small screens the change marker moves under the monitor name. Headers and the count strip sit between heavy rules (Gate Ink at 80%); rows are divided by hairlines. Inputs, buttons and selects share a 36px height. Rhythm is tight: 8px gaps between controls, 16px tear padding in the pass.

## Elevation & Depth

Flat. Depth is conveyed by ground changes (panel to white or paper, ink to board panel) and by rules, never by shadow. The selected row lifts only by switching to the card surface; the pass separates from the board with a single hairline.

### Named Rules
**The Flat Board Rule.** No box shadows on surfaces, rows or the pass. Focus is a 2px solid ring offset 2px.

## Shapes

Nearly square. Radii are 2px (chips, inputs, demo label), 3px (buttons), 4px at most. There are no cards: grouping is done with horizontal rules, column borders in the count strip, and 2px dashed tear lines between sections of the pass. The wordmark is a 3×3 grid of 5px squares with the center square dimmed.

## Components

### Buttons
Signage-like and flat.
- **Shape:** near-square (3px).
- **Primary:** Gate Ink fill, white text (Chalk-on-board inverted in dark: #f2f2ee fill, #111418 text), condensed 15px uppercase at 0.08em, 36px high, 16px horizontal padding (12px with an icon), 16px icon with an 8px gap.
- **Hover / Focus:** fill drops to 90%; focus shows a 3px ring at half strength. Disabled is 50% opacity.
- **Outline:** page-ground fill with a hairline border, no shadow; hover fills with the muted neutral.

### Inputs / Fields
- **Style:** Card White fill (Board Panel in dark), Field Stroke border, 2px radius, 36px high, 15px Barlow; search carries a 16px Slate icon inset 12px.
- **Focus:** the global 2px solid ring, offset 2px.

### Navigation
The ink rail: wordmark in condensed 22px bold at 0.14em, then 40px items in condensed 15px uppercase. Rest is Slate on ink; hover and current fill with Rail Active (#1c2127) and turn Chalk. Routes not yet built show in Slate at 80% with a small 11px "Soon" tag. A worker status note sits at the rail foot from md.

### Status Label (signature)
Icon plus condensed bold uppercase word, tracked 0.08em, in the state's hue: octagon-x for Down, triangle for Degraded, circle-check for Up, circle-pause for Paused. 16px icon at 2.25 stroke in rows; scaled to Display on the pass.

### Change Marker (signature)
A Signal Yellow chip, 28px high, 2px radius, Gate Ink condensed 13px uppercase text: "Changed" plus the local time, then an "Ack" segment split by a 30% ink rule. Its row's cells are lit in Signal Tint. Acknowledging fades chip and tint over 300ms ease-out (instant under reduced motion); the chip keeps its space so the row does not reflow.

### Monitor Pass (signature)
The selected monitor as a boarding pass on Pass Paper: name and incident number, monumental status with "since", a three-column grid of settings and figures (label over 22px condensed value), the endpoint in mono, then the last result. Sections are divided by 2px dashed tear lines with 16px padding.

### Count Strip
Four cells between heavy rules, separated by hairline column borders: label left, figure right. A count takes its state hue only when greater than zero.

## Do's and Don'ts

### Do:
- **Do** order the board by urgency, worst state first.
- **Do** pair every state with its icon and word; never encode state by color alone.
- **Do** keep text on Signal Yellow in Gate Ink (#0b0d10) in both schemes.
- **Do** render the pass on Pass Paper (#f4f4f1) in both schemes.
- **Do** label demo data visibly ("Demo data · synthetic").
- **Do** keep transitions short (300ms ease-out on the change marker, color transitions on rail items) and honor reduced motion.

### Don't:
- **Don't** build rounded KPI cards, stat-card grids or a hero line chart; the board is a table.
- **Don't** use Signal Yellow for anything but unseen changes.
- **Don't** use red for degraded or warnings, or orange for down.
- **Don't** add box shadows; depth is ground and rule.
- **Don't** set radii above 4px.
- **Don't** set uppercase text in plain Barlow or without tracking.
