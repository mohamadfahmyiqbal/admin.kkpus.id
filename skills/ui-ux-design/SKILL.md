---
name: ui-ux-design
description: >-
  Unified UI/UX design intelligence for web, mobile, and desktop. Merges impeccable (visual polish, layout hierarchy, typography, color, motion, accessibility, UX copy), ui-ux-pro-max (searchable style guidance, product palettes, font pairings, GSAP presets, chart types, stack-specific UI implementation), and qa-senior-uiux-designer (UI/UX scanning, design system compliance, accessibility auditing, portal discovery). Use when designing, building, reviewing, or fixing interfaces — pages, components, design systems, accessibility, interaction, responsive layout, typography, color, charts, and stack-specific UI implementation.
license: MIT
metadata:
  author: Agent Skills Contributors (merged)
  version: "1.1.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# UI/UX Design — Unified Skill

## Purpose

This is a unified UI/UX design skill, merging three previously overlapping definitions:

- **impeccable** — visual polish, layout hierarchy, typography, color, motion, accessibility, UX copy
- **ui-ux-pro-max** — searchable style guidance, product palettes, font pairings, GSAP presets, chart types, stack-specific UI implementation
- **qa-senior-uiux-designer** — UI/UX scanning, design-system compliance, accessibility auditing, portal discovery

Use this skill when the task involves **UI structure, visual design decisions, interaction patterns, or user experience quality control**: designing new pages, creating/refactoring UI components, choosing color/typography/spacing/layout systems, reviewing UI for UX/accessibility/consistency, implementing navigation/animation/responsive behavior, or improving perceived quality and usability.

Skip it for pure backend logic, API/database design, non-visual performance work, infrastructure/DevOps, or non-visual scripts — unless the task changes how something **looks, feels, moves, or is interacted with**.

## Rule Categories by Priority

*Follow priority 1→10 to decide which category to focus on first; use `--domain <Domain>` to query full details.*

| Priority | Category | Impact | Domain | Key Checks (Must Have) | Anti-Patterns (Avoid) |
|----------|----------|--------|--------|------------------------|------------------------|
| 1 | Accessibility | CRITICAL | `ux` | Contrast 4.5:1, Alt text, Keyboard nav, Aria-labels | Removing focus rings, Icon-only buttons without labels |
| 2 | Touch & Interaction | CRITICAL | `ux` | Min size 44×44px, 8px+ spacing, Loading feedback | Reliance on hover only, Instant state changes (0ms) |
| 3 | Performance | HIGH | `ux` | WebP/AVIF, Lazy loading, Reserve space (CLS < 0.1) | Layout thrashing, Cumulative Layout Shift |
| 4 | Style Selection | HIGH | `style`, `product` | Match product type, Consistency, SVG icons (no emoji) | Mixing flat & skeuomorphic randomly, Emoji as icons |
| 5 | Layout & Responsive | HIGH | `ux` | Mobile-first breakpoints, Viewport meta, No horizontal scroll | Horizontal scroll, Fixed px container widths, Disable zoom |
| 6 | Typography & Color | MEDIUM | `typography`, `color` | Base 16px, Line-height 1.5, Semantic color tokens | Text < 12px body, Gray-on-gray, Raw hex in components |
| 7 | Animation | MEDIUM | `ux`, `gsap` | Context-aware timing, Motion conveys meaning, Spatial continuity | One duration for every transition, Animating width/height, No reduced-motion |
| 8 | Forms & Feedback | MEDIUM | `ux` | Visible labels, Error near field, Helper text, Progressive disclosure | Placeholder-only label, Errors only at top, Overwhelm upfront |
| 9 | Navigation Patterns | HIGH | `ux` | Predictable back, Bottom nav ≤5, Deep linking | Overloaded nav, Broken back behavior, No deep links |
| 10 | Charts & Data | LOW | `chart` | Legends, Tooltips, Accessible colors | Relying on color alone to convey meaning |

## UI/UX Scanning & Portal Discovery (from qa-senior-uiux-designer)

### Scanning

When performing UI/UX scans, evaluate:
- **Visual hierarchy**: Does the most important element draw attention first?
- **Layout consistency**: Are spacing, alignment, and grids consistent across breakpoints?
- **Accessibility compliance**: WCAG 2.2 AA — contrast, keyboard navigation, focus management, ARIA labels
- **Interaction quality**: Loading states, error messages, feedback timing, touch targets
- **Responsive behavior**: Mobile-first breakpoints, no horizontal scroll, viewport meta

### Portal Discovery

When scanning external portals or job boards:
- **Apify MCP scrapers** — broadest reach, for aggregator sites with anti-bot protection (LinkedIn, Google Jobs, Indeed)
- **Playwright direct** — principal method, navigate to `careers_url` with `browser_navigate` + `browser_snapshot`, works with SPAs (Ashby, Lever, Workday)
- **Greenhouse API** — complementary for structured JSON data
- **WebSearch queries** — broad discovery across all portals using `site:` filters

