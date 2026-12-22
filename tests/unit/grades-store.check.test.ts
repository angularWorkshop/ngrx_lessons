import type { Type } from '@angular/core';

import { failingCases } from '../student-case';
import { makeContext } from '../student/context';
import { cases } from '../student/grades-store.cases';
import { KeepsOldGrades } from './mutants/keeps-old-grades';
import { RetriesWithoutError } from './mutants/retries-without-error';
import { RetryKeepsError } from './mutants/retry-keeps-error';
import { ShowsLateAnswer } from './mutants/shows-late-answer';
import { ShowsLateError } from './mutants/shows-late-error';

const failingOn = (StoreClass: Type<unknown>) => failingCases(cases, () => makeContext(StoreClass));

describe('your checks in tests/student/grades-store.cases.ts', () => {
  it('there are at least 6 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
  });

  it('all of them pass on the real store', async () => {
    expect(await failingCases(cases, () => makeContext())).toEqual([]);
  });

  it('catch the version that shows the grades of an old request', async () => {
    expect(await failingOn(ShowsLateAnswer)).not.toEqual([]);
  });

  it('catch the version that shows an error of an old request', async () => {
    expect(await failingOn(ShowsLateError)).not.toEqual([]);
  });

  it('catch the version that keeps the previous grades while a new student loads', async () => {
    expect(await failingOn(KeepsOldGrades)).not.toEqual([]);
  });

  it('catch the version that keeps the error during retry', async () => {
    expect(await failingOn(RetryKeepsError)).not.toEqual([]);
  });

  it('catch the version that sends a request on retry without an error', async () => {
    expect(await failingOn(RetriesWithoutError)).not.toEqual([]);
  });
});
