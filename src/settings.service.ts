import { Injectable, computed, signal } from '@angular/core';

import { CHANNELS, DEFAULT_SETTINGS, type Channel, type Settings, type Topic } from './settings';

/**
 * Настройки ученика: профиль, уведомления, плеер.
 *
 * TODO: обновления копируют настройки целиком, поэтому после любой правки все вложенные
 * объекты новые, и каждый, кто читает player или activeChannels, пересчитывается зря.
 * Копируй только то, что меняется, а activeChannels не должен будить читателей,
 * если список каналов остался тем же. Правила — в задании к уроку.
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _settings = signal<Settings>(structuredClone(DEFAULT_SETTINGS));

  readonly settings = this._settings.asReadonly();
  readonly profile = computed(() => this._settings().profile);
  readonly player = computed(() => this._settings().player);
  readonly notifications = computed(() => this._settings().notifications);

  readonly activeChannels = computed(() =>
    CHANNELS.filter((channel) => Object.values(this._settings().notifications[channel]).some(Boolean)),
  );

  rename(displayName: string): void {
    const name = displayName.trim();
    if (!name) return;
    const next = structuredClone(this._settings());
    next.profile.displayName = name;
    this._settings.set(next);
  }

  setSpeed(speed: number): void {
    const next = structuredClone(this._settings());
    next.player.speed = Math.min(2, Math.max(0.5, speed));
    this._settings.set(next);
  }

  toggleNotification(channel: Channel, topic: Topic): void {
    const next = structuredClone(this._settings());
    next.notifications[channel][topic] = !next.notifications[channel][topic];
    this._settings.set(next);
  }

  reset(): void {
    this._settings.set(structuredClone(DEFAULT_SETTINGS));
  }
}
