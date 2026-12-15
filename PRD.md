# PRD — PMT Score Checker (পিএমটি স্কোর চেকার)

> **Version:** 1.0.0 · **Date:** 2026-12-15 · **Stack:** Next.js (App Router) + TypeScript
> **Companion:** `design.md` (locked visual system — read it before touching any UI)
> **Naming note:** The method is **PMT = Proxy Means Test** (not "MPT"). Use "PMT" everywhere in code, copy and URLs.

---

## 1. Summary

A fast, private, mobile-first web app that lets a Bangladeshi household estimate its **Proxy Means Test (PMT) score** — the score being used to select families for the government **Family Card** (ফ্যামিলি কার্ড) during the 2026 household census (ফ্যামিলি কার্ড শুমারি ২০২৬). The user answers the same PMT questions that appear on the DSS Family Card application form (manually, or by importing their application PDF), and the app returns an indicative score, the official threshold, a plain-language breakdown, and an unofficial-estimate disclaimer.

**Positioning:** independent, unofficial, privacy-first helper. It never claims to decide eligibility.

---

## 2. Background & Policy Facts

Verified from public reporting (dates as published). **The app must treat these as configuration, not constants** (see §7).

| Fact | Detail | Source |
|---|---|---|
| Programme | Family Card Programme launched on pilot basis **10 March 2026**; Tk 2,500/month to a household, issued in the name of the mother / female head | Daily Star; SSPS portal |
| Selection | Proxy Means Test scoring + door-to-door data collection by DSS staff; QR-coded card issued after selection | SSPS Family Card brief |
| Policy | *Family Card Implementation Policy, 2026* issued; contains a negative list of **8 exclusion categories** | Jagonews, Bangla Tribune |
| Score threshold | Gazette (20 Aug 2026) provides for BBS-run PMT; **score ≤ 860 initially considered eligible**, with allowance for regional risk/living-cost differences | Bangla Tribune |
| Exclusion #1 | Households scoring **above the government-set upper limit** are not eligible | Policy summaries |
| Other exclusions (partial) | Existing TCB Smart Family Card / Food-Friendly beneficiary, regular government employee or pensioner in the household, large commercial business, etc. — **load the full verified list from config, do not guess** | Jugantor, SSPS |
| Census | Household data collection began nationwide on **12 Oct 2026** under the *Family Card Data Collection Guideline, 2026* | Khoborsangjog |

### ⚠ Critical open issue — the formula is not public
No source reviewed publishes the **PMT indicator weights / formula**. Also, one report describes scores "out of 100" while the gazette threshold is **860**, so the score scale is unconfirmed. Therefore:

- The scoring engine must be **data-driven** (config file), versioned, and swappable without code changes.
- Until the official formula is obtained (BBS / DSS publication, RTI request, or a verified source), the app ships in **"Demo Calibration" mode** with a visible banner and every result labeled *indicative*.
- **No agent may invent weights and present them as official.** Placeholder weights must live only in `scoring/configs/demo-uncalibrated.json` and carry `"official": false`.

---

## 3. Goals / Non-Goals

### Goals
1. Let a user get an indicative PMT score in **< 3 minutes** on a mid-range Android phone.
2. Mirror the **official Family Card form's PMT section** so answers map 1-to-1.
3. Be **Bangla-first** with English toggle; accessible to low-literacy and elderly users.
4. **Zero data collection**: everything computed in the browser; no accounts.
5. Make the scoring rules **transparent** (show the breakdown and config version).
6. Be maintainable by **multiple AI agents** without style or logic drift (see §15).

### Non-Goals
- Not an official eligibility decision, not a DSS/BBS/government product, no government branding.
- No collection or storage of names, NID numbers, birth registration numbers, phone numbers or photos.
- No application submission, no card status tracking (v1).
- No server-side database (v1).

---

## 4. Users

