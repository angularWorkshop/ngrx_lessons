/** Студент в админке учебной платформы. */
export interface Student {
  id: number;
  name: string;
  group: string;
}

/** Ответ GET /api/students: одна страница и сколько всего студентов нашлось. */
export interface StudentsPage {
  items: Student[];
  total: number;
}

/** Сколько студентов на странице: уходит на сервер параметром size. */
export const PAGE_SIZE = 10;

/** Короче этого запрос на сервер не уходит. */
export const MIN_QUERY_LENGTH = 2;
