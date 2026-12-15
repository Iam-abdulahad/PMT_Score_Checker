# design.md — PMT Score Checker (পিএমটি স্কোর চেকার)

> **Design system version:** `1.0.0` · **Status:** LOCKED (additive changes only)
> **Audience:** any AI coding agent (Claude Code, Cursor, Copilot, Codex, Gemini CLI, Windsurf, etc.) and human contributors.
> **Companion file:** `PRD.md` (what to build). This file is **how it must look and feel**.

---

## 0. Agent Contract — READ FIRST

This file is the single source of truth for visual style. Many different agents will touch this codebase over time. To keep the **style signature** identical no matter who edits:

1. **Tokens are the only source of values.** All colors, fonts, sizes, spacing, radii, shadows, durations live in `src/styles/tokens.css`. Never write raw hex, raw `px` font sizes, or magic numbers in components. Use Tailwind classes that map to tokens (`bg-paper`, `text-ink-900`, `rounded-card`) or `var(--token)`.
2. **Additive-only.** Do **not** edit or delete an existing token value, component variant, or layout rule. To change the look, add a new token/variant with a new name, mark the old one `@deprecated` in a comment, and add a row to the Changelog (§16). Visual redesigns require a major version bump and explicit human approval.
3. **Frozen component API.** Props listed in §9 are frozen. You may add optional props; you may not rename, remove, or change defaults.
4. **Scoring logic is out of scope for UI work.** Never modify `src/lib/scoring/**` while doing a UI task, and never modify `src/components/**` / `src/styles/**` while doing a scoring task.
5. **Before finishing any UI task** run: `npm run lint && npm run check:tokens && npm run test`. `check:tokens` fails on raw hex colors or off-scale spacing in `src/components` and `src/app`.
6. **When unsure, copy an existing component** instead of inventing a new pattern.
7. **Bangla-first.** Every UI string comes from `messages/bn.json` / `messages/en.json`. No hard-coded copy in components.

---

## 1. Brand Personality

| Trait | Meaning in UI |
|---|---|
| **Calm** | Generous whitespace, no clutter, one primary action per screen |
| **Trustworthy** | Restrained palette, clear disclaimers, no flashy gamification |
| **Premium** | Fine type, soft layered surfaces, subtle motion, gold used as a rare accent |
| **Inclusive** | Large touch targets, plain Bangla, works on cheap Android phones and slow networks |

**Signature (do not dilute):** *paper-warm background · deep emerald brand · single gold hairline accent · soft 3-layer shadows · large calm numerals for the score · threshold track instead of a speedometer.*

**Not allowed:** government seals, the national emblem, DSS/BBS logos or any look-alike styling that could make the app appear official. This is an independent, unofficial estimator (see PRD §13).

---

## 2. Color Tokens

Defined in `src/styles/tokens.css` as CSS variables; mirrored in Tailwind theme.

### 2.1 Neutrals ("Paper & Ink")
| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#FAF8F3` | `#0A1411` | App background |
| `--surface` | `#FFFFFF` | `#101D18` | Cards, inputs |
| `--surface-2` | `#F3F0E8` | `#16261F` | Subtle fills, table stripes |
| `--line` | `#E4DFD3` | `#243830` | Borders, dividers |
| `--ink-950` | `#08140F` | `#F4F7F5` | Display text |
| `--ink-900` | `#0E2219` | `#E6EEEA` | Body text |
| `--ink-700` | `#24433A` | `#B9CCC4` | Secondary text |
| `--ink-500` | `#5B7A6F` | `#86A196` | Muted text, helper (≥ 4.5:1 on paper) |
| `--ink-300` | `#A9BDB5` | `#4C6A5F` | Disabled |

### 2.2 Brand
| Token | Light | Dark | Use |
|---|---|---|---|
| `--emerald-700` | `#0B6B4D` | `#2FBF8F` | Hover / pressed primary |
| `--emerald-600` | `#0F7B5A` | `#25A97D` | **Primary** buttons, links, focus accents |
| `--emerald-500` | `#15946C` | `#1E9068` | Progress fill, active steps |
| `--emerald-100` | `#D8F0E6` | `#12362A` | Tinted backgrounds |
| `--gold-500` | `#C9A24B` | `#D8B45E` | **Accent only**: hairlines, tiny badges, result underline (max 1 per view) |
| `--gold-100` | `#F6EBCB` | `#2D2610` | Gold tint background |

