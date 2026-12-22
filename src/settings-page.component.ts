import { Component, inject } from '@angular/core';

import { SettingsService } from './settings.service';

/**
 * Страница настроек.
 *
 * TODO: добавь строку активных каналов и по флажку на каждую пару «канал — тема»
 * (CHANNELS и TOPICS в settings.ts). Формат и data-testid — в задании к уроку.
 */
@Component({
  selector: 'app-settings-page',
  template: `
    <h2 data-testid="name">{{ settings.profile().displayName }}</h2>
    <p data-testid="speed">Speed: {{ settings.player().speed }}x</p>
  `,
})
export class SettingsPageComponent {
  protected readonly settings = inject(SettingsService);
}
