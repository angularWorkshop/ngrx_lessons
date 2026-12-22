export interface DraftLesson {
  id: number;
  title: string;
  published: boolean;
}

/**
 * Уроки раздела, с которыми открывается редактор. Каждый вызов возвращает новые объекты.
 * Этот файл менять не нужно.
 */
export function createDraftLessons(): DraftLesson[] {
  return [
    { id: 1, title: 'Why state matters', published: true },
    { id: 2, title: 'Signals recap', published: false },
    { id: 3, title: 'Derived state', published: true },
    { id: 4, title: 'Async data', published: false },
  ];
}
