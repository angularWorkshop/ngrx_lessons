export interface Message {
  id: number;
  from: string;
  subject: string;
  read: boolean;
}

/** Сообщения от преподавателей, с которыми открывается почта. Каждый вызов возвращает новые объекты. */
export function createMessages(): Message[] {
  return [
    { id: 1, from: 'Anna', subject: 'Your homework is checked', read: false },
    { id: 2, from: 'Pavel', subject: 'Webinar on Friday', read: true },
    { id: 3, from: 'Anna', subject: 'New lesson is open', read: false },
    { id: 4, from: 'Support', subject: 'Welcome to the course', read: true },
  ];
}
