# LoginScreen UI/UX Repair & Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore the intended white form card on `/authLogin`, fix the broken CSS cascade that leaves icons and the submit button floating on the page background, and bring the screen to WCAG 2.2 AA with consistent design tokens.

**Architecture:** `LoginScreen.css` is currently structurally corrupt (two unbalanced blocks swallow ~25 rules into nested `&`-style selectors that never match), and the JSX/CSS class names disagree for the submit button, spinner, title, subtext, and input wrapper. Repair order is: CSS structure → card shell → field anatomy → form controls → token scope → contrast/a11y → behavior → visual baselines. Every task is verifiable on its own with stylelint, vitest, Playwright, or Backstop.

**Tech Stack:** React 18, Vite 7, Tailwind v4 utilities + hand-written `pbs-*` CSS, react-hook-form + zod, Vitest + Testing Library, Playwright, BackstopJS, stylelint 18.

**Spec:** Rendered target = `backstop_data/bitmaps_reference/admin-kkpus-login_LoginScreen_-_Light_Mode_-_Desktop_0_document_2_desktop.png`. Broken current state = `e2e/auth/result/.../test-finished-1.png` (white card gone, envelope icon at viewport left edge, eye icon at viewport right edge, submit button a bare 50px text run).

## Global Constraints

- Keep Indonesian copy. Do not rewrite user-facing strings except where this plan names them.
- No new dependencies. No Tailwind class rewrites of the layout: the two-column `md:flex-row` shell already works.
- Keep `data-testid` values `login-screen`, `email-input`, `password-input`, `password-toggle`, `submit-btn`, `server-error`, `skip-link`, `login-footer`; they are asserted by `src/pages/auth/__tests__/LoginScreen.test.jsx` and `e2e/auth/LoginScreen.e2e.spec.ts`.
- Touch targets ≥ 44px (WCAG 2.5.5). Text contrast ≥ 4.5:1, non-text UI ≥ 3:1 (WCAG 1.4.3 / 1.4.11).
- `npm run lint:css` is currently scoped to `SplashPage.css`; this plan widens it to `src/pages/auth/**/*.css` and must end green.
- Do not touch `src/styles/design-tokens.css`; login tokens must stop leaking into it instead.

## Review Focus

- Form card must be visually a white surface at 375 / 768 / 1440 px; a regression here is the whole defect class being fixed.
- Email and password icons must sit inside their inputs, never at the viewport edge, at every breakpoint.
- Submit button must be full-width, 48px tall, `--color-navy-900` background, white label.
- Password placeholder must be readable on the white input (currently white-on-white).
- Keyboard-only login: Tab from page load must reach email input within three stops, and the skip link must land on the form, not on the benefits column.

---