| Persona | Needs |
|---|---|
| **Rural female household head** (primary) | Bangla, large touch targets, minimal typing, phone-only |
| **Family member / helper** | Quick re-run with changed answers ("what if we…") |
| **Union digital centre / local volunteer** | Check many households quickly; clear reset between users |
| **Journalist / researcher** | Method transparency, config version, exportable breakdown |

---

## 5. Input Analysis — the two sample PDFs

Both samples are **DSS "পরিবার কার্ড আবেদনপত্র"** (Family Card application), 5–6 pages: applicant info → permanent & survey address → bank/MFS → **PMT block** → extra-allowance info → per-member table → money usage → data-entry user.

**Findings that shape requirements**
1. Only the **PMT block (page 2–3) and per-member rows** feed scoring. Applicant name, NID, birth-registration numbers, mobile, bank branch, photos, and data-entry-user details are **personal data and must never be read into app state or storage**.
2. The PDFs are text-based but use a **legacy Bangla font encoding**: extracted text comes out with missing/garbled conjuncts (e.g., "ব্যবহার" → "ববহার"). Direct `pdf.js` text extraction is therefore **unreliable for matching Bangla option labels**. → Import must use **anchor-based fuzzy matching** and/or **OCR (Tesseract `ben`) on rasterized pages**, then **always land on a review-and-correct screen**.
3. Both files share an identical template, so a **template-anchored parser** (known field order + page positions) is feasible and the most robust option.
4. Fields are **categorical with fixed option sets** — ideal for a form wizard with card-style radio/checkbox inputs.
5. Because the import is fragile, **manual entry is the primary path; PDF import is a convenience**.

### 5.1 PMT fields observed (the form schema in §8 derives from this)
Household-level (as printed on the form): household size · number of children · age bracket of household head · head's education (highest class) · spouse's education · any member working as agricultural / non-agricultural labourer · total land owned · remittance received from abroad (last 2 yrs) · main wall material of the house · separate dining room · separate kitchen · drinking-water source · toilet type · assets owned (multi-select: bed, electric fan, mobile phone, almirah/wardrobe/showcase/dressing table, …) · roof material · number of rooms · location (union/village vs. other) · floor material · main cooking fuel · electricity source · land/house ownership type · ethnic-minority household · LPG use (kg/month) · diesel use in farming (kg/month).
Extras (informational, **not scored unless the config says so**): numbers of male / female / hijra members, members abroad, mobile-banking account type, prior DSS training/benefit.
Member-level: age, sex, relationship, education, occupation/livelihood, estimated annual income, government job (Y/N), disability, student status, literacy, health status, social-safety-net coverage.

> The option lists in §8 were read from the sample PDFs and **must be verified against the official form** and the official option codes before release (see Open Questions).

---

## 6. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Multi-step **wizard** (6 steps) with progress, back/next, and per-step validation | P0 |
| FR-2 | All PMT inputs from §8 rendered as accessible card-style radios/checkboxes/steppers | P0 |
| FR-3 | **Live score preview** (desktop side panel; mobile collapsible bar) updating as answers change | P1 |
| FR-4 | **Result page**: score, threshold, status (within / near / above), category breakdown, config version | P0 |
| FR-5 | **Exclusion-flag screen**: if any negative-list criterion is answered "yes", show a clear note *separately from the score* | P0 |
| FR-6 | **What-if**: edit one answer from the result page and see the delta | P1 |
| FR-7 | **Bangla / English** toggle, Bangla default; Bangla/Latin digit toggle | P0 |
| FR-8 | **Light / dark** theme, follows system by default | P1 |
| FR-9 | **Import PDF** (client-side): upload → parse/OCR → review table → confirm → score | P1 |
| FR-10 | **Save result** as PDF/PNG (disclaimer included, no personal identifiers) | P1 |
| FR-11 | **Autosave draft** in `sessionStorage` (cleared on "Start over" / tab close); no cross-session persistence by default | P1 |
| FR-12 | **Method page**: plain-language PMT explanation, config version/date, sources, known limitations | P0 |
| FR-13 | **PWA**: installable, offline-capable after first load | P2 |
| FR-14 | **Regional adjustment**: optional division/district selector applied only if the loaded config defines adjustments | P2 |
| FR-15 | **Kiosk mode** (`/check?kiosk=1`): auto-reset after result for shared devices | P2 |
| FR-16 | Config **hot-swap** by shipping a new JSON file; UI reads labels from it | P0 |

