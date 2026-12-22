import { TestBed } from '@angular/core/testing';

import { initialQuizState, type QuizState } from '../../src/quiz';
import { QuizEditorComponent } from '../../src/quiz-editor.component';
import { QuizStore } from '../../src/quiz-store';
import { addAnswer, addQuestion, markCorrect, removeAnswer, renameQuiz, setTimeLimit, toggleShuffle } from '../../src/quiz-updates';

const pristine = structuredClone(initialQuizState);

function draft(): QuizState {
  return structuredClone(pristine);
}

function question(state: Partial<QuizState>, index: number) {
  const found = state.questions?.[index];
  if (!found) throw new Error(`The updater result has no question #${index + 1}`);
  return found;
}

describe('quiz updaters: pure functions for patchState', () => {
  it('renameQuiz returns only the new title', () => {
    expect(renameQuiz('Signals quiz')(draft())).toEqual({ title: 'Signals quiz' });
  });

  it('addAnswer copies the changed question and its answers, keeps the other question and does not touch the input', () => {
    const state = draft();
    const result = addAnswer(1, 'An Observable')(state);
    expect(state).toEqual(pristine);
    expect(result.questions).not.toBe(state.questions);
    expect(question(result, 0)).not.toBe(state.questions[0]);
    expect(question(result, 0).answers).not.toBe(state.questions[0]?.answers);
    expect(question(result, 1)).toBe(state.questions[1]);
    expect(question(result, 0).answers[0]).toBe(state.questions[0]?.answers[0]);
  });

  it('addAnswer appends an answer with the next id in that question and correct: false', () => {
    const result = addAnswer(1, 'An Observable')(draft());
    expect(question(result, 0).answers.at(-1)).toEqual({ id: 3, text: 'An Observable', correct: false });
  });

  it('markCorrect leaves exactly one correct answer in the question', () => {
    const state = draft();
    const withSecond = { ...state, ...addAnswer(2, 'update')(state) };
    const result = markCorrect(2, 1)(withSecond);
    expect(question(result, 1).answers.map((a) => a.correct)).toEqual([true, false]);
    expect(question(result, 0)).toBe(withSecond.questions[0]);
    const again = markCorrect(1, 2)(state);
    expect(question(again, 0).answers.map((a) => a.correct)).toEqual([false, true]);
    expect(state).toEqual(pristine);
  });

  it('an unknown question or answer id returns {}: nothing changes', () => {
    const state = draft();
    expect(markCorrect(99, 1)(state)).toEqual({});
    expect(markCorrect(1, 99)(state)).toEqual({});
    expect(removeAnswer(1, 99)(state)).toEqual({});
    expect(addAnswer(99, 'x')(state)).toEqual({});
  });

  it('removeAnswer removes the answer from a copy of the question', () => {
    const state = draft();
    const result = removeAnswer(1, 2)(state);
    expect(question(result, 0).answers.map((a) => a.id)).toEqual([1]);
    expect(state.questions[0]?.answers).toHaveLength(2);
  });

  it('setTimeLimit and toggleShuffle return a new settings object with the other setting kept', () => {
    const state = draft();
    const limit = setTimeLimit(15)(state);
    expect(limit).toEqual({ settings: { shuffle: false, timeLimit: 15 } });
    expect(limit.settings).not.toBe(state.settings);
    const shuffled = toggleShuffle()({ ...state, settings: { shuffle: false, timeLimit: 15 } });
    expect(shuffled).toEqual({ settings: { shuffle: true, timeLimit: 15 } });
    expect(state.settings).toEqual({ shuffle: false, timeLimit: null });
  });

  it('addQuestion appends a question with the next id and no answers', () => {
    const result = addQuestion('What is patchState for?')(draft());
    expect(result.questions?.map((q) => q.id)).toEqual([1, 2, 3]);
    expect(result.questions?.at(-1)).toEqual({ id: 3, text: 'What is patchState for?', answers: [] });
  });
});

describe('QuizStore', () => {
  it('methods change the state through patchState: new references, invalidCount recomputes', () => {
    const store = TestBed.inject(QuizStore);
    const before = store.questions();
    expect(store.invalidCount()).toBe(1);
    store.markCorrect(2, 1);
    expect(store.questions()).not.toBe(before);
    expect(store.invalidCount()).toBe(0);
    store.addQuestion('What is patchState for?');
    expect(store.invalidCount()).toBe(1);
    store.rename('Signals quiz');
    expect(store.title()).toBe('Signals quiz');
  });

  it('a change of settings keeps the questions array, a change of questions keeps settings', () => {
    const store = TestBed.inject(QuizStore);
    const questions = store.questions();
    const settings = store.settings();
    store.toggleShuffle();
    store.setTimeLimit(20);
    expect(store.questions()).toBe(questions);
    expect(store.settings()).toEqual({ shuffle: true, timeLimit: 20 });
    const settingsAfter = store.settings();
    store.addAnswer(2, 'update');
    expect(store.settings()).toBe(settingsAfter);
    expect(settings).toEqual({ shuffle: false, timeLimit: null });
  });

  it('a call with an unknown id keeps the same questions array', () => {
    const store = TestBed.inject(QuizStore);
    const questions = store.questions();
    store.markCorrect(99, 1);
    store.removeAnswer(1, 99);
    expect(store.questions()).toBe(questions);
  });

  it('initialQuizState stays untouched after a series of changes', () => {
    const store = TestBed.inject(QuizStore);
    store.addAnswer(1, 'An Observable');
    store.markCorrect(1, 3);
    store.removeAnswer(2, 1);
    store.toggleShuffle();
    expect(initialQuizState).toEqual(pristine);
  });
});

describe('QuizEditorComponent (OnPush)', () => {
  it('redraws after store changes: new answer, correct answer, counter', () => {
    const store = TestBed.inject(QuizStore);
    const fixture = TestBed.createComponent(QuizEditorComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const answers = (index: number) =>
      [...(el.querySelectorAll('[data-testid="question"]')[index]?.querySelectorAll('li') ?? [])].map((li) => li.textContent?.trim());

    store.addAnswer(2, 'update');
    store.markCorrect(2, 1);
    fixture.detectChanges();
    expect(answers(1)).toEqual(['set', 'update']);
    expect(el.querySelectorAll('li.correct')).toHaveLength(2);
    expect(el.querySelector('[data-testid="invalid"]')?.textContent?.trim()).toBe('Questions without one correct answer: 0');
  });
});
