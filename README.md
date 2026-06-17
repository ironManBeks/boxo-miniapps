# Boxo Frontend Take-home: Miniapp Hub

## What is this?

At Boxo we build miniapps that run inside other apps. This project simulates a mobile miniapp catalog — the screen where users browse, search, and launch miniapps within a host app.

We've set up mock data, a fake API (with pagination and random failures), and a mock host SDK that simulates real-world behavior: permission requests, lifecycle events, init failures, and deeplinks.

Your job is to build the catalog and the launch flow.

## Getting started

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. The TODO comments in each file explain what's expected.

## What you need to build

### 1. Catalog page (list + search + filter)

- Paginated list (infinite scroll or load-more).
- Search by name/description with debounce.
- Category filter (compose with search).
- Handle loading (initial vs. paginating), error (with retry), empty states.

### 2. Detail page + launch flow

- Fetch miniapp by ID, show full details.
- **Permission request** — before launching, request the miniapp's required permissions via the SDK. Handle partial/full denial.
- **Lifecycle management** — transition through idle → launching → running (or error). Report each transition to the SDK.
- Disable launch for `maintenance` / `coming_soon` miniapps.

### 3. SDK integration

- Init the SDK on app start. It fails ~10% of the time — implement retry with graceful degradation.
- Subscribe to host events:
  - `theme_change` — toggle light/dark.
  - `deeplink` — auto-navigate to the target miniapp.
  - `host_pause` / `host_resume` — suspend/resume running miniapps.
- Clean up subscriptions. Handle StrictMode double-mount.

### 4. Mobile-first UI

- Usable at 375px. Not pixel-perfect, just functional and readable.

## Project layout

```
src/
  types/        – Interfaces (Miniapp, permissions, lifecycle, pagination)
  data/         – Mock catalog (10 miniapps)
  api/          – Paginated fetch with random failures
  sdk/          – Mock host SDK (init failures, permission denial, lifecycle events)
  pages/        – MiniappListPage, MiniappDetailPage
  components/   – Cards, filters, dialogs, state indicators
  styles/       – CSS variables, theme classes, basic layout
```

## Things the mock SDK does

| Behavior                                           | Why                                 |
| -------------------------------------------------- | ----------------------------------- |
| `init()` fails ~10%                                | Test error recovery and retry logic |
| `requestPermissions()` denies camera/contacts ~30% | Test partial permission handling    |
| `theme_change` fires after 5s                      | Test subscription + UI update       |
| `deeplink` fires after 8s                          | Test programmatic navigation        |
| `host_pause` fires after 15s                       | Test lifecycle state management     |
| `sendEvent()` drops events if SDK not initialized  | Test initialization guards          |

## Time

**4–5 hours.** Don't go past 5. Leave comments about what you'd do with more time — we care about judgment, not just output.

## Submit

GitHub repo link or zip. Either works.

## What we evaluate

- **Architecture** — How you structure SDK integration, state flow, and component boundaries.
- **Async handling** — Retry logic, race conditions, error recovery, pagination edge cases.
- **TypeScript** — Proper types, discriminated unions, no `any` escape hatches.
- **State machines** — Lifecycle management, valid transitions, impossible states made unrepresentable.
- **Edge cases** — Permission denial, init failure, empty results, double-tap prevention.
- **Mobile UX** — Touch targets, scroll performance, responsive layout.
- **Code you'd ship** — We read your code as if we'd maintain it.

## Notes

- Use the provided mock SDK only. Don't integrate anything real.
- You can restructure files, add hooks, add context — make it your own.
- Tests are bonus but not required. If you add them, focus on the tricky parts (SDK retry, permission flow, pagination).
