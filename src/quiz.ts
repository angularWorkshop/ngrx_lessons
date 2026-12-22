export interface Answer {
  id: number;
  text: string;
  correct: boolean;
}

export interface Question {
  id: number;
  text: string;
  answers: Answer[];
}

export interface QuizSettings {
  shuffle: boolean;
  timeLimit: number | null;
}

export interface QuizState {
  title: string;
  questions: Question[];
  settings: QuizSettings;
}

/** Черновик теста в редакторе урока. Этот файл менять не нужно. */
export const initialQuizState: QuizState = {
  title: 'Angular signals',
  questions: [
    {
      id: 1,
      text: 'What does computed return?',
      answers: [
        { id: 1, text: 'A read-only signal', correct: true },
        { id: 2, text: 'A Promise', correct: false },
      ],
    },
    {
      id: 2,
      text: 'Which method replaces the value of a signal?',
      answers: [{ id: 1, text: 'set', correct: false }],
    },
  ],
  settings: { shuffle: false, timeLimit: null },
};
