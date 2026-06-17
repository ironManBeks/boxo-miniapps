# Reviewer Guide

> Internal — do not share with candidates.

## Scoring Rubric (out of 100)

| Category                    | Points | What to look for                                                                                              |
| --------------------------- | ------ | ------------------------------------------------------------------------------------------------------------- |
| **Architecture & design**   | 25     | SDK abstraction (custom hook/context), state machine for lifecycle, clean separation between SDK layer and UI |
| **Async & error handling**  | 25     | Init retry logic, pagination race conditions, permission denial flows, network error recovery                 |
| **TypeScript quality**      | 15     | No `any`, proper discriminated unions for lifecycle/state, generic types for API responses                    |
| **UI / UX & mobile**        | 15     | Works at 375px, proper touch targets, loading skeletons, disabled states explained                            |
| **SDK integration pattern** | 10     | Single init with retry, event cleanup, StrictMode-safe, guards against uninitialized calls                    |
| **Code readability**        | 10     | Reasonable naming, not over-abstracted, would pass code review without major comments                         |

**Total: 100**

---

## What makes this senior-level

The assignment tests things juniors typically miss:

1. **Init failure recovery** — SDK fails 10% of the time. Senior devs implement exponential backoff or limited retry. Juniors crash or ignore it.

2. **Permission flow design** — Requires a state machine: request → partial grant/deny → proceed or block. Juniors slap a single `if` statement.

3. **Pagination race conditions** — Fast scrolling + debounced search can produce out-of-order responses. Seniors abort stale requests or use request IDs.

4. **Lifecycle management** — idle → launching → running → suspended → running (or error). Valid transitions should be enforced somehow (reducer, state machine lib, or at minimum a switch statement).

5. **Host event handling** — Deeplink arrives → navigate. Host pauses → suspend miniapp. These test whether the candidate thinks about the app as running inside a larger system.

6. **StrictMode double-mount** — React 18 strict mode calls useEffect twice in dev. SDK init must be idempotent. Many candidates get tripped up here.

---

## Follow-up Interview Questions

1. **Walk me through your SDK integration architecture.**
   - Looking for: Custom hook or context, single init point, typed event payloads, cleanup pattern.

2. **How does your permission flow handle partial denial?**
   - Looking for: Distinction between critical and optional permissions, user communication, graceful degradation.

3. **What happens if the user rapidly navigates between pages during a launch?**
   - Looking for: Cleanup of in-flight requests, lifecycle abort, preventing stale state updates.

4. **How did you handle the pagination race condition?**
   - Looking for: AbortController, request ID comparison, or at minimum awareness of the problem.

5. **The SDK init randomly fails. How does your retry work?**
   - Looking for: Limited retries, backoff, degraded mode after max retries, not infinite loops.

6. **How would you handle a deeplink arriving before init() completes?**
   - Looking for: Event queue, deferred handling, or explicit "SDK not ready" state.

7. **How would you test the lifecycle state machine?**
   - Looking for: Unit testing the reducer/transitions, not just "I'd click through it manually."

8. **If this were real, what would you change about the SDK interface?**
   - Looking for: Typed event maps, promise-based subscribe, versioning, error codes instead of strings.

---

## Red Flags

- **No retry on init failure** — app just dies or shows eternal loading.
- **Permission flow is "allow all or crash"** — no partial handling.
- **Pagination duplicates items** or loses items on filter change.
- **All state in one useState blob** — no structure, impossible to reason about.
- **SDK calls in render** — `sendEvent` called during render instead of in effects/handlers.
- **No subscription cleanup** — memory leaks, stale callbacks.
- **Cannot explain lifecycle transitions** — just hacked until it "worked."
- **TypeScript `any` on SDK responses** — defeats the typing system.
- **Desktop-only** — no viewport consideration.
- **App doesn't run** — build errors, missing imports, crashes on load.

---

## Green Flags

- Custom `useBoxoSdk()` hook with typed returns and error state.
- `useReducer` or state machine for launch lifecycle.
- `AbortController` for stale request cancellation.
- Exponential backoff on init retry (or at least limited attempts).
- `useDeferredValue` or debounce hook for search.
- Proper `aria-disabled` with explanation, not just greyed-out button.
- Tests for the tricky async flows.
- Thoughtful commit history or README section on decisions made.
- Error boundary around SDK-dependent features.
