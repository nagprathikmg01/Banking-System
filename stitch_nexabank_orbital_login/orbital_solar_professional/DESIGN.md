---
name: Orbital Solar Professional
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434654'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#1b55d0'
  primary: '#003594'
  on-primary: '#ffffff'
  primary-container: '#004ac6'
  on-primary-container: '#b8c8ff'
  inverse-primary: '#b4c5ff'
  secondary: '#00677e'
  on-secondary: '#ffffff'
  secondary-container: '#00d2fd'
  on-secondary-container: '#005669'
  tertiary: '#333e51'
  on-tertiary: '#ffffff'
  tertiary-container: '#4a5569'
  on-tertiary-container: '#bfcae1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#b4ebff'
  secondary-fixed-dim: '#3cd7ff'
  on-secondary-fixed: '#001f27'
  on-secondary-fixed-variant: '#004e5f'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  data-mono:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 64px
  grid-gutter: 24px
  container-max: 1440px
---

## Brand & Style

This design system establishes a high-density, "Orbital" aesthetic tailored for sophisticated financial operations. The brand personality is authoritative yet visionary, combining the cold precision of aerospace engineering with the trust of institutional banking. 

The visual style is a hybrid of **Corporate Modern** and **Solar Minimalism**. It utilizes expansive light-gray environments punctuated by high-contrast white surfaces that appear to float over a structural vacuum. The emotional response is one of absolute security and data-rich clarity. Backgrounds feature a technical "solar" layer consisting of faint 32px coordinate grids and soft, cyan-tinted glowing orbs (#E0F2FE) that provide a sense of atmospheric depth without compromising professional legibility.

## Colors

The palette is anchored by "Deep Blue," a high-saturation primary used for critical actions and institutional branding. This is supported by a "Solar Cyan" secondary color used sparingly for data visualizations and active states to simulate a glowing interface.

The background uses a specific "Orbital Gray" (#F7F9FB) to reduce eye strain in high-density data environments. Surfaces are pure white to ensure maximum contrast. No dark mode is supported; the system relies on the interplay between light surfaces and blue-tinted shadows to define its structure.

## Typography

This design system utilizes the **Inter** font family exclusively to maintain a utilitarian, Swiss-inspired clarity. The type scale is optimized for high-density information display.

Headlines use tighter letter-spacing and heavier weights to feel "anchored" on the white surfaces. For financial figures and account numbers, use the medium weight with increased letter-spacing to mimic a tabular, data-driven feel. All labels should be uppercase when used for metadata or secondary navigation to reinforce the professional, institutional aesthetic.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy within a 1440px centered container, transitioning to a fluid model for internal dashboard widgets. The system is built on a strict 4px baseline grid to ensure vertical rhythm in complex data tables.

Layouts should prioritize high information density. Use 24px gutters to allow the white surfaces to breathe against the light gray background. Navigation is typically positioned in a slim left-hand sidebar (240px) to maximize the horizontal space for charts and ledgers.

## Elevation & Depth

Hierarchy is achieved through "Atmospheric Stacking." Surfaces do not use heavy black shadows; instead, they utilize **Ambient Shadows** tinted with the primary blue (e.g., `rgba(0, 74, 198, 0.08)`). 

- **Level 0 (Background):** Orbital Gray with a faint 1px stroke grid and light blue glowing orbs.
- **Level 1 (Cards/Panels):** Pure white surfaces with a 1px border (#E2E8F0) and a subtle 16px blur shadow.
- **Level 2 (Modals/Popovers):** Pure white with a more pronounced 32px blur shadow and a 2px Deep Blue top-accent border.

This stacking creates a sense of floating modules in a clean, controlled environment.

## Shapes

The shape language is defined by a consistent 16px (1rem) corner radius for all primary containers and cards. This large radius softens the high-density data and makes the "orbital" theme feel more approachable.

Smaller components like buttons and input fields follow a 8px radius to maintain a sense of precision. Icons should be encased in 32px circular "pods" or 8px rounded squares depending on their hierarchy in the navigation.

## Components

### Buttons
Primary buttons use the Deep Blue background with white text. They feature a subtle inner-glow on hover to mimic "solar" activation. Secondary buttons use a transparent background with a 1px border in Deep Blue.

### Input Fields
Inputs are white with a 1px light gray border. On focus, the border transitions to Deep Blue with a faint blue outer glow (2px spread).

### Cards
Cards are the core unit of this design system. They must always have a 16px corner radius, a white background, and a subtle blue-tinted drop shadow. Headers within cards should be separated by a faint 1px horizontal rule.

### Data Grids
Tables should use "Zebra Striping" with the background gray (#F7F9FB) on even rows. Headers are sticky with uppercase labels and a 2px Deep Blue bottom border.

### Status Indicators
Use "Glow Chips" for status: a small circular dot with a CSS blur-glow behind it (Green for Secure/Active, Amber for Pending, Blue for Processing). This reinforces the orbital, high-tech aesthetic.