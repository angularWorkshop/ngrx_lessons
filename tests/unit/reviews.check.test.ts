import { failingCases } from '../student-case';
import { type ReviewsEffects, makeContext } from '../student/context';
import { cases } from '../student/reviews.cases';
import { diesAfterError } from './mutants/dies-after-error';
import { ignoresLoadedCourse } from './mutants/ignores-loaded-course';
import { moderatesInParallel } from './mutants/moderates-in-parallel';
import { readsCourseOnce } from './mutants/reads-course-once';
import { rejectApproves } from './mutants/reject-approves';

const failingOn = (effects: ReviewsEffects) => failingCases(cases, () => makeContext(effects));

describe('your checks in tests/student/reviews.cases.ts', () => {
  it('there are at least 6 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
  });

  it('all of them pass on the real effects', async () => {
    expect(await failingCases(cases, () => makeContext())).toEqual([]);
  });

  it('catch the version that reads the course from the store only once', async () => {
    expect(await failingOn(readsCourseOnce)).not.toEqual([]);
  });

  it('catch the version that asks for reviews that are already loaded', async () => {
    expect(await failingOn(ignoresLoadedCourse)).not.toEqual([]);
  });

  it('catch the version that stops loading after one error', async () => {
    expect(await failingOn(diesAfterError)).not.toEqual([]);
  });

  it('catch the version that sends decisions in parallel', async () => {
    expect(await failingOn(moderatesInParallel)).not.toEqual([]);
  });

  it('catch the version that sends Reject as approval', async () => {
    expect(await failingOn(rejectApproves)).not.toEqual([]);
  });
});
