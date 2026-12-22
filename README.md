# Persisting to localStorage and testing the state

Lesson branch for the EduTec course "Angular State Management".

## Goal

Finish the lesson player settings state and persist it with the NGXS storage plugin: only the player settings are saved, and whatever is read back from localStorage is checked before it reaches the store.

## Requirements

- `PlayerState` handles `SetSpeed` (only speeds from `SPEEDS`), `ToggleSubtitles`, `ToggleBookmark` and `DismissNotice` and writes a `notice` for each change
- `providePlayerStore()` registers `PlayerState` and `LessonState` and saves only `player` under the `edutec:player` key, as `{ speed, subtitles, bookmarks }` without `notice`
- after a reload the saved settings come back with `notice: null`; missing fields, values of the wrong type, an unknown speed and broken JSON fall back to defaults
- the open lesson (`LessonState`) is neither saved nor restored

## Files to edit

- `src/player.state.ts`
- `src/player.storage.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
