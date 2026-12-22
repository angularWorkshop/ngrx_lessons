export interface Payment {
  id: number;
  student: string;
  /** Сумма в рублях. */
  amount: number;
  /** Дата оплаты, YYYY-MM-DD. */
  date: string;
}

const STUDENTS = ['Anna Petrova', 'Boris Ivanov', 'Daria Kim', 'Egor Smirnov', 'Maria Lebedeva'];

/**
 * Оплаты курсов для админки: 23 записи, по одной в день начиная с 1 декабря.
 * Суммы повторяются, чтобы при сортировке по сумме были одинаковые значения.
 * Сервера нет: в этом уроке важен адрес страницы. Этот файл менять не нужно.
 */
export const PAYMENTS: Payment[] = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  student: STUDENTS[index % STUDENTS.length] ?? 'Unknown',
  amount: [4900, 9900, 2900, 14900][index % 4] ?? 0,
  date: `2026-12-${String(index + 1).padStart(2, '0')}`,
}));

/** Строк на странице. */
export const PAGE_SIZE = 5;
