import type { ActionReducer, MemoizedSelector } from '@ngrx/store';

import { webinarsFeature } from '../../src/webinars.feature';
import type { Webinar, WebinarsState } from '../../src/webinars.models';

/** The whole store state as the selectors see it: the feature lives under the "webinars" key. */
export interface RootState {
  webinars: WebinarsState;
}

/** What every check receives: the reducer and the selectors under test. */
export interface WebinarsContext {
  reducer: ActionReducer<WebinarsState>;
  selectVisibleWebinars: MemoizedSelector<RootState, Webinar[]>;
  selectBookedCount: MemoizedSelector<RootState, number>;
}

/**
 * Gives a check the reducer and selectors of a feature: the real webinarsFeature by default,
 * or a broken copy from tests/unit/mutants/. Selector caches are cleared, so a check never sees
 * a result memoized by the previous one.
 */
export function makeContext(feature: WebinarsContext = webinarsFeature): WebinarsContext {
  feature.selectVisibleWebinars.release();
  feature.selectBookedCount.release();
  return {
    reducer: feature.reducer,
    selectVisibleWebinars: feature.selectVisibleWebinars,
    selectBookedCount: feature.selectBookedCount,
  };
}
