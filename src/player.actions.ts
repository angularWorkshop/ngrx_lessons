/** Скорости, которые есть в плеере. Другие значения не принимаются. */
export const SPEEDS: readonly number[] = [0.75, 1, 1.25, 1.5, 2];

export class SetSpeed {
  static readonly type = '[Player] Set Speed';
  constructor(readonly speed: number) {}
}

export class ToggleSubtitles {
  static readonly type = '[Player] Toggle Subtitles';
}

export class ToggleBookmark {
  static readonly type = '[Player] Toggle Bookmark';
  constructor(readonly lessonId: number) {}
}

export class DismissNotice {
  static readonly type = '[Player] Dismiss Notice';
}