## Search Tool Contract

### Stack Detection (Step 1)

Before designing or reviewing interfaces:

1. **Product type**: SaaS, e-commerce, portfolio, dashboard, entertainment, tool, productivity, or hybrid
2. **Target audience & context**: age group, usage context (commute, leisure, work)
3. **Style keywords**: playful, vibrant, minimal, dark mode, content-first, immersive, etc.
4. **Stack**: detect from the project — check `package.json` deps (react/next/vue/svelte/nuxt/@angular), `pubspec.yaml` (Flutter), `*.xcodeproj`/`Package.swift` (SwiftUI), `composer.json` (Laravel), or React Native markers (`app.json` + `react-native` dep). If nothing is detectable and stack guidance matters, ask the user. **Never assume a stack** — a hardcoded default silently misroutes every recommendation.

### Design System (Step 2 — REQUIRED for new pages/projects)

Use `--design-system` when the task needs a coherent product-wide visual direction:

```bash
python scripts/search.py "<product_type> <industry> <keywords>" --design-system [-p "Project Name"]
```

This aggregates product/style/color/landing/typography matches, applies reasoning rules from `ui-reasoning.csv`, and returns pattern, style, colors, typography, effects, and anti-patterns to avoid.

**Persist** design systems with `--persist` and always pass `--output-dir` pointed at the project root:

```bash
python scripts/search.py "<query>" --design-system --persist -p "Project Name" --output-dir "<project-root>"
```

Creates:
- `design-system/<project-slug>/MASTER.md` — Global Source of Truth
- `design-system/<project-slug>/pages/` — Folder for page-specific overrides

**Retrieval when building a specific page:**
1. Read `design-system/<project-slug>/MASTER.md`
2. Check if `design-system/<project-slug>/pages/<page-name>.md` exists — if so, its rules override Master
3. Otherwise use Master rules exclusively

### Query Contract

Build each query around **one dominant intent**, using **2–5 meaningful terms** and one useful constraint such as product, platform, or interaction.

| Mode | Use When | Example |
|------|----------|---------|
| `--design-system` | New project/page or system-wide visual direction | `"AI search tool modern minimal" --design-system -p "AI Search"` |
| `--domain` | Targeted concern or component bug | `"keyboard focus modal" --domain ux` |
| `--stack` | Known implementation stack | `"suspense streaming bundle" --stack nextjs` |

**Available stacks:** `react`, `nextjs`, `vue`, `svelte`, `astro`, `nuxtjs`, `nuxt-ui`, `angular`, `laravel`, `swiftui`, `react-native`, `flutter`, `jetpack-compose`, `html-tailwind`, `shadcn`, `threejs`, `javafx`, `wpf`, `winui`, `avalonia`, `uno`, `uwp`. Use the stack detected in Step 1.

### RTL Support

For right-to-left interfaces (Arabic, Hebrew, Persian, Urdu), add `--rtl` to `style` and `product` searches:
- `--rtl=full` — restricts to safest rows, no directional rework needed
- `--rtl` alone — keeps every level; `partial` mirrors but requires per-component checks

## Accessibility (WCAG 2.2 AA)

Key checks:
- **Contrast**: 4.5:1 minimum for normal text, 3:1 for large text
- **Keyboard nav**: All interactive elements reachable via Tab, Enter, Space
- **Focus management**: Visible focus rings, logical tab order, no focus traps
- **ARIA labels**: Meaningful labels for custom components, `aria-hidden` for decorative icons
- **Touch targets**: Minimum 44×44px, 8px+ spacing between targets
- **Reduced motion**: Respect `prefers-reduced-motion`, no autoplaying animations

## Design Dials (optional)

Three optional 1-10 sliders that tune `--design-system` output:

| Dial | Low (1-3) | Mid (4-7) | High (8-10) |
|------|-----------|-----------|-------------|
| `--variance` | Centered / minimal | Balanced / modern | Bold / asymmetric |
| `--motion` | Subtle micro-interactions | Standard scroll/stagger | Complex choreography (Flip, SplitText) |
| `--density` | Spacious (24-96px) | Standard (16-64px) | Dense/dashboard (8-32px) |

At `--density >= 7` (or for internal tools: admin/operations/ERP/back-office), selects an app-shell layout and excludes blur-heavy styles.

## Before Delivering App UI

Read `references/pro-rules.md` and run through its canonical Pre-Delivery Checklist. Covers icon/visual-element discipline, interaction feedback, light/dark contrast, safe-area layout, and accessibility — scoped to native/mobile app UI (iOS/Android/React Native/Flutter).

## References

- [WCAG 2.2 AA Guidelines](https://www.w3.org/WAI/WCAG22/quickref/)
- [Playwright Accessibility Guide](https://playwright.dev/docs/accessibility)
- [Full rule list per category](references/quick-reference.md)
- [App-specific polish rules](references/pro-rules.md)