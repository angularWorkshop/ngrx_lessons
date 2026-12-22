// A broken copy of src/webinars.feature.ts: Seat Booked changes the state it receives.
import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { WebinarsActions } from '../../../src/webinars.actions';
import type { Webinar, WebinarsState } from '../../../src/webinars.models';

const initialWebinarsState: WebinarsState = { webinars: [], bookedIds: [], filter: 'all' };

const changeSeats = (webinars: Webinar[], id: number, delta: number) =>
  webinars.map((webinar) => (webinar.id === id ? { ...webinar, seatsLeft: webinar.seatsLeft + delta } : webinar));

export const mutatesState = createFeature({
  name: 'webinars',
  reducer: createReducer(
    initialWebinarsState,
    on(WebinarsActions.webinarsLoaded, (state, { webinars }) => ({
      ...state,
      webinars,
      bookedIds: state.bookedIds.filter((id) => webinars.some((webinar) => webinar.id === id)),
    })),
    on(WebinarsActions.seatBooked, (state, { id }) => {
      const webinar = state.webinars.find((item) => item.id === id);
      if (!webinar || webinar.seatsLeft === 0 || state.bookedIds.includes(id)) return state;
      state.bookedIds.push(id);
      return { ...state, webinars: changeSeats(state.webinars, id, -1) };
    }),
    on(WebinarsActions.bookingCanceled, (state, { id }) => {
      if (!state.bookedIds.includes(id)) return state;
      return {
        ...state,
        webinars: changeSeats(state.webinars, id, 1),
        bookedIds: state.bookedIds.filter((bookedId) => bookedId !== id),
      };
    }),
    on(WebinarsActions.filterChanged, (state, { filter }) => ({ ...state, filter })),
  ),
  extraSelectors: ({ selectWebinars, selectBookedIds, selectFilter }) => ({
    selectVisibleWebinars: createSelector(selectWebinars, selectBookedIds, selectFilter, (webinars, bookedIds, filter) =>
      webinars
        .filter((webinar) => {
          if (filter === 'booked') return bookedIds.includes(webinar.id);
          if (filter === 'available') return webinar.seatsLeft > 0 && !bookedIds.includes(webinar.id);
          return true;
        })
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    ),
    selectBookedCount: createSelector(selectBookedIds, (bookedIds) => bookedIds.length),
  }),
});
