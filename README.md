# Debounced search with cancellation

Lesson branch for the EduTec course "Angular State Management".

## Goal

Turn the search method of a SignalStore into an rxMethod that waits 300 ms after the last keystroke, cancels the previous request, survives errors, and provide the store per page.

## Requirements

- `UserSearchStore.search` is an `rxMethod<string>`: `query` updates at once, the trimmed text goes to `UsersApi.search` 300 ms after the last call
- the same text twice in a row does not send a second request; an empty text sends nothing and clears `users`
- a new request cancels the one in flight (unsubscribe); a late answer of the old one changes nothing
- an error goes to `error`, resets `loading` and does not stop later searches
- `UserSearchPageComponent` provides its own `UserSearchStore`, shows `Searching…` (`data-testid="loading"`) and `Search failed: <message>` (`data-testid="error"`); closing the page cancels its request

## Files to edit

- `src/user-search-store.ts`
- `src/user-search-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