---

## 7. Scoring Engine Specification

### 7.1 Principles
- **Pure functions, zero UI imports**: `score(input, config) → ScoreResult`. Lives in `src/lib/scoring/`.
- **Deterministic & unit-tested** with golden fixtures (§12).
- **Config-driven**: indicators, options, points, threshold, margins, exclusion rules all come from JSON validated with Zod.
- **Explainable**: every point is traceable to `{indicatorId, optionId, points}`.

### 7.2 Config schema (TypeScript / Zod)
```ts
type ScoringConfig = {
  id: string;                 // "demo-uncalibrated" | "bbs-2026-official"
  version: string;            // semver
  official: boolean;          // false => show Calibration banner
  updatedAt: string;          // ISO date
  source: { title: string; url?: string; note?: string };
  scale: { min: number; max: number };      // UNCONFIRMED: 0–100 vs 860-style
  threshold: { value: number; comparator: "lte" | "lt"; nearMarginPct: number };
  regional?: { key: "division" | "district"; adjustments: Record<string, number> };
  categories: { id: string; labelKey: string }[];
  indicators: Indicator[];
  exclusions: ExclusionRule[];              // evaluated separately from score
};

type Indicator = {
  id: string;                  // e.g. "wall_material"
  categoryId: string;
  type: "single" | "multi" | "number" | "bracket";
  labelKey: string;            // i18n key
  options?: { id: string; labelKey: string; points: number }[];
  brackets?: { min: number; max: number | null; points: number }[];  // for numbers
  multiMode?: "sum" | "max";   // for assets
  cap?: number;                // optional per-indicator cap
  required: boolean;
};

type ExclusionRule = { id: string; labelKey: string; check: { field: string; equals: unknown } | { expr: string } };
```

### 7.3 Output
```ts
type ScoreResult = {
  total: number;
  threshold: number;
  status: "within" | "near" | "above";
  byCategory: { id: string; points: number; max: number }[];
  lines: { indicatorId: string; optionId?: string; points: number }[];
  exclusions: { id: string; triggered: boolean }[];
  config: { id: string; version: string; official: boolean; updatedAt: string };
};
```
`status`: `within` if total ≤ threshold and not in the near margin; `near` if within `nearMarginPct` of the threshold; else `above`. **Direction of "poorer = lower or higher score" is defined by config** (`scale` + `comparator`); do not assume it in UI code.

### 7.4 Demo Calibration mode
- File: `src/lib/scoring/configs/demo-uncalibrated.json` — `official:false`.
- UI shows persistent `Callout tone="warn"` on wizard + result + exports: *"ডেমো ক্যালিব্রেশন: অফিসিয়াল PMT সূত্র যুক্ত হয়নি; ফলাফল কেবল প্রদর্শনের জন্য।"*
- When an official config is added (`bbs-2026-official.json`, `official:true`), the banner disappears automatically; **no code change**.

### 7.5 Acceptance for the engine
- 100% branch coverage on `src/lib/scoring`.
- Config validation failure → app refuses to score and shows a maintenance message (never a wrong number).
- Property test: changing an answer only changes that indicator's line (no hidden coupling).

---

## 8. Form Schema (v1) — mirrors the Family Card PMT block

IDs are stable API; labels live in i18n. Option IDs below are the **observed** values; extend, never rename.

