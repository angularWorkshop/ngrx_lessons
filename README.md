# A cache with time to live and manual invalidation

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write a small cache with a time to live and use it in a lesson store built on `resource()`, so that going back to a lesson within 60 seconds sends no request, while `refresh()` and `invalidate(id)` always bring fresh data.

## Requirements

- `TtlCache<K, V>(ttlMs)` with `get`, `set`, `invalidate`, `clear`; an entry is stale when its age reaches `ttlMs`; `set` on an existing key starts the time to live again
- `LessonStore` caches each lesson for `LESSON_TTL_MS` (60 000 ms), counted from the response
- a lesson opened again within the time to live is shown without a request and without loading
- failed and canceled requests are not cached
- `refresh()` requests the open lesson again and caches the new answer; `invalidate(id)` drops a lesson from the cache and reloads it at once if it is open

## Files to edit

- `src/ttl-cache.ts`
- `src/lesson-store.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
