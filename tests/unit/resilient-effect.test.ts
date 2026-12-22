import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { type Action, ScannedActionsSubject, Store, provideState, provideStore } from '@ngrx/store';
import { Subject, defer } from 'rxjs';

import { ApiError, DashboardApi } from '../../src/dashboard-api';
import { DashboardPageActions } from '../../src/dashboard.actions';
import * as dashboardEffects from '../../src/dashboard.effects';
import { dashboardFeature } from '../../src/dashboard.feature';
import type { DashboardStats } from '../../src/dashboard.models';
import { MAX_RETRIES, isRetryable, retryDelay } from '../../src/retry-policy';

/**
 * Fake DashboardApi. Like HttpClient, the Observable is cold: every subscription is a new attempt,
 * so retry() really sends the request again. Each attempt is a Subject the test answers or fails.
 */
class FakeDashboardApi implements DashboardApi {
  readonly attempts: Subject<DashboardStats>[] = [];

  loadStats() {
    return defer(() => {
      const attempt = new Subject<DashboardStats>();
      this.attempts.push(attempt);
      return attempt.asObservable();
    });
  }

  attempt(index: number): Subject<DashboardStats> {
    const attempt = this.attempts[index];
    if (!attempt) throw new Error(`The API got ${this.attempts.length} attempt(s), the test expected attempt #${index + 1}`);
    return attempt;
  }

  answer(index: number, stats: DashboardStats): void {
    this.attempt(index).next(stats);
    this.attempt(index).complete();
  }

  fail(index: number, status: number, message: string): void {
    this.attempt(index).error(new ApiError(status, message));
  }
}

const stats: DashboardStats = { activeStudents: 128, lessonsCompleted: 940 };

function setup() {
  const api = new FakeDashboardApi();
  TestBed.configureTestingModule({
    providers: [
      provideStore(),
      provideState(dashboardFeature),
      provideEffects(dashboardEffects),
      { provide: DashboardApi, useValue: api },
    ],
  });
  const store = TestBed.inject(Store);
  const results: Action[] = [];
  TestBed.inject(ScannedActionsSubject).subscribe((action) => {
    if (action.type.startsWith('[Dashboard API]')) results.push(action);
  });
  const state = store.selectSignal(dashboardFeature.selectDashboardState);
  return { api, store, results, state };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('retry policy', () => {
  it('retries network errors and 5xx gateway errors, not client errors', () => {
    expect([0, 500, 502, 503, 504].map((status) => isRetryable(new ApiError(status, 'x')))).toEqual([true, true, true, true, true]);
    expect([400, 401, 403, 404, 422].map((status) => isRetryable(new ApiError(status, 'x')))).toEqual([false, false, false, false, false]);
    expect(isRetryable(new Error('Unexpected token'))).toBe(false);
  });

  it('waits 1 s before the first retry and twice as long before each next one; at most 2 retries', () => {
    expect([1, 2, 3].map(retryDelay)).toEqual([1000, 2000, 4000]);
    expect(MAX_RETRIES).toBe(2);
  });
});

describe('loadStats effect', () => {
  it('a successful first attempt becomes Stats Loaded', () => {
    const { api, store, results, state } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.answer(0, stats);
    expect(results).toEqual([{ type: '[Dashboard API] Stats Loaded', stats }]);
    expect(state().status).toBe('loaded');
  });

  it('a retryable error is retried after 1 s, not right away, and the screen stays in loading', () => {
    const { api, store, results, state } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 503, 'Service unavailable');
    expect(api.attempts).toHaveLength(1);
    expect(state().status).toBe('loading');
    vi.advanceTimersByTime(999);
    expect(api.attempts).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(api.attempts).toHaveLength(2);
    api.answer(1, stats);
    expect(results).toEqual([{ type: '[Dashboard API] Stats Loaded', stats }]);
  });

  it('the second retry waits 2 s more', () => {
    const { api, store } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 0, 'Network error');
    vi.advanceTimersByTime(1000);
    api.fail(1, 502, 'Bad gateway');
    vi.advanceTimersByTime(1999);
    expect(api.attempts).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(api.attempts).toHaveLength(3);
  });

  it('gives up after 3 attempts with Stats Load Failed and the last error text, no more attempts later', () => {
    const { api, store, results, state } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 503, 'Service unavailable');
    vi.advanceTimersByTime(1000);
    api.fail(1, 503, 'Service unavailable');
    vi.advanceTimersByTime(2000);
    api.fail(2, 504, 'Gateway timeout');
    vi.advanceTimersByTime(60_000);
    expect(api.attempts).toHaveLength(3);
    expect(results).toEqual([{ type: '[Dashboard API] Stats Load Failed', error: 'Gateway timeout' }]);
    expect(state().status).toBe('error');
  });

  it('a client error (404) fails right away without retries', () => {
    const { api, store, results } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 404, 'Dashboard not found');
    vi.advanceTimersByTime(60_000);
    expect(api.attempts).toHaveLength(1);
    expect(results).toEqual([{ type: '[Dashboard API] Stats Load Failed', error: 'Dashboard not found' }]);
  });

  it('the effect keeps working after it gave up: Refresh loads again', () => {
    const { api, store, state } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 403, 'Forbidden');
    store.dispatch(DashboardPageActions.refreshClicked());
    expect(api.attempts).toHaveLength(2);
    api.answer(1, stats);
    expect(state().stats).toEqual(stats);
  });

  it('Refresh during the wait before a retry starts a new request at once and drops the pending retry', () => {
    const { api, store } = setup();
    store.dispatch(DashboardPageActions.opened());
    api.fail(0, 503, 'Service unavailable');
    vi.advanceTimersByTime(500);
    store.dispatch(DashboardPageActions.refreshClicked());
    expect(api.attempts).toHaveLength(2);
    vi.advanceTimersByTime(60_000);
    expect(api.attempts).toHaveLength(2);
  });
});
