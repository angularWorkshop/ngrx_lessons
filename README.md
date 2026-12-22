# One request for everyone: deduplicating requests in flight

Lesson branch for the EduTec course "Angular State Management".

## Goal

Write a small registry of requests in flight and use it in an authors store, so that course cards asking for the same author at the same time share one request, and no author is lost or requested twice.

## Requirements

- `InFlightRequests<K, V>.run(key, start)` returns the promise of the running request for `key` instead of calling `start` again; after a success or an error the key is free; `size` is the number of requests in flight
- an error reaches every caller that waits for the same request
- `AuthorStore.load(id)` sends one request per author in flight and none for an author that is already loaded
- answers in any order: every author lands in `authors`, none is lost
- a failed request writes the message to `errors[id]`, `load` does not reject; the next `load` clears the error and sends a new request

## Files to edit

- `src/in-flight.ts`
- `src/author-store.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
