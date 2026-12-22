# Nested objects and equality in computed

Lesson branch for the EduTec course "Angular State Management".

## Goal

Update nested student settings by copying only the changed path, and give a computed list an equal function, so that readers of untouched parts are not recomputed.

## Requirements

- `rename`, `setSpeed` and `toggleNotification` create new objects only along the path to the changed field; other branches stay the same objects, and old values never change
- `setSpeed` keeps the speed between 0.5 and 2, `rename` trims and ignores an empty name, `reset` restores `DEFAULT_SETTINGS` without changing it
- `activeChannels` lists channels with at least one topic on, and its readers run again only when that list really changes
- `SettingsPageComponent` shows `Active channels: …` or `No notifications` and a checkbox `data-testid="<channel>-<topic>"` for every channel and topic

## Files to edit

- `src/settings.service.ts`
- `src/settings-page.component.ts`

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
