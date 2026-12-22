import { Injectable, computed, signal } from '@angular/core';

import { CHANNELS, DEFAULT_SETTINGS, type Channel, type Settings, type Topic } from './settings';

const sameItems = (a: readonly Channel[], b: readonly Channel[]) => a.length === b.length && a.every((item, i) => item === b[i]);

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _settings = signal<Settings>(DEFAULT_SETTINGS);

  readonly settings = this._settings.asReadonly();
  readonly profile = computed(() => this._settings().profile);
  readonly player = computed(() => this._settings().player);
  readonly notifications = computed(() => this._settings().notifications);

  readonly activeChannels = computed(
    () => CHANNELS.filter((channel) => Object.values(this._settings().notifications[channel]).some(Boolean)),
    { equal: sameItems },
  );

  rename(displayName: string): void {
    const name = displayName.trim();
    if (!name) return;
    this._settings.update((s) => ({ ...s, profile: { ...s.profile, displayName: name } }));
  }

  setSpeed(speed: number): void {
    const value = Math.min(2, Math.max(0.5, speed));
    this._settings.update((s) => ({ ...s, player: { ...s.player, speed: value } }));
  }

  toggleNotification(channel: Channel, topic: Topic): void {
    this._settings.update((s) => ({
      ...s,
      notifications: {
        ...s.notifications,
        [channel]: { ...s.notifications[channel], [topic]: !s.notifications[channel][topic] },
      },
    }));
  }

  reset(): void {
    this._settings.set(DEFAULT_SETTINGS);
  }
}
