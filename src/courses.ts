export interface Course {
  id: number;
  title: string;
  price: number;
}

export interface CartLine {
  courseId: number;
  title: string;
  price: number;
  seats: number;
}

export const COURSES: Course[] = [
  { id: 1, title: 'Angular Basics', price: 40 },
  { id: 2, title: 'RxJS in Practice', price: 60 },
  { id: 3, title: 'Testing Angular Apps', price: 50 },
];

/** Промокоды и скидка в процентах. Код сравнивается в верхнем регистре. */
export const PROMO_CODES: Record<string, number> = {
  SPRING10: 10,
  TEAM25: 25,
};
