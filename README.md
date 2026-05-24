# OrderLoop Playwright — Hybrid UI & API Test Framework

[![Playwright Tests](https://github.com/SamipSamani/playwright-hybrid-framework/actions/workflows/test.yml/badge.svg)](https://github.com/SamipSamani/playwright-hybrid-framework/actions/workflows/test.yml)

A Playwright (JavaScript) test framework that drives both a web app ([SauceDemo](https://www.saucedemo.com)) and a REST service ([DummyJSON](https://dummyjson.com)) from one runner, one config, one report.

---

## Rubric Mapping

The assessment lists five "What We Look For" criteria. Each one maps to a specific place in this repo:

| Criterion | Where it lives |
|---|---|
| **Dynamic Data Handling** — token chaining, no hardcoded IDs | `tests/api/api.assessment.spec.js` pulls `token` + `userId` out of `/auth/login` and feeds them into `/carts/user/{id}` and `/carts/add`. The response's `cart.userId` is then asserted against the captured `userId`. |
| **Environment Management** — `.env` for URLs and credentials | Both base URLs and all four credentials come from `process.env`. See `.env.example`, the `dotenv` load in `playwright.config.js`, and `requireEnv()` in `tests/ui/ui.assessment.spec.js`. |
| **Smart Waits** — framework-native, no `sleep()` | Page Objects use `expect(locator).toBeVisible()` and `page.waitForURL()`. Specs use `toHaveCount` / `toHaveText` / `toContainText`, which auto-retry. No `setTimeout`, no `waitForTimeout`. |
| **Code Organization** — POM, utilities, separation of concerns | UI logic in `pages/`, API logic in `api/clients/` + `api/schemas/` + `api/endpoints.js`, dependency injection in `fixtures/`, shared helpers in `utils/`. Specs orchestrate — they don't issue raw clicks or HTTP. |
| **Reproducibility** — clone, install, run | See [Quick Start](#quick-start). `.nvmrc` pins Node 20, `npm ci` reads `package-lock.json` for deterministic installs, `.env.example` documents every variable the suite needs. |
| **Reporting** — HTML / JSON / Trace Viewer | Three reporters configured in `playwright.config.js`: HTML at `reports/html/`, JSON at `reports/results.json`, traces/screenshots/videos at `test-results/` on failure. All four are uploaded by CI. |

---

## Quick Start

### Prerequisites
- Node 20 (use `nvm`, `fnm`, or Volta to pick up `.nvmrc`)
- npm 9+

### Setup (4 commands)
```bash
# 1. Install deps from the lockfile
npm ci

# 2. Install the Chromium binary (one-time)
npx playwright install chromium

# 3. Copy the env template and fill it in
cp .env.example .env          # macOS / Linux
copy .env.example .env        # Windows cmd
Copy-Item .env.example .env   # Windows PowerShell

# 4. Run the suite
npm test
```

Open `.env` and fill in the four credential values. They're the standard test logins for SauceDemo and DummyJSON, documented in `.env.example`.

`.env` is gitignored. Don't commit it.

---

## Repository Layout

```
.
├── .github/workflows/test.yml      # CI pipeline (GitHub Actions)
├── .nvmrc                          # Node version for local + CI parity
├── api/
│   ├── clients/dummyJsonClient.js  # APIRequestContext wrapper with test.step narration
│   ├── schemas/cartSchema.js       # AJV schema for /carts responses
│   └── endpoints.js                # Central registry of API paths
├── pages/                          # Page Object Model
│   ├── LoginPage.js
│   ├── InventoryPage.js
│   ├── CartPage.js
│   └── CheckoutPage.js             # 3-step checkout, one class
├── fixtures/
│   ├── pageFixtures.js             # Auto-injects { loginPage, inventoryPage, ... }
│   └── apiFixtures.js              # Placeholder for an authenticated-client fixture
├── utils/
│   ├── logger.js                   # Timestamped console wrapper
│   └── schemaValidator.js          # Shared AJV instance + validate()
├── test-data/
│   └── checkoutData.js             # Deterministic shipping payload factory
├── tests/
│   ├── api/api.assessment.spec.js  # Part 1: DummyJSON cart flow
│   └── ui/ui.assessment.spec.js    # Part 2: SauceDemo purchase flow
├── reports/                        # Generated at runtime (gitignored)
│   ├── html/                       # Open with `npm run report`
│   └── results.json                # Machine-readable for CI
├── test-results/                   # Traces, screenshots, videos on failure
├── .env.example                    # Documented env contract
├── playwright.config.js            # Runner, reporters, projects (api + chromium)
└── package.json
```

---

## Architecture

### Page Object Model
Each UI screen is a class in `pages/`. Page Objects expose business intent (`loginAs`, `addTopNToCart`, `fillShippingInfo`) and own the locators. Specs read like requirements; a markup change touches one file.

### Logic vs. execution seam
| Layer | Lives in | Owns |
|---|---|---|
| Logic | `pages/`, `api/clients/`, `api/schemas/` | *How* we talk to the system |
| Execution | `tests/ui/`, `tests/api/` | *What* we assert |

Specs never call `page.click` or `request.get` directly — every interaction goes through a Page Object or API client.

### API client
`api/clients/dummyJsonClient.js` wraps Playwright's `APIRequestContext`. Each method (`login`, `getCartByUserId`, `addToCart`) is wrapped in `test.step(...)`, so the HTML report reads like a story instead of a list of HTTP calls.

### JSON Schema validation
Cart responses are validated against `api/schemas/cartSchema.js` via `utils/schemaValidator.js`. Schema validation catches contract drift — renamed fields, type regressions, missing keys — that status-code asserts miss.

### Fixtures over `beforeEach`
`fixtures/pageFixtures.js` uses Playwright's `test.extend()` to inject `{ loginPage, inventoryPage, cartPage, checkoutPage }` into specs. The runner builds, scopes, and tears each one down per test. Zero boilerplate in the specs.

### Reporters
Three reporters run in parallel:
- HTML at `reports/html/` for humans — timeline, screenshots, video playback
- JSON at `reports/results.json` for CI / dashboards
- List for the terminal

Trace, screenshot, and video are captured **only on failure**, so passing runs stay quiet.

---

## Execution Cheatsheet

| Command | Purpose |
|---|---|
| `npm test` | Run everything (UI + API) headless |
| `npm run test:api` | API project only (`tests/api/`) |
| `npm run test:ui` | UI project only (`tests/ui/`, Chromium) |
| `npm run test:headed` | Run the full suite with a visible browser |
| `npm run test:debug` | Open the Playwright Inspector |
| `npm run report` | Open the last HTML report |
| `npm run trace -- <path>` | Open a Trace Viewer session for a specific failure |

### Targeted runs
```bash
npx playwright test tests/ui/ui.assessment.spec.js   # one file
npx playwright test -g "checkout"                    # by title
npx playwright test --workers=4                      # explicit parallelism
```

---

## Reports & Debugging

### HTML Report
```bash
npm run report
```
Opens `reports/html/index.html`. Each test expands to its `test.step` narrative, every `expect()` shows up as a sub-row, stdout is captured, and failed tests embed the screenshot and video.

### Trace Viewer
Traces are captured on first retry and on failure. To open one:
```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```
You get a per-action timeline, DOM snapshots, network log, console output, and source mapping. Best tool for diagnosing UI flakes.

### Failure artifacts
On failure, `test-results/<test-name>/` contains:
- `trace.zip` — open with Trace Viewer
- `test-failed-1.png` — screenshot at the moment of failure
- `video.webm` — full test recording
- `error-context.md` — Playwright's auto-generated failure summary + accessibility snapshot

In CI these all upload as the `playwright-test-results` artifact on failed runs.

---

## CI / CD

`.github/workflows/test.yml` runs on every push and PR against `main`/`master`. Pipeline:

1. Checkout
2. Setup Node 20 (from `.nvmrc`) with npm cache
3. `npm ci`
4. `npx playwright install --with-deps chromium`
5. `npm test` (runs `api` and `chromium` projects in parallel)
6. Upload artifacts:
   - `playwright-html-report` — always
   - `playwright-results-json` — always
   - `playwright-test-results` — only on failure (traces, screenshots, videos)

### Retrieving CI artifacts
On GitHub: open the run → scroll to **Artifacts** → download the HTML report zip → unzip → open `index.html`.

### Secrets in production
The workflow inlines test credentials in `env:` because they're publicly documented assessment fixtures. For a real product, move them to repo Settings → Secrets and variables → Actions and reference as `${{ secrets.API_PASSWORD }}` etc.

---

## Test Plan

### `tests/api/api.assessment.spec.js` — DummyJSON cart flow (Part 1)
One end-to-end test:
1. Authenticate against `/auth/login`; extract `accessToken` and `id`.
2. Fetch the user's existing cart via `/carts/user/{id}` using the captured `id`.
3. POST to `/carts/add` with `productId=1, quantity=2`.
4. Assert: HTTP status in `{200, 201}`; `cart.userId` matches the captured `userId` (chaining); `products[0].total === price * quantity`; aggregate `cart.total === sum(line totals)`; full payload validates against the AJV cart schema.

### `tests/ui/ui.assessment.spec.js` — SauceDemo purchase flow (Part 2)
One end-to-end test:
1. Log in as `standard_user`.
2. Sort inventory by "Price (high to low)"; assert the first item equals `Math.max(...prices)` and the array is descending.
3. Add the top two items using the stable `[data-test^="add-to-cart"]` locator; assert the cart badge reads "2".
4. Open the cart and assert `toHaveCount(2)`.
5. Complete checkout (info → overview → finish) with deterministic shipping data.
6. Assert the completion page renders "Thank you for your order".

Both specs run in parallel across two Playwright projects and emit a single merged HTML report.

---

This repo satisfies the Part 1 (API), Part 2 (UI), and Part 3 (Infrastructure & CI/CD) deliverables of the assessment.
