# Design System Master File — SQL Quest (Neo-Brutalism Edition)

**Project:** SQL Quest
**Style:** Neo-Brutalism (Zine Arcade — Original Palette)
**Updated:** 2026-12-25

---

## Global Rules

### Color Palette (Original — Distinct from Yellow/Cyan References)

| Role | Light Mode | Dark Mode | CSS Variable |
|---|---|---|---|
| Background Canvas | `#F6F2E6` (Warm Bone Paper + Blueprint Grid) | `#12151E` (Matte Graphite + Blueprint Grid) | `--color-background` |
| Ink / Foreground | `#141414` (Jet Ink) | `#F6F2E6` (Warm Bone Ink) | `--color-foreground` |
| Surface / Card | `#FFFFFF` | `#1B1F2E` | `--color-card` |
| Panel / Muted | `#ECE6D4` | `#24293D` | `--color-panel` |
| Muted Text | `#424242` | `#C7CEE0` | `--color-muted-foreground` |
| Brutalist Border | `#141414` (`3px solid`) | `#F4F0E6` (`2.5px solid`) | `--color-border` |
| Hard Shadow | `#141414` (`0 blur offset`) | `#05070B` / `#B8F229` | `--color-shadow` |
| Primary Brand | `#6D28D9` (Electric Violet) | `#A78BFA` (Electric Lavender) | `--color-primary` |
| Accent CTA | `#B8F229` (Acid Lime Punch, `#141414` text) | `#B8F229` (`#12151E` text) | `--color-accent` |
| Secondary Pop | `#FF5E7E` (Coral Flamingo, `#141414` text) | `#FF6B8B` (`#12151E` text) | `--color-coral` |
| Reward / Star | `#FF9F1C` (Tangerine Gold) | `#FFB703` | `--color-gold` |

### Typography
- **Display / Headings:** `Space Grotesk` (700) — tight tracking, bold geometric zine headers
- **Body / UI:** `Public Sans` (500–800) — sharp, crisp readability at all sizes
- **SQL & Data:** `JetBrains Mono` (500–700)

### Signature Neo-Brutalist Geometry & Motion
- **Sharp Corners:** `4px–8px` (`rounded-md` / `rounded-lg`) — NO bubbly 24px pillows, NO floating pill navbars
- **Hard Offset Shadows:** `4px 4px 0px` for buttons/badges, `6px 6px 0px` for cards, `8px 8px 0px` for stage/modals — **0px blur**
- **Mechanical Tactile Press:** Buttons snap `translate(3px, 3px)` into their shadow in `90ms`
- **Accessibility:** WCAG >= 4.5:1 contrast in both Light and Dark mode, visible focus outlines, `prefers-reduced-motion` respected, >= 44px mobile touch targets, zero emoji icons (Lucide SVG only).
