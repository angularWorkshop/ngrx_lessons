export type Channel = 'email' | 'push';
export type Topic = 'lessons' | 'payments';

export interface Settings {
  profile: { displayName: string; timezone: string };
  notifications: Record<Channel, Record<Topic, boolean>>;
  player: { speed: number; subtitles: boolean };
}

export const CHANNELS: readonly Channel[] = ['email', 'push'];
export const TOPICS: readonly Topic[] = ['lessons', 'payments'];

/**
 * Настройки нового ученика. Этот файл менять не нужно.
 */
export const DEFAULT_SETTINGS: Settings = {
  profile: { displayName: 'New student', timezone: 'UTC' },
  notifications: {
    email: { lessons: true, payments: false },
    push: { lessons: false, payments: false },
  },
  player: { speed: 1, subtitles: true },
};
