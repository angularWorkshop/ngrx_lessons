import { TestBed } from '@angular/core/testing';
import { provideEffects } from '@ngrx/effects';
import { type Action, ScannedActionsSubject, Store, provideState, provideStore } from '@ngrx/store';
import { Subject } from 'rxjs';

import { LearningApi } from '../../src/learning-api';
import { LessonPlayerActions, LessonsSearchActions, QuizPageActions } from '../../src/learning.actions';
import { learningFeature } from '../../src/learning.feature';
import type { Lesson } from '../../src/learning.models';
import * as progressEffects from '../../src/progress.effects';
import * as quizEffects from '../../src/quiz.effects';
import * as searchEffects from '../../src/search.effects';

/** One request to the fake API: the test answers it when it wants. */
class Call<T, A> {
  readonly response = new Subject<T>();
  constructor(readonly arg: A) {}
  get active(): boolean {
    return this.response.observed;
  }
  answer(value: T): void {
    this.response.next(value);
    this.response.complete();
  }
  fail(message: string): void {
    this.response.error(new Error(message));
  }
}

class FakeLearningApi implements LearningApi {
  readonly searches: Call<Lesson[], string>[] = [];
  readonly saves: Call<void, number>[] = [];
  readonly submits: Call<{ score: number }, number[]>[] = [];

  search(query: string) {
    return this.track(this.searches, new Call<Lesson[], string>(query));
  }
  markCompleted(lessonId: number) {
    return this.track(this.saves, new Call<void, number>(lessonId));
  }
  submitQuiz(answers: number[]) {
    return this.track(this.submits, new Call<{ score: number }, number[]>(answers));
  }

  private track<T, A>(list: Call<T, A>[], call: Call<T, A>) {
    list.push(call);
    return call.response.asObservable();
  }
}

function at<T>(list: T[], index: number, what: string): T {
  const item = list[index];
  if (!item) throw new Error(`Expected ${what} #${index + 1}, but there were only ${list.length}`);
  return item;
}

const signals: Lesson = { id: 1, title: 'Signals' };
const signalInputs: Lesson = { id: 2, title: 'Signal inputs' };

function setup() {
  const api = new FakeLearningApi();
  TestBed.configureTestingModule({
    providers: [
      provideStore(),
      provideState(learningFeature),
      provideEffects(searchEffects, progressEffects, quizEffects),
      { provide: LearningApi, useValue: api },
    ],
  });
  const store = TestBed.inject(Store);
  const api$: Action[] = [];
  TestBed.inject(ScannedActionsSubject).subscribe((action) => {
    if (action.type.startsWith('[Learning API]')) api$.push(action);
  });
  const state = store.selectSignal(learningFeature.selectLearningState);
  return { api, store, apiActions: api$, state };
}

describe('search: the latest query wins (switchMap)', () => {
  it('a new query unsubscribes from the previous request', () => {
    const { api, store } = setup();
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'sig' }));
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'signal in' }));
    expect(api.searches).toHaveLength(2);
    expect(at(api.searches, 0, 'search').active).toBe(false);
    expect(at(api.searches, 1, 'search').active).toBe(true);
  });

  it('only the answer of the latest query reaches the state', () => {
    const { api, store, apiActions, state } = setup();
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'sig' }));
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'signal in' }));
    at(api.searches, 1, 'search').answer([signalInputs]);
    at(api.searches, 0, 'search').answer([signals, signalInputs]);
    expect(apiActions).toEqual([{ type: '[Learning API] Search Succeeded', lessons: [signalInputs] }]);
    expect(state().results).toEqual([signalInputs]);
  });

  it('a failed search becomes Search Failed and the next query still runs', () => {
    const { api, store, apiActions } = setup();
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'sig' }));
    at(api.searches, 0, 'search').fail('Search is down');
    store.dispatch(LessonsSearchActions.queryChanged({ query: 'res' }));
    expect(apiActions).toEqual([{ type: '[Learning API] Search Failed', error: 'Search is down' }]);
    expect(api.searches).toHaveLength(2);
  });
});

describe('progress: every save, in order (concatMap)', () => {
  it('the next save starts only after the previous one finished', () => {
    const { api, store } = setup();
    store.dispatch(LessonPlayerActions.lessonCompleted({ lessonId: 1 }));
    store.dispatch(LessonPlayerActions.lessonCompleted({ lessonId: 2 }));
    expect(api.saves.map((c) => c.arg)).toEqual([1]);
    at(api.saves, 0, 'save').answer(undefined);
    expect(api.saves.map((c) => c.arg)).toEqual([1, 2]);
  });

  it('no save is dropped and they are confirmed in the order of the actions', () => {
    const { api, store, state } = setup();
    for (const lessonId of [3, 1, 2]) store.dispatch(LessonPlayerActions.lessonCompleted({ lessonId }));
    for (let i = 0; i < 3; i++) {
      const call = at(api.saves, i, 'save');
      expect(call.active).toBe(true);
      call.answer(undefined);
    }
    expect(state().savedIds).toEqual([3, 1, 2]);
  });

  it('a failed save is reported and the queue goes on', () => {
    const { api, store, apiActions } = setup();
    store.dispatch(LessonPlayerActions.lessonCompleted({ lessonId: 1 }));
    store.dispatch(LessonPlayerActions.lessonCompleted({ lessonId: 2 }));
    at(api.saves, 0, 'save').fail('Timeout');
    at(api.saves, 1, 'save').answer(undefined);
    expect(apiActions).toEqual([
      { type: '[Learning API] Progress Save Failed', lessonId: 1, error: 'Timeout' },
      { type: '[Learning API] Progress Saved', lessonId: 2 },
    ]);
  });
});

describe('quiz: repeated clicks are ignored while sending (exhaustMap)', () => {
  it('clicks during a submit send nothing, now or later', () => {
    const { api, store, state } = setup();
    store.dispatch(QuizPageActions.submitClicked({ answers: [1, 0, 2] }));
    store.dispatch(QuizPageActions.submitClicked({ answers: [1, 0, 2] }));
    store.dispatch(QuizPageActions.submitClicked({ answers: [1, 0, 2] }));
    expect(api.submits).toHaveLength(1);
    expect(state().quizStatus).toBe('submitting');
    at(api.submits, 0, 'submit').answer({ score: 80 });
    expect(api.submits).toHaveLength(1);
    expect(state().quizStatus).toBe('submitted');
    expect(state().score).toBe(80);
  });

  it('the first submit is not canceled by later clicks', () => {
    const { api, store } = setup();
    store.dispatch(QuizPageActions.submitClicked({ answers: [1] }));
    store.dispatch(QuizPageActions.submitClicked({ answers: [2] }));
    expect(at(api.submits, 0, 'submit').active).toBe(true);
    expect(at(api.submits, 0, 'submit').arg).toEqual([1]);
  });

  it('after a failed submit the next click sends again', () => {
    const { api, store, state } = setup();
    store.dispatch(QuizPageActions.submitClicked({ answers: [1] }));
    at(api.submits, 0, 'submit').fail('Server unavailable');
    expect(state().quizStatus).toBe('error');
    store.dispatch(QuizPageActions.submitClicked({ answers: [1] }));
    expect(api.submits).toHaveLength(2);
  });
});
