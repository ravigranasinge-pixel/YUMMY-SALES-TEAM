---
name: "Yummy Foods Sales Intelligence"
description: "Premium FMCG sales management design system combining deep navy authority, electric purple highlights, and warm spice-orange accents on crisp light surfaces."
---

## Overview

Yummy Foods Sales Intelligence is an enterprise FMCG field-sales and distribution platform built for manufacturers of spices, premix foods, pickles, and noodles. The aesthetic pairs executive SaaS clarity with the warmth of Indian culinary craftsmanship: deep navy anchors navigation and primary actions, vibrant purple elevates analytics and interactive states, and warm spice-orange highlights key targets, alerts, and quick-action triggers.

The design follows a **Corporate / Modern** style with crisp tonal layering, generous breathing room, and tactile rounded cards. Light mode is the default presentation for high-legibility daytime field use on mobile and tablet devices, with full dark-mode token support.

## Colors

The palette is anchored by Deep Navy (`#17076E`), Electric Purple (`#4225CE`), and Warm Spice Orange (`#EA580C`), paired with cool-tinted neutral surfaces (`#FCF8FF` and `#F6F2FB`) for clean visual separation without harsh borders.

- **Primary & Primary Container:** Deep Navy (`#050032` / `#17076E`) grounds the brand header, sidebar drawer, and primary CTAs.
- **Secondary:** Electric Purple (`#543EDF`) powers active chart series, progress indicators, and interactive highlights.
- **Accent & Status:** Warm Spice Orange (`#EA580C`) marks high-priority quick actions, target milestones, and culinary category accents. Semantic green (`#15803D`) and amber (`#B45309`) are reserved strictly for performance status and collection alerts.

```yaml
colors:
  accent: "#EA580C"
  accent-container: "#FFEDE7"
  on-accent-container: "#7F2B00"
  success: "#15803D"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  brand-navy: "#17076E"
  brand-purple: "#4225CE"
  light:
    primary: "#050032"
    on-primary: "#FFFFFF"
    primary-container: "#17076E"
    on-primary-container: "#E3DFFF"
    secondary: "#543EDF"
    on-secondary: "#FFFFFF"
    secondary-container: "#E4DFFF"
    on-secondary-container: "#160066"
    tertiary: "#9A3412"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCE"
    on-tertiary-container: "#370E00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F7FC"
    on-background: "#1C1B21"
    surface: "#FFFFFF"
    surface-dim: "#DCD8E1"
    surface-bright: "#FCF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F2FB"
    surface-container: "#F0ECF5"
    surface-container-high: "#EBE7EF"
    surface-container-highest: "#E5E1E9"
    on-surface: "#1C1B21"
    surface-variant: "#E4E0F0"
    on-surface-variant: "#474552"
    outline: "#787583"
    outline-variant: "#C8C4D3"
    inverse-surface: "#313036"
    inverse-on-surface: "#F3EFF8"
    inverse-primary: "#C4C0FF"
  dark:
    primary: "#C4C0FF"
    on-primary: "#29207D"
    primary-container: "#17076E"
    on-primary-container: "#E3DFFF"
    secondary: "#C6BFFF"
    on-secondary: "#2800A0"
    secondary-container: "#4022CD"
    on-secondary-container: "#E4DFFF"
    tertiary: "#FFB599"
    on-tertiary: "#5A1C00"
    tertiary-container: "#7F2B00"
    on-tertiary-container: "#FFDBCE"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131319"
    on-background: "#E5E1E9"
    surface: "#1C1B21"
    surface-dim: "#131319"
    surface-bright: "#39383F"
    surface-container-lowest: "#0E0E13"
    surface-container-low: "#1C1B21"
    surface-container: "#201F25"
    surface-container-high: "#2A2930"
    surface-container-highest: "#35343A"
    on-surface: "#E5E1E9"
    surface-variant: "#474552"
    on-surface-variant: "#C8C4D3"
    outline: "#928F9D"
    outline-variant: "#474552"
    inverse-surface: "#E5E1E9"
    inverse-on-surface: "#313036"
    inverse-primary: "#5853AE"
```

## Typography

**Wix Madefor Display** delivers geometric executive authority for dashboard titles, KPI figures, and section headings. **Instrument Sans** provides crisp, legible neo-grotesque clarity for navigation labels, forms, and dense operational tables. **Spline Sans Mono** handles employee IDs, order codes, and tabular currency figures.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first **Fluid Grid** on `390px` viewports with `16px` horizontal page padding and `12px`–`16px` card gaps, expanding smoothly to a 12-column responsive grid on tablet and desktop with a persistent `260px` collapsible sidebar. All spacing follows a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 28px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`background` `#F8F7FC` → `surface` `#FFFFFF` → `surface-container-low` `#F6F2FB`) combined with ultra-subtle `1px` `outline-variant` hairlines and soft navy-tinted ambient shadows (`0 4px 20px -4px rgba(23, 7, 110, 0.08)`). Interactive drawers and modals elevate with deeper ambient scrims.

## Shapes

Generous, friendly SaaS geometry: cards use `16px` (`lg`) corners, nested inner containers step down to `12px` (`md`), buttons and inputs use `12px` (`md`), and status badges/avatars use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Micro-interactions are crisp and responsive: button presses and hover states resolve in `120ms`, while slide-over navigation drawers and employee detail sheets enter in `240ms` with a decelerating cubic-bezier curve.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, operational, and clear. No filler buzzwords.
- **Capitalisation:** Sentence case for greetings, subtitles, and feed descriptions; Title Case for navigation items, KPI titles, and product categories.
- **Numbers & Currency:** Indian Rupee (`₹`) with Indian numbering or compact `₹18.42L` / `₹4,82,500` formatting, always styled with `tabular-nums`.
- **Actions:** Verb-first labels (`Record Daily Sales`, `Create Sales Order`, `Export PDF`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