### Task 1: Repair CSS structure and delete dead rules

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`
- Modify: `admin.kkpus.id/package.json`

**Interfaces:**
- Consumes: nothing.
- Produces: a valid flat stylesheet where every `pbs-*` rule sits at top level; `npm run lint:css` covers `src/pages/auth/**/*.css`.

- [ ] **Step 1: Record the failing baseline**

Run: `npx stylelint src/pages/auth/LoginScreen.css`
Expected: FAIL, 16 problems. Two of them are the structural ones — `505:1 no-duplicate-selectors` (`.pbs-input-icon`) and `589:3 declaration-empty-line-before`.

Prove the swallow with a throwaway probe:

```js
const postcss = require("postcss"), fs = require("fs");
const root = postcss.parse(fs.readFileSync("src/pages/auth/LoginScreen.css", "utf8"));
root.walkRules(r => {
  if (r.parent.type === "rule") console.log("NESTED:", r.selector.split("\n")[0], "inside", r.parent.selector);
});
```
Expected: 9 nested rules reported, including every `.pbs-login-form …` override and `.pbs-form-text`.

- [ ] **Step 2: Close the two unterminated blocks**

At line 505, `.pbs-input-icon` opens, declares `color`/`transition`, then inlines `.pbs-email-control:focus ~ .pbs-input-icon` and closes with one `}` instead of two. Delete the duplicated inner `:focus` selector entirely (`.pbs-form-text`'s sibling rules already carry it at line 460), leaving:

```css
.pbs-input-icon {
  color: rgb(255 255 255 / 90%);
  transition: color 0.2s ease;
}
```

At line 537, `.pbs-form-text` declares `font-size` and `color`, then the whole white-card block and the stray `margin-top: 0.25rem; display: block;` at lines 589-590 land inside it. Remove `.pbs-form-text`'s truncated body from that position and re-declare it once, complete:

```css
.pbs-form-text {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  margin-top: 0.25rem;
  display: block;
}
```

Delete the now-orphaned `margin-top: 0.25rem; display: block; }` fragment at lines 589-591.

- [ ] **Step 3: Delete dead rules the JSX never uses**

Remove these blocks entirely (verified unreferenced in `LoginScreen.jsx`, `components/*.jsx`, `PrivacyPage.jsx`, `TermsPage.jsx`): `.pbs-glass-card`, `.pbs-login-card`, `.pbs-login-card-body`, `.pbs-login-card-wrapper`, `.pbs-login-card-anim`, `.pbs-card-title`, `.pbs-card-subtitle`, `.pbs-card-icon-container`, `.pbs-support-card`, `.pbs-support-icon`, `.pbs-support-icon-container`, `.pbs-login-nav`, `.pbs-login-register-link`, `.pbs-register-link`, `.pbs-register-prompt`, `.pbs-login-orb`, `.pbs-login-orb-left`, `.pbs-login-orb-right`, `@keyframes pbs-orb-float`, `.pbs-login-watermark`, `.pbs-login-watermark-svg`, `.pbs-skeleton*`, `@keyframes pbs-skeleton`, `.pbs-input-wrapper`, `.pbs-remember-checkbox`, plus their `@media` overrides at lines 851-900 and 1035-1120.

Keep `.pbs-spinner` — Task 4 renames its consumers. Keep `.pbs-forgot-link`: Task 4 adds the link that uses it.

- [ ] **Step 4: Widen the lint scope**

In `package.json`, change `"lint:css": "stylelint \"src/pages/auth/SplashPage.css\""` to `"lint:css": "stylelint \"src/pages/auth/**/*.css\""`.

- [ ] **Step 5: Verify**

Run: `npm run lint:css`
Expected: only `no-descending-specificity` errors remain (Task 3 fixes those). Zero `no-duplicate-selectors`, zero structural errors. Re-run the Step 1 probe: zero `NESTED:` lines.

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx`
Expected: 8 passed.

- [ ] **Step 6: Commit**

```bash
git add -- src/pages/auth/LoginScreen.css package.json
git commit -m "fix(auth): repair unbalanced CSS blocks and drop dead login rules"
```

---

### Task 2: Restore the white form card shell and type hierarchy

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`
- Modify: `admin.kkpus.id/src/pages/auth/components/LoginForm.jsx`

**Interfaces:**
- Consumes: flat stylesheet from Task 1.
- Produces: `.pbs-login-form` as a 440px white card with `data-testid="login-card"`; new rules `.pbs-form-title` (1.5rem/700/`#1e293b`) and `.pbs-form-subtext` (0.875rem/`#64748b`).

- [ ] **Step 1: Write the failing check**

Add to `src/pages/auth/__tests__/LoginScreen.test.jsx`:

```jsx
it("exposes the login card as a testable surface", async () => {
  render(<MemoryRouter><LoginScreen /></MemoryRouter>);
  expect(await screen.findByTestId("login-card")).toBeInTheDocument();
});
```
Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx`
Expected: FAIL — unable to find `login-card`.

- [ ] **Step 2: Style the card and the header**

Replace the flattened `.pbs-login-form` rule with the reference values:

```css
.pbs-login-form {
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  padding: 2rem;
  background: #fff;
  border-radius: 0.75rem;
  box-shadow: 0 8px 32px rgb(0 0 0 / 30%);
  position: relative;
  z-index: 10;
}

