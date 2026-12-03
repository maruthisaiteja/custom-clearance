# Design System & 4-Skill Elevation Plan — EasyWay Customs Hyderabad

## 1. Skill Diagnostic Synthesis
Audited the live build (`http://127.0.0.1:4173/`) through all four reference frameworks:
- **`impeccable` (`distill`, `critique`, `polish`, `delight`):** Identified text density and high working-memory load inside Trust (5 simultaneous testimonial boxes), Operations Hub (4 multi-line cards + 6 boxes + 5 vertical milestone paragraphs), Process (extra photo overlay box covering mobile imagery), Team (3rd subtitle line + mismatched portrait lighting), FAQ (10 open items at once), and Contact (11 visible inputs + developer CRM checkbox).
- **`ui-ux-pro-max`:** Flagged static tracking without route map visualization, recommended progressive disclosure for complex trade workflows, balanced heading line measures, and clean real-time telemetry state labeling.
- **`make-interfaces-feel-better`:** Applied concentric border-radius math (`outer = inner + padding`), `1px` neutral image outlines (`oklch(0 0 0 / 0.1)` light / `oklch(1 0 0 / 0.1)` dark), layered `--shadow-border` depth instead of conflicting dashed/solid borders, contextual icon spring transitions (`bounce: 0`, `scale(0.25)->1`, `blur(4px)->0`), tactile `scale(0.96)` press feedback, and `scroll-margin-top` anchor offsets.
- **`frontend-design`:** Enforced strict copy minimalism (12–16 word service descriptions, single primary Hero pill CTA without competing arrow text links), unified photographic mood across leadership cards, and removal of developer implementation chrome from customer-facing forms.

## 2. Visual System Tokens
- **Canvas & Surfaces:** Root `#f7f7f2`, Soft `#fbfaf9`, Pure White `#ffffff`, Dark Surface `#000000`, Elevated Dark Card `#141414`.
- **Typography:** `Manrope` (headings, `-0.05em` tracking, `text-wrap: balance`) + `Geist` (body, tabular numerals `tabular-nums`, `text-wrap: pretty`).
- **Elevation:** Layered shadow tokens (`--shadow-card`, `--shadow-card-hover`) + uniform `1px dashed #dcdad4` exclusively on ConsultPro Service cards; crisp solid hairline borders reserved for structural dividers and form controls.
- **Concentric Radii:** `20px` outer containers with `12px` inner cards (`p-2`), `15px` service cards, `150px` primary pill CTAs (`44px` inner badge).

## 3. Targeted Upgrades
1. **Navbar & Scroll Anchor Precision:** Single-line clean `EasyWay` brand mark, 5 concise links (`Services`, `Industries`, `Process`, `Operations`, `FAQ`), language selector, and `Client Portal` pill; `scroll-mt-[84px]` on all anchored sections so fixed nav never clips section `<h2>` headings.
2. **Hero Restraint:** Remove competing `Track Live Cargo →` secondary link; keep ConsultPro's exact 1 primary white pill CTA (`Request Customs Quote ↗`) + `01 / 02 / 03` slide rail.
3. **Trust & Client Endorsement Spotlight:** Keep ConsultPro's exact 3 metric cards (`99%`, `20K+`, `15+`), and condense the 5 cramped quote cards into a **calm 1-at-a-time Client Spotlight carousel (`← 01 / 05 →`)** paired with sleek minimal partner pills.
4. **Services Copy Distill:** Tighten all 6 service descriptions to crisp 2-line ConsultPro length (~14 words) with consistent `1px dashed #dcdad4` borders.
5. **Process Clean Framing:** Remove dark overlay badge inside the consultation photo (`ProcessAccordionSection`); let each step expand to one concise 18-word sentence.
6. **Operations Hub — Interactive Visual Customs Command Center:**
   - **Visual Corridor Route Map + Horizontal 5-Stage Progress Stepper:** Animated SVG transit arc (`Origin ──▶ RGIA / ICD ──▶ Out-of-Charge`), compact tabular 4-key metrics, clickable horizontal stage chips disclosing details on demand (cutting 80% of static vertical text!).
   - **Interactive Duty & Clearance Turnaround Estimator (New Hook Feature):** Select HSN sector + Hyderabad station (`RGIA Air` / `ICD Sanathnagar` / `ICD Thimmapur`) + CIF value to compute estimated clearance window, BCD/SWS/IGST split visualization, required permits checklist, and 1-click **"Pre-fill Quote"** action.
   - **Real-Time Webhook & Zoho CRM Bridge:** Clean client-friendly status stream + expandable technical webhook inspector & live payload test dispatcher.
7. **Team Consistency:** Bright architectural corporate styling across all 3 cards + strict `Name - Role` single-line captions matching ConsultPro.
8. **Focused FAQ & ConsultPro Contact:** Display 5 curated FAQs per category tab with `"Show all 10"` toggle + compact 8-field dark Contact Portal (`#141414`) without raw developer checkboxes.
