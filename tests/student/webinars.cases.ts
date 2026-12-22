import { WebinarsActions } from '../../src/webinars.actions';
import type { Webinar, WebinarsState } from '../../src/webinars.models';
import type { StudentCase } from '../student-case';
import type { WebinarsContext } from './context';

const signals: Webinar = { id: 1, title: 'Signals in practice', startsAt: '2027-01-20T17:00:00Z', seatsLeft: 2 };
const forms: Webinar = { id: 2, title: 'Typed forms', startsAt: '2027-01-12T17:00:00Z', seatsLeft: 0 };
const ngrx: Webinar = { id: 3, title: 'NgRx effects', startsAt: '2027-01-15T17:00:00Z', seatsLeft: 5 };

const loaded = (reducer: WebinarsContext['reducer']): WebinarsState =>
  reducer(undefined, WebinarsActions.webinarsLoaded({ webinars: [signals, forms, ngrx] }));

export const cases: StudentCase<WebinarsContext>[] = [
  {
    name: 'starts with no webinars, no bookings and the "all" filter',
    run: ({ reducer }) => {
      expect(reducer(undefined, { type: '@@init' })).toEqual({ webinars: [], bookedIds: [], filter: 'all' });
    },
  },
  {
    name: 'Seat Booked takes one seat and records the booking; other webinars stay the same objects',
    run: ({ reducer }) => {
      const before = loaded(reducer);
      const after = reducer(before, WebinarsActions.seatBooked({ id: 1 }));
      expect(after.webinars[0]).toEqual({ ...signals, seatsLeft: 1 });
      expect(after.bookedIds).toEqual([1]);
      expect(after.webinars[1]).toBe(before.webinars[1]);
      expect(after.webinars[2]).toBe(before.webinars[2]);
    },
  },
  // TODO: add checks for the rest of the behavior rules from the task.
  // Each check gets the reducer and the selectors; it builds the states it needs itself.
  // The checks must pass on the real feature and catch every broken copy in tests/unit/mutants/.
];
