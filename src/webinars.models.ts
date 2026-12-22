/**
 * Вебинар учебной платформы. startsAt — дата и время в формате ISO, строки сравниваются как даты.
 * seatsLeft — сколько мест ещё свободно.
 *
 * Этот файл менять не нужно.
 */
export interface Webinar {
  id: number;
  title: string;
  startsAt: string;
  seatsLeft: number;
}

/** Какие вебинары показывать: все, мои (записан) или те, куда ещё можно записаться. */
export type WebinarsFilter = 'all' | 'booked' | 'available';

export interface WebinarsState {
  webinars: Webinar[];
  bookedIds: number[];
  filter: WebinarsFilter;
}