| # | `id` | Type | Options / rule |
|---|---|---|---|
| 1 | `hh_size` | number | 1–20 |
| 2 | `hh_children` | number | 0–`hh_size` |
| 3 | `head_age_band` | single | `<18`, `18-40`, `41-60`, `60+` |
| 4 | `head_edu` | single | `none`, `class_1_5`, `class_6_12`, `above_12` (verify exact official bands) |
| 5 | `spouse_edu` | single | same set + `no_spouse` |
| 6 | `labour_type` | single | `agri_labour`, `non_agri_labour`, `none` |
| 7 | `land_owned` | single | `none`, `lt_0_5_acre`, `0_5_to_1`, `gt_1` (verify bands) |
| 8 | `remittance_2y` | boolean | yes / no |
| 9 | `wall_material` | single | `mud`, `tin_bamboo_wood_mixed`, `brick_cement`, … |
| 10 | `floor_material` | single | `mud`, `brick_cement`, … |
| 11 | `roof_material` | single | `tin_wood`, `concrete`, `straw_leaf`, … |
| 12 | `rooms_count` | number | 1–10 |
| 13 | `separate_dining` | boolean | |
| 14 | `separate_kitchen` | boolean | |
| 15 | `water_source` | single | `tubewell`, `tap`, `other` |
| 16 | `toilet_type` | single | `pit_hole`, `sanitary`, `open`, … |
| 17 | `assets` | multi | `bed`, `electric_fan`, `mobile_phone`, `almirah_wardrobe_showcase_dressing_table`, … (add TV, fridge, motorcycle etc. **only if present on the official form**) |
| 18 | `location_type` | single | `union_village`, `upazila_town`, `city_corporation`, … |
| 19 | `cooking_fuel` | single | `straw_leaf_husk`, `wood`, `lpg`, `electric`, … |
| 20 | `lpg_kg_month` | number | 0–50 |
| 21 | `electricity_source` | single | `national_grid`, `solar`, `none` |
| 22 | `tenure_type` | single | `owned`, `khas_govt_land`, `free_rent`, `rented` |
| 23 | `ethnic_minority` | boolean | |
| 24 | `diesel_kg_month` | number | 0–200 |

**Members step (⑤)** — repeatable rows: `age`, `sex`, `education`, `occupation`, `annual_income_bdt`, `govt_employee` (feeds exclusion), `disability`, `student`. No names/IDs. Default to "quick mode" asking only the fields used by the active config (`config.indicators` marks which member fields are required).

**Informational (never scored unless config says so):** `members_male`, `members_female`, `members_third_gender`, `members_abroad`, `mobile_banking_type`, `prior_dss_benefit`.

Validation: Zod schema generated from the same field definitions; cross-field rules (children ≤ size, members rows ≤ size).

---

## 9. UX Flows

1. **Manual:** Landing → Wizard ①–⑥ → Result → (Edit / Save / Start over).
2. **Import:** Landing → Import → upload → *privacy notice* → parse (progress) → **Review table** (each detected field with confidence badge; low-confidence rows highlighted, must be confirmed) → Wizard ⑥ Review → Result.
3. **What-if:** Result → tap an answer → inline editor → delta chip (`+40` / `−25`).
4. **Reset:** "Start over" clears `sessionStorage`; kiosk mode does it automatically.

Empty/error states: unsupported file, scanned/blank PDF, OCR low confidence, config invalid, offline-before-first-load.

---

## 10. Non-Functional Requirements

| Area | Requirement |
|---|---|
| **Privacy** | 100% client-side compute; no analytics that capture answers; no cookies other than locale/theme; no PII fields; uploaded PDFs never leave the device; strip identifiers immediately after parsing; strict CSP; `Referrer-Policy: no-referrer` |
| **Performance** | LCP < 2.5s (4G, mid Android); CLS < 0.1; landing JS < 150 kB gz; pdf.js + tesseract + Bangla traineddata lazy-loaded on `/import` only; static export / ISR friendly |
| **Accessibility** | WCAG 2.2 AA (see `design.md` §12) |
| **i18n** | `next-intl`; `bn` default, `en`; locale-aware numbers; all copy in `messages/*.json` |
| **Responsive** | 320 px → 1440 px+; touch-first |
| **Browser support** | Last 2 versions of Chrome/Edge/Firefox/Safari + Android WebView/Chrome ≥ 100 (low-end devices) |
| **Reliability** | Works offline after first visit (PWA); graceful degradation when JS-heavy import is unavailable |
| **SEO / Share** | Bangla meta tags, OG image (no personal data), `robots` allow, sitemap |
| **Security** | No `dangerouslySetInnerHTML`; dependency audit in CI; SRI for any third-party asset |
| **Observability** | Privacy-safe error logging only (no payloads) — optional, off by default |

