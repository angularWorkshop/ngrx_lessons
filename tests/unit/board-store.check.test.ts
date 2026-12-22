import type { Type } from '@angular/core';

import { failingCases } from '../student-case';
import { cases } from '../student/board-store.cases';
import { makeContext } from '../student/context';
import { MovesAfterServer } from './mutants/moves-after-server';
import { ReloadsCachedBoard } from './mutants/reloads-cached-board';
import { RollsBackWholeBoard } from './mutants/rolls-back-whole-board';
import { ShowsLateAnswer } from './mutants/shows-late-answer';
import { ShowsLeftBoardError } from './mutants/shows-left-board-error';

const failingOn = (StoreClass: Type<unknown>) => failingCases(cases, () => makeContext(StoreClass));

describe('your checks in tests/student/board-store.cases.ts', () => {
  it('there are at least 8 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(8);
  });

  it('all of them pass on the real store', async () => {
    expect(await failingCases(cases, () => makeContext())).toEqual([]);
  });

  it('catch the version that loads a board again although it is in the cache', async () => {
    expect(await failingOn(ReloadsCachedBoard)).not.toEqual([]);
  });

  it('catch the version that shows a late answer of a board the user left', async () => {
    expect(await failingOn(ShowsLateAnswer)).not.toEqual([]);
  });

  it('catch the version that shows a load error of a board the user left', async () => {
    expect(await failingOn(ShowsLeftBoardError)).not.toEqual([]);
  });

  it('catch the version that moves a card only after the server answers', async () => {
    expect(await failingOn(MovesAfterServer)).not.toEqual([]);
  });

  it('catch the version that rolls back the whole board after a failed move', async () => {
    expect(await failingOn(RollsBackWholeBoard)).not.toEqual([]);
  });
});
