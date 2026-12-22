# An error does not kill the effect, limited retries

Lesson branch for the EduTec course "Angular State Management".

## Goal

Make a dashboard loading effect retry only temporary errors, at most twice, with a growing delay, report the final error as an action and stay alive for the next request.

## Requirements

- `isRetryable(error)` is true for an `ApiError` with status 0, 500, 502, 503 or 504 and false for anything else; `retryDelay(n)` is `1000 * 2^(n-1)` ms; `MAX_RETRIES` is 2
- `loadStats` retries a retryable error after 1 s, then after 2 s more, and gives up after 3 attempts with `[Dashboard API] Stats Load Failed` and the last error text
- a non-retryable error fails right away, with no retries
- after giving up the effect keeps working, and `Refresh Clicked` during the wait before a retry starts a new request at once and drops the pending retry

## Files to edit

- `src/retry-policy.ts`
- `src/dashboard.effects.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
