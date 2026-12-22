import type { Type } from '@angular/core';

import { failingCases } from '../student-case';
import { makeContext } from '../student/context';
import { cases } from '../student/homework-store.cases';
import { CountsUncheckedAsZero } from './mutants/counts-unchecked-as-zero';
import { DiesAfterError } from './mutants/dies-after-error';
import { KeepsLateAnswer } from './mutants/keeps-late-answer';
import { KeepsOldSubmissions } from './mutants/keeps-old-submissions';
import { LoadingStuckOnError } from './mutants/loading-stuck-on-error';

const failingOn = (StoreClass: Type<unknown>) => failingCases(cases, () => makeContext(StoreClass));

describe('your checks in tests/student/homework-store.cases.ts', () => {
  it('there are at least 6 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
  });

  it('all of them pass on the real store', async () => {
    expect(await failingCases(cases, () => makeContext())).toEqual([]);
  });

  it('catch the version that shows a late answer for the previous group', async () => {
    expect(await failingOn(KeepsLateAnswer)).not.toEqual([]);
  });

  it('catch the version that stays loading after an error', async () => {
    expect(await failingOn(LoadingStuckOnError)).not.toEqual([]);
  });

  it('catch the version that keeps the previous group on screen while the new one loads', async () => {
    expect(await failingOn(KeepsOldSubmissions)).not.toEqual([]);
  });

  it('catch the version that stops loading groups after one error', async () => {
    expect(await failingOn(DiesAfterError)).not.toEqual([]);
  });

  it('catch the version that counts unchecked work as zero', async () => {
    expect(await failingOn(CountsUncheckedAsZero)).not.toEqual([]);
  });
});
