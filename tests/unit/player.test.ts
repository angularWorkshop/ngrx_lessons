import { TestBed } from '@angular/core/testing';
import { Store } from '@ngxs/store';

import { OpenLesson, type LessonStateModel } from '../../src/lesson.state';
import { DismissNotice, SetSpeed, ToggleBookmark, ToggleSubtitles } from '../../src/player.actions';
import { PlayerState, type PlayerStateModel } from '../../src/player.state';
import { providePlayerStore } from '../../src/player.storage';

const KEY = 'edutec:player';

/** Starts the app: a fresh store reads localStorage the way it does after a page reload. */
function start() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [providePlayerStore()] });
  const store = TestBed.inject(Store);
  const player = () => store.snapshot().player as PlayerStateModel;
  return { store, player };
}

const saved = () => {
  const text = localStorage.getItem(KEY);
  return text === null ? null : (JSON.parse(text) as unknown);
};

beforeEach(() => localStorage.clear());

describe('PlayerState: actions', () => {
  it('SetSpeed accepts only speeds from SPEEDS and writes a notice', () => {
    const { store, player } = start();
    store.dispatch(new SetSpeed(1.5));
    expect(player().speed).toBe(1.5);
    expect(player().notice).toBe('Speed: 1.5x');
    store.dispatch(new SetSpeed(3));
    expect(player().speed).toBe(1.5);
  });

  it('ToggleSubtitles switches subtitles and says which way', () => {
    const { store, player } = start();
    store.dispatch(new ToggleSubtitles());
    expect(player()).toMatchObject({ subtitles: true, notice: 'Subtitles on' });
    store.dispatch(new ToggleSubtitles());
    expect(player()).toMatchObject({ subtitles: false, notice: 'Subtitles off' });
  });

  it('ToggleBookmark adds a lesson to the end and removes it on the second call', () => {
    const { store, player } = start();
    store.reset({ ...store.snapshot(), player: { ...player(), bookmarks: [7] } });
    store.dispatch(new ToggleBookmark(3));
    expect(player()).toMatchObject({ bookmarks: [7, 3], notice: 'Bookmark added' });
    store.dispatch(new ToggleBookmark(7));
    expect(player()).toMatchObject({ bookmarks: [3], notice: 'Bookmark removed' });
  });

  it('DismissNotice clears the notice', () => {
    const { store, player } = start();
    store.dispatch(new ToggleSubtitles());
    store.dispatch(new DismissNotice());
    expect(store.selectSnapshot(PlayerState.notice)).toBeNull();
    expect(player().subtitles).toBe(true);
  });
});

describe('PlayerState: localStorage', () => {
  it('every change is saved under "edutec:player" without the notice', () => {
    const { store } = start();
    store.dispatch(new SetSpeed(1.25));
    expect(saved()).toEqual({ speed: 1.25, subtitles: false, bookmarks: [] });
    store.dispatch(new ToggleBookmark(4));
    expect(saved()).toEqual({ speed: 1.25, subtitles: false, bookmarks: [4] });
  });

  it('after a reload speed, subtitles and bookmarks come back, the notice does not', () => {
    const first = start();
    first.store.dispatch(new SetSpeed(2));
    first.store.dispatch(new ToggleSubtitles());
    first.store.dispatch(new ToggleBookmark(5));
    const { player } = start();
    expect(player()).toEqual({ speed: 2, subtitles: true, bookmarks: [5], notice: null });
  });

  it('the open lesson is neither saved nor restored', () => {
    const first = start();
    first.store.dispatch(new OpenLesson(5, 'Selectors'));
    expect(localStorage.getItem('edutec:lesson')).toBeNull();
    expect(Object.keys(localStorage)).toEqual(['edutec:player']);
    const { store } = start();
    expect(store.snapshot().lesson as LessonStateModel).toEqual({ lessonId: null, title: '' });
  });

  it('a value saved by the old version without bookmarks gets the default for the missing field', () => {
    localStorage.setItem(KEY, JSON.stringify({ speed: 1.25, subtitles: true }));
    const { player } = start();
    expect(player()).toEqual({ speed: 1.25, subtitles: true, bookmarks: [], notice: null });
  });

  it('values of the wrong type or an unknown speed fall back to defaults field by field', () => {
    localStorage.setItem(KEY, JSON.stringify({ speed: 7, subtitles: 'yes', bookmarks: [2, 'x'] }));
    const { player } = start();
    expect(player()).toEqual({ speed: 1, subtitles: false, bookmarks: [], notice: null });
  });

  it('a broken JSON in storage does not break the app: the player starts with defaults', () => {
    localStorage.setItem(KEY, '{"speed": 1.5,');
    const { store, player } = start();
    expect(player()).toEqual({ speed: 1, subtitles: false, bookmarks: [], notice: null });
    store.dispatch(new SetSpeed(0.75));
    expect(saved()).toEqual({ speed: 0.75, subtitles: false, bookmarks: [] });
  });

  it('a notice saved by mistake earlier is not restored', () => {
    localStorage.setItem(KEY, JSON.stringify({ speed: 1.5, subtitles: false, bookmarks: [], notice: 'Speed: 1.5x' }));
    const { player } = start();
    expect(player().notice).toBeNull();
    expect(player().speed).toBe(1.5);
  });
});