### 2.3 Semantic (score result states)
| State | Token (fg / bg) | Light fg | Light bg | Meaning |
|---|---|---|---|---|
| Within limit | `--ok` / `--ok-bg` | `#0F7B5A` | `#E3F5EC` | Score ≤ threshold |
| Near limit | `--warn` / `--warn-bg` | `#8A5A0B` | `#FBF0D9` | Within configurable margin below/above (default ±5%) |
| Above limit | `--risk` / `--risk-bg` | `#A3303F` | `#FBE4E7` | Score > threshold |
| Info | `--info` / `--info-bg` | `#245C86` | `#E2EEF7` | Notes, tips |

Rules: never convey state by color alone (always icon + text label). Use soft rose, not alarm red, for "above limit" — the tone must never shame the user.

### 2.4 Contrast
Body text ≥ 7:1, secondary ≥ 4.5:1, UI components ≥ 3:1 (WCAG 2.2 AA minimum; aim AAA for body).

---

## 3. Typography

| Role | Bangla | Latin / digits | Weight |
|---|---|---|---|
| Display / score numeral | **Hind Siliguri** | **Inter** (tabular-nums) | 600 |
| Headings | Hind Siliguri | Inter | 600 |
| Body / UI | Hind Siliguri | Inter | 400 / 500 |
| Mono (JSON, debug) | — | JetBrains Mono | 400 |

Load with `next/font/google`, `display: swap`, subset `bengali` + `latin`. Fallbacks: `"Noto Sans Bengali", system-ui, sans-serif`.

### Scale (fluid, tokens `--fs-*`)
| Token | Mobile → Desktop | Line-height (bn / en) | Use |
|---|---|---|---|
| `--fs-score` | 64px → 96px | 1.0 | Result numeral |
| `--fs-h1` | 28px → 44px | 1.35 / 1.15 | Page title |
| `--fs-h2` | 22px → 30px | 1.4 / 1.2 | Section title |
| `--fs-h3` | 18px → 20px | 1.5 / 1.3 | Card title |
| `--fs-body` | 16px → 17px | 1.75 / 1.55 | Body (**never below 16px**) |
| `--fs-small` | 14px | 1.6 | Helper, captions |

Bangla rules: **no letter-spacing** on Bangla text, line-height ≥ 1.7 for paragraphs, avoid italics, avoid ALL-CAPS transforms, default to Bangla digits (`০-৯`) in `bn` locale with a toggle for Latin digits. Use `font-variant-numeric: tabular-nums` for numbers.

---

## 4. Spacing, Radius, Elevation

- **Spacing scale (4px base):** `--sp-1:4 · 2:8 · 3:12 · 4:16 · 5:24 · 6:32 · 7:48 · 8:64 · 9:96`. Nothing off-scale.
- **Radius:** `--r-input:12px · --r-card:20px · --r-pill:999px · --r-sheet:28px`.
- **Elevation (soft, layered, tinted with ink — never pure black):**
  - `--shadow-1`: `0 1px 2px rgb(14 34 25 / .06)`
  - `--shadow-2`: `0 1px 2px rgb(14 34 25 / .04), 0 8px 24px -8px rgb(14 34 25 / .12)` (cards)
  - `--shadow-3`: `0 2px 4px rgb(14 34 25 / .04), 0 24px 48px -16px rgb(14 34 25 / .20)` (modals, result card)
- **Borders:** 1px `--line`. Cards = surface + border + shadow-2 (not both heavy: on mobile drop shadow, keep border).
- **Gold hairline:** 2px `--gold-500` × 48px under the result headline and under the page H1 on the landing page. Nothing else may use gold at scale.

---

## 5. Layout & Responsiveness (mobile-first)

