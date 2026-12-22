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
  {
    name: 'Seat Booked does not change the state it receives',
    run: ({ reducer }) => {
      const before = loaded(reducer);
      const copy = structuredClone(before);
      reducer(before, WebinarsActions.seatBooked({ id: 1 }));
      expect(before).toEqual(copy);
    },
  },
  {
    name: 'a full webinar cannot be booked: the same state comes back',
    run: ({ reducer }) => {
      const before = loaded(reducer);
      expect(reducer(before, WebinarsActions.seatBooked({ id: 2 }))).toBe(before);
    },
  },
  {
    name: 'booking the same webinar twice takes one seat',
    run: ({ reducer }) => {
      const once = reducer(loaded(reducer), WebinarsActions.seatBooked({ id: 3 }));
      const twice = reducer(once, WebinarsActions.seatBooked({ id: 3 }));
      expect(twice).toBe(once);
      expect(twice.webinars[2]?.seatsLeft).toBe(4);
    },
  },
  {
    name: 'Booking Canceled gives the seat back; canceling a webinar that is not booked changes nothing',
    run: ({ reducer }) => {
      const start = loaded(reducer);
      const booked = reducer(start, WebinarsActions.seatBooked({ id: 3 }));
      const canceled = reducer(booked, WebinarsActions.bookingCanceled({ id: 3 }));
      expect(canceled.webinars).toEqual(start.webinars);
      expect(canceled.bookedIds).toEqual([]);
      expect(reducer(start, WebinarsActions.bookingCanceled({ id: 1 }))).toBe(start);
    },
  },
  {
    name: 'Webinars Loaded drops bookings of webinars that are no longer in the list',
    run: ({ reducer }) => {
      const booked = reducer(reducer(loaded(reducer), WebinarsActions.seatBooked({ id: 1 })), WebinarsActions.seatBooked({ id: 3 }));
      const reloaded = reducer(booked, WebinarsActions.webinarsLoaded({ webinars: [ngrx] }));
      expect(reloaded.bookedIds).toEqual([3]);
    },
  },
  {
    name: 'selectVisibleWebinars sorts by start time and applies the filter',
    run: ({ reducer, selectVisibleWebinars }) => {
      const booked = reducer(loaded(reducer), WebinarsActions.seatBooked({ id: 1 }));
      const titles = (state: WebinarsState) => selectVisibleWebinars({ webinars: state }).map((webinar) => webinar.id);
      expect(titles(booked)).toEqual([2, 3, 1]);
      expect(titles(reducer(booked, WebinarsActions.filterChanged({ filter: 'booked' })))).toEqual([1]);
      expect(titles(reducer(booked, WebinarsActions.filterChanged({ filter: 'available' })))).toEqual([3]);
    },
  },
  {
    name: 'the projector of selectVisibleWebinars: "available" leaves out full and booked webinars',
    run: ({ selectVisibleWebinars, selectBookedCount }) => {
      expect(selectVisibleWebinars.projector([signals, forms, ngrx], [3], 'available')).toEqual([signals]);
      expect(selectBookedCount.projector([1, 3])).toBe(2);
    },
  },
];
