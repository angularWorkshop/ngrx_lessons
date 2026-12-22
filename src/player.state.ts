import { Injectable } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';

import { SetSpeed } from './player.actions';

export interface PlayerStateModel {
  speed: number;
  subtitles: boolean;
  bookmarks: number[];
  notice: string | null;
}

export const PLAYER_DEFAULTS: PlayerStateModel = { speed: 1, subtitles: false, bookmarks: [], notice: null };

/**
 * Настройки плеера уроков.
 *
 * TODO: обработан только SetSpeed, и тот принимает любое число и молчит.
 * Добавь обработчики всех действий из player.actions.ts. Правила — в задании к уроку.
 */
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
    ctx.patchState({ speed });
  }
}