---

## 11. Technical Architecture

### 11.1 Stack
- **Next.js 15+ (App Router)**, React 19, **TypeScript strict**
- **Tailwind CSS** (theme mapped to `tokens.css`), **Radix UI primitives** for accessible behaviors, **Lucide** icons
- **React Hook Form + Zod** (forms/validation), **Zustand** (wizard state, in-memory + sessionStorage persist)
- **next-intl** (i18n), **next-themes** (theme)
- **Framer Motion** (sparingly; honor reduced motion) or CSS transitions only
- Import (lazy): **pdfjs-dist**, **tesseract.js** (`ben` + `eng`), optional **opencv.js not required**
- Export: **html-to-image** + **jsPDF** (or `@react-pdf/renderer`), all client-side
- Tests: **Vitest** (unit), **Testing Library**, **Playwright** (e2e + viewport matrix), **axe-core**
- Tooling: ESLint, Prettier, `scripts/check-tokens.mjs`, Husky + lint-staged

### 11.2 Repository layout
```
/
├─ PRD.md                      ← this file
├─ design.md                   ← locked design system
├─ AGENTS.md                   ← 15-line pointer: "read design.md + PRD.md §15" (symlink/copy as CLAUDE.md, .cursorrules, .github/copilot-instructions.md)
├─ messages/{bn,en}.json
├─ public/{manifest.webmanifest, icons/, tessdata/}
├─ scripts/check-tokens.mjs
└─ src/
   ├─ app/[locale]/(site)/{page.tsx, check/, import/, result/, method/, privacy/}
   ├─ components/ui/          ← frozen API (design.md §9)
   ├─ components/features/{wizard, result, import}/
   ├─ lib/scoring/            ← pure engine, NO UI imports
   │   ├─ engine.ts  schema.ts  types.ts
   │   └─ configs/{demo-uncalibrated.json, (bbs-2026-official.json when available)}
   ├─ lib/form/               ← field definitions → Zod + UI renderer
   ├─ lib/import/             ← pdf render, OCR, template parser, matcher
   ├─ lib/export/
   ├─ styles/{tokens.css, globals.css}
   └─ tests/{unit, e2e, fixtures}
```

### 11.3 Boundaries (to keep agents from colliding)
| Area | Owner rule |
|---|---|
| `src/lib/scoring/**` | Only touched by "scoring" tasks; requires tests + fixture update |
| `src/styles/**`, `src/components/ui/**` | Only touched by "design" tasks; additive; follows `design.md` |
| `src/lib/import/**` | Import tasks only; must preserve the PII-stripping step |
| `messages/**` | Any task, but add **both** `bn` and `en` keys |

### 11.4 Import pipeline (client-side)
1. `pdfjs` loads file → page count check (≤ 10).
2. Try text layer; **detect legacy-encoding corruption** (ratio of invalid Bangla conjunct patterns). If corrupted → rasterize pages 2–3 at 2× and run Tesseract `ben`.
3. **Template anchoring**: locate section header "পিএমটি তথ্য" and field labels by fuzzy match (Levenshtein ≤ 2 after Bangla normalization); read value to the right/below.
4. Map raw strings → option IDs via a normalization dictionary (`lib/import/dictionary.ts`) with confidence score.
5. **Strip identifiers** (everything outside the PMT block and member non-identifying fields).
6. Output `Partial<PmtInput>` + per-field confidence → **Review screen** (mandatory).

---

## 12. Testing Strategy

