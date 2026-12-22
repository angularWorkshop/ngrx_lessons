export interface DashboardStats {
  activeStudents: number;
  lessonsCompleted: number;
}

export type DashboardStatus = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Состояние дашборда преподавателя.
 *
 * Этот файл менять не нужно.
 */
export interface DashboardState {
  stats: DashboardStats | null;
  status: DashboardStatus;
  error: string | null;
}

export const initialDashboardState: DashboardState = { stats: null, status: 'idle', error: null };
