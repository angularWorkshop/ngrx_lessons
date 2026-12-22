export interface Student {
  id: number;
  name: string;
  group: string;
  progress: number;
}

export type SortKey = 'name' | 'progress';

/**
 * Студенты потока. Прогресс в процентах: 100 — курс пройден, меньше 30 — студент в зоне риска.
 * Этот файл менять не нужно.
 */
export const STUDENTS: readonly Student[] = [
  { id: 7, name: 'Gleb Orlov', group: 'C', progress: 67 },
  { id: 1, name: 'Anna Petrova', group: 'A', progress: 92 },
  { id: 2, name: 'Boris Ivanov', group: 'B', progress: 15 },
  { id: 3, name: 'Chen Wei', group: 'A', progress: 48 },
  { id: 4, name: 'Daria Smirnova', group: 'B', progress: 100 },
  { id: 5, name: 'Elena Kuznetsova', group: 'C', progress: 25 },
  { id: 6, name: 'Farid Aliyev', group: 'A', progress: 0 },
  { id: 8, name: 'Hanna Mueller', group: 'B', progress: 33 },
];