- **Unit:** engine (all indicator types, caps, multi-select, brackets, near-margin, exclusions), Zod schema, importer normalizer.
- **Golden fixtures** (below) — *answers only, no personal data* — expected totals filled in **only after an official or verified config exists**; until then the fixtures assert determinism and breakdown structure.
- **E2E (Playwright):** full wizard on 360×740, 768×1024, 1440×900; bn/en; light/dark; import happy path with sample PDF; offline reload.
- **A11y:** axe on every route; keyboard-only run-through.
- **Visual regression:** screenshots of landing, wizard step, result (within/near/above) at 3 viewports — baseline stored; changes need human approval.

### Fixtures (derived from the two sample forms; identifiers removed)
```jsonc
// fixture-A (5 members)
{ "hh_size":5, "hh_children":3, "head_age_band":"18-40", "head_edu":"class_1_5", "spouse_edu":"class_1_5",
  "labour_type":"agri_labour", "land_owned":"none", "remittance_2y":false,
  "wall_material":"mud", "floor_material":"mud", "roof_material":"tin_wood", "rooms_count":1,
  "separate_dining":false, "separate_kitchen":true, "water_source":"tubewell", "toilet_type":"pit_hole",
  "assets":["bed","electric_fan","mobile_phone","almirah_wardrobe_showcase_dressing_table"],
  "location_type":"union_village", "cooking_fuel":"straw_leaf_husk", "lpg_kg_month":0,
  "electricity_source":"national_grid", "tenure_type":"khas_govt_land", "ethnic_minority":false, "diesel_kg_month":0 }

// fixture-B (6 members)
{ "hh_size":6, "hh_children":4, "head_age_band":"18-40", "head_edu":"class_6_12", "spouse_edu":"none",
  "labour_type":"agri_labour", "land_owned":"none", "remittance_2y":false,
  "wall_material":"tin_bamboo_wood_mixed", "floor_material":"mud", "roof_material":"tin_wood", "rooms_count":1,
  "separate_dining":false, "separate_kitchen":true, "water_source":"tubewell", "toilet_type":"pit_hole",
  "assets":["electric_fan","bed","almirah_wardrobe_showcase_dressing_table","mobile_phone"],
  "location_type":"union_village", "cooking_fuel":"straw_leaf_husk", "lpg_kg_month":0,
  "electricity_source":"national_grid", "tenure_type":"free_rent", "ethnic_minority":false, "diesel_kg_month":0 }
```
Do **not** add names, NIDs, phone numbers, addresses or birth-registration numbers from the PDFs to the repo, fixtures, logs or screenshots.

---

## 13. Legal, Ethics & Disclaimer

- **Mandatory disclaimer (bn + en)** on every result, export, share image, and the footer: *"এটি একটি স্বাধীন, অননুমোদিত আনুমানিক হিসাব। সরকারি তালিকাভুক্তি বা যোগ্যতার সিদ্ধান্ত কেবল সমাজসেবা অধিদপ্তর/সংশ্লিষ্ট কর্তৃপক্ষ দেবে।"*
- No government logos, seals, colors-as-impersonation, or wording suggesting official status.
- Show **config source, version, and date** so claims are checkable.
- Avoid stigmatizing language; no "rejected/failed".
- Anti-fraud: add a notice that **the Family Card is free of charge and no one should be paid to "increase" a score**; never provide guidance on how to misreport answers to lower a score. The what-if feature is for understanding the method, and its copy must say answers must reflect the household's real situation.
- Privacy policy page describing zero-collection behavior; GDPR-style principles even though not required.

---

## 14. Milestones

