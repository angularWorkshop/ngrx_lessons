export type TaskStatus = 'todo' | 'doing' | 'done';

export const STATUSES: TaskStatus[] = ['todo', 'doing', 'done'];

export const PEOPLE = ['ann', 'max'];

export interface Task {
  id: number;
  boardId: string;
  title: string;
  status: TaskStatus;
  assignee: string;
}

export const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));
