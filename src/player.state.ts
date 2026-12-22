import { Injectable } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';

import { DismissNotice, SPEEDS, SetSpeed, ToggleBookmark, ToggleSubtitles } from './player.actions';

export interface PlayerStateModel {
  speed: number;
  subtitles: boolean;
  bookmarks: number[];
  notice: string | null;
}

export const PLAYER_DEFAULTS: PlayerStateModel = { speed: 1, subtitles: false, bookmarks: [], notice: null };

@State<PlayerStateModel>({ name: 'player', defaults: PLAYER_DEFAULTS })
@Injectable()
export class PlayerState {
  @Selector()
  static speed(state: PlayerStateModel): number {
    return state.speed;
  }

  @Selector()
  static bookmarks(state: PlayerStateModel): number[] {
    return state.bookmarks;
  }

  @Selector()
  static notice(state: PlayerStateModel): string | null {
    return state.notice;
  }

  @Action(SetSpeed)
  setSpeed(ctx: StateContext<PlayerStateModel>, { speed }: SetSpeed): void {
    if (!SPEEDS.includes(speed)) return;
    ctx.patchState({ speed, notice: `Speed: ${speed}x` });
  }

  @Action(ToggleSubtitles)
  toggleSubtitles(ctx: StateContext<PlayerStateModel>): void {
    const subtitles = !ctx.getState().subtitles;
    ctx.patchState({ subtitles, notice: subtitles ? 'Subtitles on' : 'Subtitles off' });
  }

  @Action(ToggleBookmark)
  toggleBookmark(ctx: StateContext<PlayerStateModel>, { lessonId }: ToggleBookmark): void {
    const { bookmarks } = ctx.getState();
    const has = bookmarks.includes(lessonId);
    ctx.patchState({
      bookmarks: has ? bookmarks.filter((id) => id !== lessonId) : [...bookmarks, lessonId],
      notice: has ? 'Bookmark removed' : 'Bookmark added',
    });
  }

  @Action(DismissNotice)
  dismissNotice(ctx: StateContext<PlayerStateModel>): void {
    ctx.patchState({ notice: null });
  }
}