| Breakpoint | Width | Layout |
|---|---|---|
| `xs` (base) | 320–639 | Single column, 16px gutters, sticky bottom action bar |
| `sm` | ≥ 640 | Single column, max-w 640 form, 24px gutters |
| `md` | ≥ 768 | Wizard card centered, step list becomes horizontal |
| `lg` | ≥ 1024 | **Two columns:** form (max-w 640) + sticky live-summary panel (320) |
| `xl` | ≥ 1280 | Container max-w 1120, side margins auto |

Rules:
- Test at **320, 360, 390, 768, 1024, 1440** widths. No horizontal scroll, ever.
- Touch targets ≥ **48×48px**; spacing between targets ≥ 8px.
- Use `100dvh` (not `100vh`); respect safe-area insets (`env(safe-area-inset-bottom)`) for the sticky action bar.
- Support landscape phones and 200% browser zoom.
- Performance budget: LCP < 2.5s on 4G mid-range Android; initial JS < 150 kB gzip on the landing page (PDF/OCR libs are lazy-loaded only on the import screen).

---

## 6. Motion

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 150ms | Hover, press, toggles |
| `--dur-base` | 250ms | Step transitions, accordions |
| `--dur-slow` | 450ms | Score count-up, threshold marker slide |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | Default |

- Step change: fade + 8px vertical slide. Score numeral counts up once (≤ 900ms). Threshold marker slides to position.
- **`prefers-reduced-motion: reduce` → disable all transforms/count-ups; use opacity-only 100ms.**
- No parallax, no confetti, no bouncing, no auto-playing loops.

---

## 7. Iconography & Imagery

- **Lucide** icons only, stroke 1.5, size 20 (UI) / 24 (feature). Icons are decorative unless paired with no text — then add `aria-label`.
- No stock photos of people. Optional abstract background: a very faint dotted grid (`--line` @ 40%) on the landing hero only.
- Illustrations: none required. Empty/error states use an icon in an `--emerald-100` circle.

---

## 8. Page Inventory & Wireframe Rules

1. **Landing `/`** — H1 + one-line value prop, primary CTA "স্কোর দেখুন / Check score", secondary "PDF থেকে নিন / Import PDF", three trust chips (Private · No login · Unofficial estimate), short "How it works" (3 steps), FAQ accordion, footer disclaimer.
2. **Wizard `/check`** — Step list (progress), one section per step, sticky bottom bar (Back / Next), live-summary panel on `lg+`.
   Steps: ① Household → ② Housing → ③ Assets & Utilities → ④ Livelihood & Land → ⑤ Members → ⑥ Review.
3. **Import `/import`** — Drop zone, privacy note ("processed on your device"), progress, **review-and-correct table** before scoring (never score unreviewed OCR data).
4. **Result `/result`** — Score numeral, status chip, threshold track, breakdown by category (bar + points), "What affects this score" list, exclusion-flag notice (if any), disclaimer, actions (Edit answers · Save PDF · Share image · Start over).
5. **About / Method `/method`** — Plain-language explanation of PMT, config version, last-updated date, sources.
6. **Privacy `/privacy`**, **404**, **Offline** page.

---

## 9. Component Library (frozen API)

All in `src/components/ui/`. Variants listed are the complete set.

