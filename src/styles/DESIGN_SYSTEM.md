# PropInvest Design System — Developer Rules

## TL;DR

> **Every visual decision must trace back to a token. If you can't point to a line in `themes/_default.scss`, you are creating CSS drift.**

---

## File Responsibilities

| File | Owns | Never contains |
|---|---|---|
| `themes/_default.scss` | All `--pi-*` CSS custom property values | Any CSS rules |
| `themes/_whitelabel.scss` | Client-specific token overrides | Anything other than `:root` overrides |
| `_bootstrap.scss` | Bootstrap `$variable` overrides + `@import` | CSS rules, custom classes |
| `_utilities.scss` | Reusable single-purpose classes | Component-specific styles |
| `_components.scss` | Structural styles for named components | Token definitions, Bootstrap overrides |
| `index.scss` | Import order only | Any rules whatsoever |

---

## The 5 Hard Rules

### Rule 1 — No inline styles
```tsx
// BAD — colour is invisible to the design system, breaks white-label
<div style={{ color: '#1a3c6e', fontWeight: 700 }}>

// GOOD — tokens are applied, white-label works
<div className="text-primary fw-bold">
```

### Rule 2 — No one-off hex literals anywhere in SCSS
```scss
// BAD — drifts from the token, undetectable at code review
.my-thing { background: #1a4080; }

// GOOD — uses the token, automatically updated by white-label override
.my-thing { background: var(--pi-color-brand-800); }
```

### Rule 3 — Bootstrap utilities before custom classes
```tsx
// BAD — adding a custom class for something Bootstrap already provides
// (causes _utilities.scss bloat and inconsistency)
<p className="body-text">   // where .body-text just sets font-size

// GOOD — Bootstrap already has this
<p className="small text-muted">
```

### Rule 4 — A custom utility class requires 3+ usages to exist
Before adding to `_utilities.scss`, grep the codebase:
```bash
rg "my-new-class" src/
```
If fewer than 3 hits, keep the Bootstrap classes inline instead.

### Rule 5 — Never import styles inside a component file
```tsx
// BAD — component-scoped CSS breaks the single-source guarantee
import './PropertyCard.module.css';

// GOOD — all styles come from the global design system
// (component uses only Bootstrap utility classes + design system classes)
```

---

## Figma → Bootstrap Class Mapping

Use this table when translating a Figma design to JSX. **Never guess — always map through this table first.**

### Colour tokens

| Figma token | CSS custom prop | Bootstrap class | Never do |
|---|---|---|---|
| `color/brand/primary` | `var(--pi-color-brand-800)` | `text-primary` / `bg-primary` | `color: #1a3c6e` |
| `color/brand/secondary` | `var(--pi-color-brand-500)` | `text-secondary` / `bg-secondary` | `color: #2e7d9a` |
| `color/semantic/success` | `var(--pi-color-success)` | `text-success` / `bg-success` | `color: #2e7d4f` |
| `color/semantic/danger` | `var(--pi-color-danger)` | `text-danger` / `bg-danger` | `color: #c0392b` |
| `color/surface` | `var(--pi-color-surface)` | `bg-white` | `background: #fff` |
| `color/page-bg` | `var(--pi-color-bg)` | `bg-light` | `background: #f4f6f9` |

### Typography tokens

| Figma token | Bootstrap class | Notes |
|---|---|---|
| `type/heading/h1–h6` | `h1`–`h6` (element) or `fw-bold` | Let semantic HTML drive heading size |
| `type/weight/bold` | `fw-bold` | |
| `type/weight/semibold` | `fw-semibold` | |
| `type/size/small` | `small` or `fs-6` | |
| `type/size/overline` | `text-overline` (custom util) | 11px all-caps micro label |
| `type/color/muted` | `text-muted` | |
| `type/stat-value` | `text-stat` (custom util) | Large number display |

### Spacing tokens

Bootstrap uses a `$spacer` (= 1rem = 16px) multiplied scale:

| Figma spacing | `$spacer` × | Bootstrap class | Raw value |
|---|---|---|---|
| 4px | 0.25× | `p-1` / `m-1` / `gap-1` | `--pi-space-1` |
| 8px | 0.5× | `p-2` / `m-2` / `gap-2` | `--pi-space-2` |
| 12px | 0.75× | `p-3` on sm variant | `--pi-space-3` |
| 16px | 1× | `p-3` / `m-3` / `gap-3` | `--pi-space-4` |
| 24px | 1.5× | `p-4` / `m-4` / `gap-4` | `--pi-space-6` |
| 32px | 2× | `p-5` / `m-5` / `gap-5` | `--pi-space-8` |
| 48px | 3× | `py-5` on section | `--pi-space-12` |
| 64px | 4× | `.section-pad-lg` | `--pi-space-16` |

> Bootstrap's spacing scale is `0–5` where 3 = 1rem. "p-4" = 1.5rem = 24px.

### Border & radius tokens

