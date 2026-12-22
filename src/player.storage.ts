import type { EnvironmentProviders } from '@angular/core';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';

import { LessonState } from './lesson.state';
import { PlayerState } from './player.state';

/**
 * Стор приложения с сохранением в localStorage.
 *
 * TODO: сейчас в localStorage уходит всё состояние целиком, включая открытый урок и всплывающее сообщение,
 * а сломанное или старое сохранённое значение попадает в стор как есть.
 * Сохраняй только настройки плеера и проверяй то, что прочитал. Правила — в задании к уроку.
 */
export function providePlayerStore(): EnvironmentProviders {
  return provideStore([PlayerState, LessonState], withNgxsStoragePlugin({ keys: '*' }));
}