| Component | Props (frozen) | Variants / States |
|---|---|---|
| `Button` | `variant`, `size`, `loading`, `icon`, `asChild` | `primary` (emerald-600 fill, white text), `secondary` (surface + line border), `ghost`, `link`; sizes `md` (48px), `lg` (56px); states hover / pressed / focus-visible / disabled / loading |
| `Field` | `label`, `hint`, `error`, `required` | Wraps any input; label above, hint below, error replaces hint with icon |
| `RadioCardGroup` | `name`, `options[{value,label,description?,icon?}]`, `columns` | Large tappable cards; selected = emerald border 2px + emerald-100 bg + check icon |
| `CheckboxCardGroup` | same as above, multi-select | Used for asset lists |
| `NumberStepper` | `min`, `max`, `step`, `value` | − / + 48px buttons, centered numeral |
| `Select` | native `<select>` styled | Prefer native on mobile for accessibility |
| `StepProgress` | `steps`, `current` | Dots + label on mobile; labeled rail on md+ |
| `Card` | `tone`, `padding` | `default`, `tinted`, `elevated` |
| `ScoreDisplay` | `score`, `threshold`, `max`, `status` | Numeral + chip + **ThresholdTrack** |
| `ThresholdTrack` | `value`, `threshold`, `max`, `margin` | 12px rounded track, filled to value, vertical gold tick at threshold, label above tick |
| `BreakdownList` | `items[{label,points,max}]` | Row = label, mini bar, points (tabular) |
| `Callout` | `tone: info|warn|risk|ok`, `title` | Icon + text; always has `role="note"` |
| `Disclaimer` | `compact` | Fixed copy from i18n `common.disclaimer`; **must appear on every result view and export** |
| `Dropzone` | `accept`, `onFiles`, `busy` | Dashed border, keyboard-operable, `aria-live` status |
| `Accordion` | `items` | FAQ; single-open |
| `Toast` | `tone` | Bottom on mobile, top-right on desktop; max 1 visible |
| `LocaleToggle` / `ThemeToggle` | — | Segmented pill; persisted in localStorage (wrapped in try/catch) |

State styling rules:
- **Focus-visible:** 3px ring `--emerald-500` @ 40% + 2px offset. Never remove outlines.
- **Error:** border `--risk`, message below with icon, announced via `aria-describedby` + `aria-live="polite"`.
- **Disabled:** 50% opacity + `cursor-not-allowed`, still readable.
- **Loading:** skeleton shimmer (static under reduced motion), never spinners longer than 3s without text.

---

## 10. Score Result — Visual Spec (the hero moment)

```
┌──────────────────────────────────────────┐
│  আপনার আনুমানিক স্কোর   [● সীমার মধ্যে]   │  ← chip uses semantic state
│                                          │
│        ৭৮২                                │  ← --fs-score, ink-950, tabular
│        ━━━━ (gold hairline 48×2)          │
│  ▕███████████████████░░░░│░░░░░▏          │  ← ThresholdTrack, tick = threshold
│                       সীমা ৮৬০            │
│                                          │
│  কীসে স্কোর হয়েছে  (Breakdown)           │
│  বাসস্থান   ▇▇▇▇░  ১৮০                    │
│  সম্পদ      ▇▇░░░   ৯০                    │
│  ...                                      │
│  [ উত্তর সম্পাদনা ]   [ PDF সংরক্ষণ ]      │
│  ⚠ এটি অনুমান; অফিসিয়াল ফলাফল নয়।         │
└──────────────────────────────────────────┘
```

- Result card = `--shadow-3`, radius `--r-sheet`, padding `--sp-6`.
- The status chip copy (bn): *সীমার মধ্যে* / *সীমার কাছাকাছি* / *সীমার বেশি*. Never use words like "rejected", "failed", "বাতিল".
- Always show *which version of the scoring config* produced the number (`config v0.x · updated YYYY-MM-DD`) in small text.
- When running on placeholder weights, show the persistent **Calibration banner** (`Callout tone="warn"`): "ডেমো ক্যালিব্রেশন — অফিসিয়াল সূত্র যুক্ত হয়নি।" (see PRD §7.4).

---

## 11. Content & Tone

- Bangla: simple, polite (আপনি), no bureaucratic jargon. Explain "PMT" once as *প্রক্সি মিনস টেস্ট (আর্থসামাজিক অবস্থা নির্ণয়ের পদ্ধতি)*.
- English: plain, short sentences, grade ≤ 8.
- Buttons are verbs ("স্কোর দেখুন", not "সাবমিট").
- Never promise eligibility. Use "আনুমানিক", "ইঙ্গিত", "indicative".

---

## 12. Accessibility Checklist (must pass before merge)

- [ ] Fully keyboard-operable; logical tab order; visible focus
- [ ] Labels bound to inputs; errors programmatically associated
- [ ] Landmarks (`header/main/nav/footer`), one `h1` per page
- [ ] `lang="bn"` / `lang="en"` set on `<html>` and switched with locale; mixed-language spans marked
- [ ] Color contrast per §2.4; state never by color alone
- [ ] Score announced via `aria-live="polite"`: "আপনার আনুমানিক স্কোর ৭৮২, সীমা ৮৬০, সীমার মধ্যে"
- [ ] Reduced-motion and dark-mode both verified
- [ ] Works with 200% zoom and Android TalkBack basic navigation