| M | Scope | Exit criteria |
|---|---|---|
| **M0 — Foundations** | Next.js setup, tokens.css, Tailwind theme, fonts, i18n, theme toggle, CI, `check:tokens`, AGENTS.md | Lint/test/build green; landing skeleton at 4 viewports |
| **M1 — Engine** | Config schema, engine, demo config, unit tests, fixtures | 100% coverage; deterministic outputs |
| **M2 — Wizard** | Form definitions → UI, validation, autosave, live preview | E2E manual path passes bn/en |
| **M3 — Result** | ScoreDisplay, ThresholdTrack, breakdown, exclusions, what-if, disclaimer, calibration banner | Visual baselines approved |
| **M4 — Import** | PDF/OCR pipeline, review table, PII strip | Both sample PDFs import ≥ 90% fields correctly after review |
| **M5 — Polish** | Export PDF/PNG, PWA, method/privacy pages, SEO, perf & a11y budgets | Lighthouse targets met |
| **M6 — Official calibration** | Add verified `bbs-2026-official.json`, remove banner, update fixtures' expected totals | Reviewed by a domain expert/official source |

---

## 15. Multi-Agent Working Agreement

Create `AGENTS.md` at repo root (and copy/symlink to `CLAUDE.md`, `.cursorrules`, `.github/copilot-instructions.md`, `GEMINI.md`) containing:

```
1. Read design.md §0 and PRD.md §11.3, §15 before any change.
2. Tokens only. Additive changes only. Never alter existing tokens/props/logic.
3. UI task? Don't touch src/lib/scoring. Scoring task? Don't touch src/components or styles.
4. Add bn + en i18n keys for every string.
5. Never put personal data from sample PDFs into the repo.
6. Never present placeholder weights as official.
7. Run: npm run lint && npm run check:tokens && npm run test before finishing.
8. Small PRs; one concern each; update design.md changelog if you add tokens/variants.
```

**Definition of Done (any task):** tests pass · lint/tokens pass · a11y checks pass · bn+en strings present · 320px and 1440px verified · light/dark verified · no regressions in visual baselines · docs/changelog updated.

**Conventions:** TypeScript strict, no `any`; functional components; file names kebab-case; component names PascalCase; commits follow Conventional Commits; feature flags via `src/lib/flags.ts`.

---

## 16. Open Questions (need a human / official source)

1. **Official PMT formula & weights** (BBS 2022 database / DSS 2026 census) — where can they be lawfully obtained? Blocks M6.
2. **Score scale**: 860-style threshold vs. "out of 100" reporting — which applies to the census score, and is higher = poorer or wealthier?
3. **Regional adjustments** mentioned in the gazette — values per division/district?
4. Complete, verified **list of 8 exclusion categories** and their exact wording.
5. Exact **option bands/codes** on the official form (education, land, location, assets).
6. Does the member-level data (income, occupation) enter the PMT, or only household-level answers?
7. Legal comfort for publishing an estimator — consider a quick review by a local lawyer / DSS liaison.
8. Domain & hosting (Vercel / Cloudflare Pages / Firebase Hosting) and app name in Bangla/English.

---

## 17. Sources (checked 2026-12-15)

- Bangla Tribune — Family Card gazette: threshold ≤ 860 and regional allowance — https://www.banglatribune.com/national/974750/
- Bangla Tribune — Family Card Implementation Policy, who gets / doesn't — https://www.banglatribune.com/national/965712/
- Jagonews24 — Policy issued, 8 categories excluded — https://www.jagonews24.com/en/national/news/95638
- Jugantor / Ittefaq / Deshrupantor — exclusion list coverage — https://www.jugantor.com/national/1147323 · https://www.ittefaq.com.bd/815403/
- Khoborsangjog — census start 12 Oct 2026, data-collection guideline — https://www.khoborsangjog.com/126936
- Social Security Policy Support (SSPS) — Family Card brief — https://socialprotection.gov.bd/2026/03/family-card/
- The Daily Star — pilot and PMT selection — https://online-d11.thedailystar.net/news/bangladesh/news/govt-aims-gradually-issue-2cr-family-cards-4114296
- Prothom Alo (English) — PMT is score-based out of 100; census naming — https://en.prothomalo.com/amp/story/bangladesh/xjgtip28i8
- TBS News — flaws & confusion over PMT threshold — https://www.tbsnews.net/bangladesh/citizens-platform-finds-flaws-family-card-farmers-card-beneficiary-selection-1442971
