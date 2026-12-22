import { failingCases } from '../student-case';
import { type WebinarsContext, makeContext } from '../student/context';
import { cases } from '../student/webinars.cases';
import { availableShowsBooked } from './mutants/available-shows-booked';
import { booksTwice } from './mutants/books-twice';
import { booksWithoutSeats } from './mutants/books-without-seats';
import { cancelAddsSeat } from './mutants/cancel-adds-seat';
import { mutatesState } from './mutants/mutates-state';

const failingOn = (feature: WebinarsContext) => failingCases(cases, () => makeContext(feature));

describe('your checks in tests/student/webinars.cases.ts', () => {
  it('there are at least 6 of them', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
  });

  it('all of them pass on the real feature', async () => {
    expect(await failingCases(cases, () => makeContext())).toEqual([]);
  });

  it('catch the version that books a webinar with no seats left', async () => {
    expect(await failingOn(booksWithoutSeats)).not.toEqual([]);
  });

  it('catch the version that takes another seat when the same webinar is booked again', async () => {
    expect(await failingOn(booksTwice)).not.toEqual([]);
  });

  it('catch the version that changes the state it receives', async () => {
    expect(await failingOn(mutatesState)).not.toEqual([]);
  });

  it('catch the version that gives an extra seat when a webinar that is not booked is canceled', async () => {
    expect(await failingOn(cancelAddsSeat)).not.toEqual([]);
  });

  it('catch the version whose "available" filter keeps webinars you have already booked', async () => {
    expect(await failingOn(availableShowsBooked)).not.toEqual([]);
  });
});