---

## 13. Tailwind Mapping (reference — put in `tailwind.config.ts` / `@theme`)

```css
/* src/styles/tokens.css — canonical */
:root {
  --paper:#FAF8F3; --surface:#FFFFFF; --surface-2:#F3F0E8; --line:#E4DFD3;
  --ink-950:#08140F; --ink-900:#0E2219; --ink-700:#24433A; --ink-500:#5B7A6F; --ink-300:#A9BDB5;
  --emerald-700:#0B6B4D; --emerald-600:#0F7B5A; --emerald-500:#15946C; --emerald-100:#D8F0E6;
  --gold-500:#C9A24B; --gold-100:#F6EBCB;
  --ok:#0F7B5A; --ok-bg:#E3F5EC; --warn:#8A5A0B; --warn-bg:#FBF0D9;
  --risk:#A3303F; --risk-bg:#FBE4E7; --info:#245C86; --info-bg:#E2EEF7;
  --r-input:12px; --r-card:20px; --r-sheet:28px; --r-pill:999px;
  --dur-fast:150ms; --dur-base:250ms; --dur-slow:450ms; --ease-out:cubic-bezier(.2,.8,.2,1);
  --shadow-1:0 1px 2px rgb(14 34 25/.06);
  --shadow-2:0 1px 2px rgb(14 34 25/.04),0 8px 24px -8px rgb(14 34 25/.12);
  --shadow-3:0 2px 4px rgb(14 34 25/.04),0 24px 48px -16px rgb(14 34 25/.20);
}
:root[data-theme="dark"] {
  --paper:#0A1411; --surface:#101D18; --surface-2:#16261F; --line:#243830;
  --ink-950:#F4F7F5; --ink-900:#E6EEEA; --ink-700:#B9CCC4; --ink-500:#86A196; --ink-300:#4C6A5F;
  --emerald-700:#2FBF8F; --emerald-600:#25A97D; --emerald-500:#1E9068; --emerald-100:#12362A;
  --gold-500:#D8B45E; --gold-100:#2D2610;
}
@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast:1ms; --dur-base:1ms; --dur-slow:1ms; }
}
```

Tailwind theme keys to expose: `colors.paper/surface/surface-2/line/ink/emerald/gold/ok/warn/risk/info`, `borderRadius.input/card/sheet`, `boxShadow.1/2/3`, `fontFamily.sans (Hind Siliguri, Inter)`, `transitionDuration.fast/base/slow`.

---

## 14. Do / Don't

| Do | Don't |
|---|---|
| Use tokens and existing components | Add new hex values, gradients, or fonts |
| Keep one primary action per screen | Add multiple filled buttons side by side |
| Show gold once per view as a hairline | Use gold for buttons, backgrounds or text |
| Explain every number with a label | Show raw scores without threshold context |
| Keep copy in i18n files | Hard-code Bangla/English strings |
| Respect reduced-motion | Add decorative animation |
| Lazy-load PDF/OCR libs | Ship pdf.js/tesseract in the main bundle |

---

## 15. Review Checklist for Agents (paste into PR description)

```
[ ] Read design.md §0 and followed the Agent Contract
[ ] No raw hex / off-scale spacing (check:tokens passes)
[ ] No existing token or component prop changed (additive only)
[ ] bn + en strings added; both render without overflow at 320px
[ ] Light + dark verified; reduced-motion verified
[ ] Lighthouse mobile: Perf ≥ 90, A11y ≥ 95, Best-practices ≥ 95
[ ] Disclaimer present on result and exports
[ ] Changelog row added if anything was added
```

---

## 16. Changelog

| Version | Date | Change | By |
|---|---|---|---|
| 1.0.0 | 2026-12-15 | Initial locked design system | Initial author |
| 1.0.1 | 2026-12-15 | Added `--on-primary` token for accessible primary-button foreground in light/dark themes | Copilot |