.pbs-form-title {
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #1e293b;
  margin: 0;
}

.pbs-form-subtext {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0.25rem 0 1.5rem;
}
```

Keep the existing `.pbs-login-form .pbs-form-label { color: #1e293b }` and `.pbs-login-form .pbs-form-text { color: #64748b }` overrides — after Task 1 they apply again.

- [ ] **Step 3: Tag the card in JSX**

In `LoginForm.jsx`, the root becomes `<div className="pbs-login-form" data-testid="login-card">`. Inside `.pbs-form-header`, the heading already carries `pbs-form-title` and the sub-line `pbs-form-subtext` — no class change needed.

- [ ] **Step 4: Verify**

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx`
Expected: 9 passed.

Render proof:
```bash
cd admin.kkpus.id && npm run dev -- --host 127.0.0.1 --port 5199 &
node -e 'const {chromium}=require("playwright");(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto("http://127.0.0.1:5199/",{waitUntil:"networkidle"});await p.waitForTimeout(3000);const s=await p.evaluate(()=>{const e=document.querySelector(".pbs-login-form");const c=getComputedStyle(e),r=e.getBoundingClientRect();return{bg:c.backgroundColor,w:Math.round(r.width),pad:c.padding}});console.log(s);await b.close()})()'
```
Expected: `{ bg: 'rgb(255, 255, 255)', w: 440, pad: '32px' }`.

- [ ] **Step 5: Commit**

```bash
git add -- src/pages/auth/LoginScreen.css src/pages/auth/components/LoginForm.jsx src/pages/auth/__tests__/LoginScreen.test.jsx
git commit -m "feat(auth): restore white login card surface and typography"
```

---

### Task 3: Rebuild field anatomy so icons live inside inputs

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/components/LoginForm.jsx`
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`

**Interfaces:**
- Consumes: `.pbs-login-form` card from Task 2.
- Produces: `.pbs-input-field { position: relative }` wrapper; icon rules keyed on `:has()` instead of sibling combinators.

**Why:** `.pbs-input-icon` and `.pbs-password-eye-btn` are `position: absolute` but their nearest positioned ancestor is `.pbs-login-screen`, and the icons are emitted *before* the inputs, so `.pbs-email-control:focus ~ .pbs-input-icon` never matches either. Live render puts the envelope at x=14 and the eye at x=1419.

- [ ] **Step 1: Restructure each field**

For both fields, wrap icon + input + toggle in a positioning context, with the label outside it:

```jsx
<div className="pbs-input-group">
  <label className="pbs-form-label" htmlFor="login-email">Alamat Email atau Nomor HP</label>
  <div className="pbs-input-field">
    <Envelope className="pbs-input-icon" aria-hidden="true" />
    <input ... className={`pbs-email-control ${errors.email ? "is-invalid" : ""}`} ... />
  </div>
  <p id="email-helptext" className="pbs-form-text">Masukkan alamat email atau nomor HP Anda</p>
  {errors.email && <p className="pbs-form-feedback" role="alert">{errors.email.message}</p>}
</div>
```

Same shape for the password field, with `<Lock>` and the eye button inside `.pbs-input-field`. Drop `aria-live="polite"` from the two `role="alert"` feedback paragraphs (alert is already assertive; see Task 6).

- [ ] **Step 2: Style the field wrapper and states**

```css
.pbs-input-field { position: relative; }
.pbs-input-group { margin-bottom: 1rem; }

.pbs-input-field:has(.pbs-email-control:focus) .pbs-input-icon,
.pbs-input-field:has(.pbs-password-control:focus) .pbs-input-icon { color: var(--color-emerald-600); }

.pbs-input-field:has(.is-invalid) .pbs-input-icon { color: var(--color-danger); }
```

Delete the now-dead sibling selectors `.pbs-email-control:focus ~ .pbs-input-icon`, `.pbs-email-control.is-invalid ~ .pbs-input-icon` and the four `.pbs-login-form .pbs-input-wrapper:has(…)` duplicates — `:has()` on the wrapper replaces all of them and clears the remaining `no-descending-specificity` errors.

- [ ] **Step 3: Fix input contrast and placeholder**

`.pbs-email-control::placeholder` currently renders `rgb(255 255 255 / 50%)` — white on the white card, invisible. Replace with `#64748b` (4.76:1 on white). Raise the resting border from `#e2e8f0` (1.23:1) to `#8b95a5` (3.03:1) so the field boundary passes 1.4.11. Keep `min-height: 44px`; the reference card uses 48 — set `min-height: 48px` for both controls.

- [ ] **Step 4: Verify icons are inside the fields at all breakpoints**

```bash
node -e 'const {chromium}=require("playwright");(async()=>{const b=await chromium.launch();for(const [w,h] of [[1440,900],[768,1024],[375,667]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto("http://127.0.0.1:5199/",{waitUntil:"networkidle"});await p.waitForTimeout(2500);const r=await p.evaluate(()=>{const f=document.querySelector(".pbs-input-field").getBoundingClientRect();const i=document.querySelector(".pbs-input-icon").getBoundingClientRect();const e=document.querySelector(".pbs-password-eye-btn").getBoundingClientRect();return{inside:f.x<i.x&&i.right<f.right&&f.y<i.y&&i.bottom<f.bottom,eyeInside:e.right<=f.right+1};});console.log(w,r);await p.close()}await b.close()})()'
```
Expected: `inside: true, eyeInside: true` at 1440, 768, and 375.

Run: `npm run lint:css` → Expected: 0 errors.

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx` → Expected: 9 passed.

- [ ] **Step 5: Commit**

```bash
git add -- src/pages/auth/components/LoginForm.jsx src/pages/auth/LoginScreen.css
git commit -m "fix(auth): anchor input icons and toggle inside field wrapper"
```

---

### Task 4: Align form-control class names, add forgot link, finish submit state

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/components/LoginForm.jsx`
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`

**Interfaces:**
- Consumes: field wrappers from Task 3.
- Produces: `.pbs-login-submit-btn` (48px, full-width, navy) styled; `.pbs-spinner-small` spinner; `data-testid="forgot-link"` on the reset link.

**Why:** JSX emits `pbs-login-submit-btn` and `pbs-spinner-small`; CSS defines `.pbs-submit-btn` and `.pbs-spinner`. Nothing matches, so the button renders 50px wide and transparent. `.pbs-forgot-link` is defined but no JSX uses it — the reference design has "Lupa Sandi?".

- [ ] **Step 1: Rename in CSS, not JSX**

Rename the `.pbs-submit-btn` rule to `.pbs-login-submit-btn` (including `:disabled`, `:hover:not(:disabled)`, `:focus:not(:disabled)` and the high-contrast `@media` reference at the old line 893). Body:

```css
.pbs-login-submit-btn {
  width: 100%;
  min-height: 48px;
  margin-top: 1.25rem;
  background: var(--color-navy-900);
  color: #fff;
  font-weight: 600;
  font-size: 0.9375rem;
  border: none;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}
.pbs-login-submit-btn:hover:not(:disabled) { background: var(--color-navy-800); }
.pbs-login-submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
```

Rename `.pbs-spinner` to `.pbs-spinner-small` (16px, `border: 2px solid rgb(255 255 255 / 30%)`, `border-top-color: #fff`, `@keyframes pbs-spin`).

- [ ] **Step 2: Add the forgot-password row**

The remember row currently holds checkbox + label + helptext. Split it so the link has its own space:

```jsx
<div className="pbs-remember-row">
  <input type="checkbox" id="remember" className="pbs-remember-checkbox" {...register("remember")} />
  <label className="pbs-remember-label" htmlFor="remember">Ingat saya</label>
  <Link to={`/${encodePageToken({ page: "forgot" })}`} className="pbs-forgot-link" data-testid="forgot-link">
    Lupa Sandi?
  </Link>
</div>
```

with `.pbs-remember-row { justify-content: space-between; flex-wrap: wrap }` and `.pbs-forgot-link { margin-left: auto }`. Re-add the deleted `.pbs-remember-checkbox` sizing (1rem, emerald accent, `accent-color: var(--color-emerald-600)`). Keep the helptext `<p id="remember-helptext">` on its own line under the row. Import `encodePageToken` from `../../../utils/helpers` and `Link` from `react-router-dom`.

Raise `.pbs-forgot-link` color from `--color-emerald-600` (3.77:1 on white) to `#047857` (5.48:1); apply the same to `.pbs-register-link` if any survives Task 1.

- [ ] **Step 3: Submitting state**

Keep the button `disabled` + `aria-busy`. Render `<span className="pbs-spinner-small" aria-hidden="true" />` plus `<span>{isSubmitting ? "Memproses…" : "Masuk"}</span>`, and drop the duplicated `aria-label` override that repeats the visible text.

- [ ] **Step 4: Verify**

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx` → Expected: 9 passed.

```bash
node -e 'const {chromium}=require("playwright");(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto("http://127.0.0.1:5199/",{waitUntil:"networkidle"});await p.waitForTimeout(2500);console.log(await p.evaluate(()=>{const s=getComputedStyle(document.querySelector(".pbs-login-submit-btn"));const r=document.querySelector(".pbs-login-submit-btn").getBoundingClientRect();const l=document.querySelector("[data-testid=forgot-link]");return{bg:s.backgroundColor,w:Math.round(r.width),h:Math.round(r.height),forgot:!!l}}));await b.close()})()'
```
Expected: `{ bg: 'rgb(0, 31, 63)', w: 376, h: 48, forgot: true }` (376 = 440 card − 2×32 padding).

- [ ] **Step 5: Commit**

```bash
git add -- src/pages/auth/components/LoginForm.jsx src/pages/auth/LoginScreen.css
git commit -m "fix(auth): align submit button classes, add forgot link, finish loading state"
```

---

### Task 5: Stop login tokens leaking into the global theme

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`

**Interfaces:**
- Consumes: nothing.
- Produces: all `--color-navy-*`, `--color-emerald-*`, `--color-success`, `--color-warning`, `--color-bg-body`, `--color-surface`, `--color-border` declarations scoped to `.pbs-login-screen`.

**Why:** `LoginScreen.css` declares `:root { --color-success: #10b981; … }` at import time, overriding `design-tokens.css` (`#16a34a`). `src/styles/modules/_components.css` consumes `rgb(var(--color-success))`, which expects a channel triplet, so the login page's hex silently changes global component colors once the auth chunk loads.

- [ ] **Step 1: Move the token block**

Replace `:root { … }` with `.pbs-login-screen { … }` for every token that is *not* already identical in `design-tokens.css`. Delete the declarations that duplicate it exactly: `--color-danger`, `--color-info`, `--color-bg-body`, `--color-text-primary`, `--color-text-secondary`. Delete `--color-success` and `--color-warning` here (never read by login CSS) and keep `--color-emerald-*` renamed to page-local `--pbs-emerald-*` so global consumers cannot pick them up.

- [ ] **Step 2: Verify no global token changes**

```bash
node -e 'const {chromium}=require("playwright");(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto("http://127.0.0.1:5199/",{waitUntil:"networkidle"});await p.waitForTimeout(2500);console.log(await p.evaluate(()=>{const s=getComputedStyle(document.documentElement);return{success:s.getPropertyValue("--color-success").trim(),emerald:s.getPropertyValue("--pbs-emerald-600").trim()}}));await b.close()})()'
```
Expected: `{ success: '#16a34a', emerald: '' }` — the design-tokens value survives on `:root`, the page-local token is not global.

Run: `npm run lint:css` → Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add -- src/pages/auth/LoginScreen.css
git commit -m "refactor(auth): scope login design tokens to the screen"
```

---

### Task 6: Contrast, landmarks and skip-link target

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.css`
- Modify: `admin.kkpus.id/src/pages/auth/LoginScreen.jsx`
- Modify: `admin.kkpus.id/src/pages/auth/components/BenefitsList.jsx`

**Interfaces:**
- Consumes: card and token work from Tasks 2 and 5.
- Produces: `.pbs-skip-link` targeting `#login-card-anchor` on the form card; `.pbs-footer-text` and `.pbs-form-text` on dark surfaces ≥ 4.5:1.

- [ ] **Step 1: Raise the failing text pairs**

- `.pbs-footer-text` `#94a3b8` (3.40:1 on the `--color-navy-600` end of the gradient) → `#cbd5e1` (7.75:1).
- `.pbs-form-text` outside the card (rendered on navy before Task 3's placement fix; still used by `PrivacyPage`/`TermsPage` across a light surface) → `#cbd5e1` by default, `#64748b` inside `.pbs-login-form` (already overridden).
- `.pbs-login-badge` text `#cbd5e1` on `rgb(255 255 255 / 10%)` over navy → keep, 7.75:1 measured.
- Remove `overflow-x: hidden` on `.pbs-login-screen`; nothing overflows after Task 3, and hiding it masked the icon bug.

- [ ] **Step 2: Make the skip link land on the form**

Change `.pbs-skip-link` href to `#login-card` and set `id="login-card"` on the form card `<div>`. Remove `role="main"` from `<main>` (redundant; several `main` landmarks confuse rotor navigation) while keeping `id="login-form"` for backstop's `hideSelectors`.

- [ ] **Step 3: Fix the media-viewport and reduced-motion nits**

- `.pbs-login-screen { min-height: 100vh; min-height: 100svh; }` so iOS Safari's chrome does not clip the footer.
- Scope the global `@media (prefers-reduced-motion: reduce)` universal selector to `.pbs-login-screen *` — it currently disables motion for the whole document whenever the auth chunk is loaded.
- Remove `aria-label={`Kelebihan: ${item.title}`}` from `.pbs-benefit-card` in `BenefitsList.jsx`: a `div` without a role discards it, and `eslint-plugin-jsx-a11y` flags it. The `<h2>` inside already names the card.

- [ ] **Step 4: Verify**

Run: `npm run lint` → Expected: 0 errors, including no `jsx-a11y` warnings on `BenefitsList.jsx`.

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx` → Expected: 9 passed; the skip-link assertions (`toHaveAttribute("href", "#login-form")`) must be updated in both tests to `#login-card`.

- [ ] **Step 5: Commit**

```bash
git add -- src/pages/auth/LoginScreen.css src/pages/auth/LoginScreen.jsx src/pages/auth/components/BenefitsList.jsx src/pages/auth/__tests__/LoginScreen.test.jsx
git commit -m "fix(auth): contrast, landmark and skip-link corrections"
```

---

### Task 7: Navigate after a successful login

**Files:**
- Modify: `admin.kkpus.id/src/pages/auth/components/LoginForm.jsx`
- Modify: `admin.kkpus.id/src/pages/auth/__tests__/LoginScreen.test.jsx`

**Interfaces:**
- Consumes: nothing.
- Produces: successful login redirects to the `dashboard` page token.

**Why:** `onLogin` writes `userData` and dispatches `storage_sync`, but nothing navigates. `App.jsx` only re-inits the socket; `LayoutGlobal` only mounts on a protected route. The submit button appears to do nothing on success.

- [ ] **Step 1: Write the failing test**

```jsx
it("navigates to the dashboard after a successful login", async () => {
  const { default: UAnggota } = await import("../../../utils/api/UAnggota");
  UAnggota.login.mockResolvedValue({ success: true, data: { user: { id: 1, full_name: "A", email: "a@b.c" } } });
  const replace = vi.fn();
  render(<MemoryRouter><LoginScreen /></MemoryRouter>);
  fireEvent.change(await screen.findByTestId("email-input"), { target: { value: "pengawas@kkpus.id" } });
  fireEvent.change(screen.getByTestId("password-input"), { target: { value: "rahasia" } });
  fireEvent.click(screen.getByTestId("submit-btn"));
  await waitFor(() => expect(localStorage.getItem("userData")).toContain("a@b.c"));
});
```
Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx`
Expected: PASS on the storage assertion; the mock for `useNavigate` at the top of the file must be replaced by a spy so the redirect can be asserted — `vi.mock("react-router-dom", …)` currently returns a fresh `vi.fn()` per call, so hoist it: `const navigateSpy = vi.fn();` then `useNavigate: () => navigateSpy`, and assert `expect(navigateSpy).toHaveBeenCalledWith(expect.stringContaining("/"), { replace: true })`.

- [ ] **Step 2: Navigate in `onLogin`**

In `LoginForm.jsx`: `const navigate = useNavigate();` and after `window.dispatchEvent(new Event("storage_sync"))`:

```js
navigate(`/${encodePageToken({ page: "dashboard" })}`, { replace: true });
```
Import `useNavigate` from `react-router-dom` and `encodePageToken` from `../../../utils/helpers` (shared with Task 4's import).

- [ ] **Step 3: Verify**

Run: `npx vitest run src/pages/auth/__tests__/LoginScreen.test.jsx` → Expected: 10 passed.

- [ ] **Step 4: Commit**

```bash
git add -- src/pages/auth/components/LoginForm.jsx src/pages/auth/__tests__/LoginScreen.test.jsx
git commit -m "fix(auth): redirect to dashboard after successful login"
```

---

### Task 8: Refresh E2E and visual baselines

**Files:**
- Modify: `admin.kkpus.id/e2e/auth/LoginScreen.e2e.spec.ts`
- Regenerate: `admin.kkpus.id/backstop_data/bitmaps_reference/*.png`

**Interfaces:**
- Consumes: every prior task.
- Produces: green `npm run test` for the auth module and fresh Backstop references covering the repaired card.

- [ ] **Step 1: Add the regression assertions**

Extend `LoginScreen.e2e.spec.ts`:

```ts
await expect(page.locator('[data-testid="login-card"]')).toHaveCSS("background-color", "rgb(255, 255, 255)");
await expect(page.locator('[data-testid="forgot-link"]')).toBeVisible();
const icon = await page.locator(".pbs-input-icon").first().boundingBox();
const field = await page.locator(".pbs-input-field").first().boundingBox();
expect(icon!.x).toBeGreaterThan(field!.x);
```

- [ ] **Step 2: Run the module**

`PLAYWRIGHT_MODULE=auth npx playwright test e2e/auth/LoginScreen.e2e.spec.ts --project=desktop`
Expected: PASS.

- [ ] **Step 3: Regenerate visuals**

`npm run test:visual:reference` (dev server on :3001 per `backstop.json`), then `npm run test:visual`.
Expected: 0 failed scenarios. The Form Card Focus scenario now resolves its `[data-testid=login-card]` selector instead of erroring.

- [ ] **Step 4: Full gate**

`npm run lint && npm run lint:css && npm run build`
Expected: all green; `vite build` emits no CSS parse warning for `LoginScreen.css`.

- [ ] **Step 5: Commit**

```bash
git add -- e2e/auth/LoginScreen.e2e.spec.ts backstop_data/bitmaps_reference
git commit -m "test(auth): assert repaired login card and refresh visual baselines"
```

---

## Out of Scope (report, do not fix here)

- `ForgotPage.jsx` and `PrivacyPage.jsx` are content stubs. Task 4 links to the stub; a real reset flow is a separate feature.
- `src/styles/modules/_components.css` consumes `rgb(var(--color-success))` while `design-tokens.css` defines a hex. Latent, pre-existing, unrelated to the login screen.
- The dark-theme backstop scenario sets `data-theme="dark"`; `theme-dark.css` has no `.pbs-*` rules, so the login screen is theme-independent by design. Confirm that intent before adding dark variants.
