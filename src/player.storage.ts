import type { EnvironmentProviders } from '@angular/core';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';

import { LessonState } from './lesson.state';
import { SPEEDS } from './player.actions';
import { PLAYER_DEFAULTS, PlayerState, type PlayerStateModel } from './player.state';

type SavedPlayer = Pick<PlayerStateModel, 'speed' | 'subtitles' | 'bookmarks'>;

function toSaved({ speed, subtitles, bookmarks }: PlayerStateModel): SavedPlayer {
  return { speed, subtitles, bookmarks };
}

function fromSaved(value: unknown): PlayerStateModel {
  const saved = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<keyof SavedPlayer, unknown>>;
  const { speed, subtitles, bookmarks } = saved;
  return {
    speed: typeof speed === 'number' && SPEEDS.includes(speed) ? speed : PLAYER_DEFAULTS.speed,
    subtitles: typeof subtitles === 'boolean' ? subtitles : PLAYER_DEFAULTS.subtitles,
    bookmarks: Array.isArray(bookmarks) && bookmarks.every((id) => typeof id === 'number') ? bookmarks : PLAYER_DEFAULTS.bookmarks,
    notice: null,
  };
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function providePlayerStore(): EnvironmentProviders {
  return provideStore(
    [PlayerState, LessonState],
    withNgxsStoragePlugin({
      keys: ['player'],
      namespace: 'edutec',
      deserialize: parse,
      beforeSerialize: (state: PlayerStateModel) => toSaved(state),
      afterDeserialize: (value: unknown) => fromSaved(value),
    }),
  );
}