| Figma token | Bootstrap class | Custom class | `--pi-*` var |
|---|---|---|---|
| `radius/small` | `rounded-1` | — | `--pi-radius-sm` |
| `radius/default` | `rounded` or `rounded-2` | — | `--pi-radius-md` |
| `radius/card` | `rounded-3` | — | `--pi-radius-lg` |
| `radius/modal` | `rounded-4` | — | `--pi-radius-xl` |
| `radius/pill` | `rounded-pill` | — | `--pi-radius-pill` |

### Shadow tokens

| Figma token | Bootstrap class | `--pi-*` var |
|---|---|---|
| `shadow/none` | (no class) | — |
| `shadow/card` | `shadow-sm` | `--pi-shadow-sm` |
| `shadow/panel` | `shadow` | `--pi-shadow-md` |
| `shadow/modal` | `shadow-lg` | `--pi-shadow-lg` |

---

## Good vs Bad — Real Examples

### Card component

```tsx
// ✅ GOOD — all visual decisions traceable to tokens
<div className="card border-0 shadow-sm card-hover rounded-3">
  <div className="card-body p-4">
    <h6 className="fw-bold text-dark mb-1">{title}</h6>
    <p className="small text-muted mb-3">{location}</p>
    <div className="metric-tile">
      <span className="fw-bold text-success">{returnRate}%</span>
    </div>
  </div>
</div>

// ❌ BAD — 4 design system violations in one card
<div style={{ borderRadius: '10px', boxShadow: '0 2px 8px #00000015' }}>  // violation 1: inline style
  <div style={{ padding: '20px' }}>                                         // violation 2: inline style
    <h6 style={{ fontWeight: 700, color: '#0f1f35' }}>{title}</h6>         // violation 3: inline style + hex
    <div style={{ backgroundColor: '#f8f9fa', borderRadius: '6px' }}>      // violation 4: inline style + hex
      <span style={{ color: '#2e7d4f', fontWeight: 700 }}>{returnRate}%</span>
    </div>
  </div>
</div>
```

### Form field

```tsx
// ✅ GOOD — Bootstrap form classes, no inline overrides
<div className="mb-3">
  <label htmlFor="email" className="form-label fw-semibold">Email</label>
  <input id="email" type="email" className="form-control" />
  <div className="invalid-feedback">Enter a valid email.</div>
</div>

// ❌ BAD — mixing Bootstrap with ad-hoc styles
<div style={{ marginBottom: '12px' }}>
  <label style={{ fontSize: '14px', fontWeight: 600 }}>Email</label>
  <input type="email" className="form-control" style={{ borderColor: '#2e7d9a' }} />
  <span style={{ color: 'red', fontSize: '12px' }}>Enter a valid email.</span>
</div>
```

### Status badge

```tsx
// ✅ GOOD — semantic Bootstrap colour variant
<span className="badge bg-success">Open</span>
<span className="badge bg-secondary">Closed</span>

// ❌ BAD — hardcoded background defeats white-label
<span style={{ background: '#2e7d4f', color: '#fff', borderRadius: '4px', padding: '2px 8px' }}>
  Open
</span>
```

---

## White-Label Procedure

### Option A — Build-time rebrand (full colour change)

1. Duplicate `themes/_default.scss` → `themes/_clientname.scss`
2. Override only the tokens that differ
3. In `index.scss`, change:
   ```scss
   @import 'themes/default';   // ← change to:
   @import 'themes/clientname';
   ```
4. Run `npm run build` — the entire app rebrands

### Option B — Runtime rebrand (no rebuild needed)

Inject a `<style>` tag with CSS custom property overrides. This works because CSS custom properties cascade at runtime:

```tsx
// In index.html or a theme loader component
const clientTheme = {
  '--pi-color-brand-800': '#1b4332',   // client primary
  '--pi-color-brand-500': '#52b788',   // client accent
  '--pi-font-family':     '"DM Sans", system-ui, sans-serif',
};

Object.entries(clientTheme).forEach(([prop, val]) => {
  document.documentElement.style.setProperty(prop, val);
});
```

Bootstrap's compiled styles won't change (those are compile-time), but all custom utility classes, component classes, and any Bootstrap styles that reference CSS custom properties will update instantly.

---

## Preventing CSS Drift — Checklist

Before every PR that touches JSX or SCSS:

- [ ] No `style={{}}` attributes in JSX (zero exceptions)
- [ ] No hex literals in `.scss` files (use `var(--pi-*)` or Bootstrap vars only)
- [ ] Any new SCSS class is in `_utilities.scss` or `_components.scss` (never a new file)
- [ ] New utility class has 3+ usages OR is documented with a Figma reference
- [ ] No `!important` except on token-overriding utilities (`.page-bg`, `.text-overline`)
- [ ] Bootstrap class used first; custom class only if Bootstrap has no equivalent
- [ ] All colours used are one of: `text-*`, `bg-*`, `border-*` (Bootstrap semantics)
