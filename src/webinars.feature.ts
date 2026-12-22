import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { WebinarsActions } from './webinars.actions';
import type { Webinar, WebinarsState } from './webinars.models';

/**
 * Запись на вебинары: редьюсер и селекторы. Код рабочий, менять его не нужно:
 * в этом уроке ты пишешь к нему проверки.
 */
export const initialWebinarsState: WebinarsState = { webinars: [], bookedIds: [], filter: 'all' };

const changeSeats = (webinars: Webinar[], id: number, delta: number) =>
  webinars.map((webinar) => (webinar.id === id ? { ...webinar, seatsLeft: webinar.seatsLeft + delta } : webinar));

export const webinarsFeature = createFeature({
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
      return { ...state, webinars: changeSeats(state.webinars, id, -1), bookedIds: [...state.bookedIds, id] };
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
