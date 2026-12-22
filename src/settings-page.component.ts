import { Component, computed, inject } from '@angular/core';

import { CHANNELS, TOPICS } from './settings';
import { SettingsService } from './settings.service';

@Component({
  selector: 'app-settings-page',
  template: `
    <h2 data-testid="name">{{ settings.profile().displayName }}</h2>
    <p data-testid="speed">Speed: {{ settings.player().speed }}x</p>
    <p data-testid="channels">{{ channelsLabel() }}</p>
    @for (channel of channels; track channel) {
      @for (topic of topics; track topic) {
        <input
          type="checkbox"
          [attr.data-testid]="channel + '-' + topic"
          [checked]="settings.notifications()[channel][topic]"
          (change)="settings.toggleNotification(channel, topic)"
        />
      }
    }
  `,
})
export class SettingsPageComponent {
  protected readonly settings = inject(SettingsService);
  protected readonly channels = CHANNELS;
  protected readonly topics = TOPICS;

  protected readonly channelsLabel = computed(() => {
    const active = this.settings.activeChannels();
    return active.length ? `Active channels: ${active.join(', ')}` : 'No notifications';
  });
}
