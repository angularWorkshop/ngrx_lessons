import { computed, type Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DEFAULT_SETTINGS } from '../../src/settings';
import { SettingsPageComponent } from '../../src/settings-page.component';
import { SettingsService } from '../../src/settings.service';

const DEFAULTS_COPY = structuredClone(DEFAULT_SETTINGS);

/** A computed that reads `source` and counts how many times it had to run. */
function watch<T>(source: Signal<T>) {
  let runs = 0;
  const reader = computed(() => {
    runs++;
    return source();
  });
  reader();
  return { read: () => reader(), runs: () => runs };
}

function setup() {
  return TestBed.inject(SettingsService);
}

describe('SettingsService: nested updates copy only the changed path', () => {
  it('rename gives new settings and a new profile, the old value and the other branches stay the same objects', () => {
    const service = setup();
    const before = service.settings();
    service.rename('  Anna ');
    const after = service.settings();
    expect(after.profile.displayName).toBe('Anna');
    expect(before.profile.displayName).toBe('New student');
    expect(after).not.toBe(before);
    expect(after.profile).not.toBe(before.profile);
    expect(after.notifications).toBe(before.notifications);
    expect(after.player).toBe(before.player);
  });

  it('toggleNotification copies settings, notifications and one channel; the other channel and player are shared', () => {
    const service = setup();
    const before = service.settings();
    service.toggleNotification('email', 'payments');
    const after = service.settings();
    expect(after.notifications.email).toEqual({ lessons: true, payments: true });
    expect(before.notifications.email.payments).toBe(false);
    expect(after.notifications).not.toBe(before.notifications);
    expect(after.notifications.email).not.toBe(before.notifications.email);
    expect(after.notifications.push).toBe(before.notifications.push);
    expect(after.profile).toBe(before.profile);
  });

  it('setSpeed keeps the speed between 0.5 and 2; an empty name is ignored', () => {
    const service = setup();
    service.setSpeed(1.5);
    expect(service.player().speed).toBe(1.5);
    service.setSpeed(3);
    expect(service.player().speed).toBe(2);
    service.setSpeed(0.1);
    expect(service.player().speed).toBe(0.5);
    service.rename('   ');
    expect(service.profile().displayName).toBe('New student');
  });

  it('reset brings back the defaults, and DEFAULT_SETTINGS itself is never changed', () => {
    const service = setup();
    service.rename('Anna');
    service.toggleNotification('push', 'lessons');
    service.setSpeed(2);
    service.reset();
    expect(service.settings()).toEqual(DEFAULTS_COPY);
    expect(DEFAULT_SETTINGS).toEqual(DEFAULTS_COPY);
  });
});

describe('SettingsService: computed values do not wake up readers without a reason', () => {
  it('a reader of player does not run again after rename or a notification change', () => {
    const service = setup();
    const player = watch(service.player);
    service.rename('Anna');
    service.toggleNotification('push', 'payments');
    player.read();
    expect(player.runs()).toBe(1);
    service.setSpeed(1.25);
    expect(player.read().speed).toBe(1.25);
    expect(player.runs()).toBe(2);
  });

  it('activeChannels lists the channels that have at least one topic on, in the order email, push', () => {
    const service = setup();
    expect(service.activeChannels()).toEqual(['email']);
    service.toggleNotification('push', 'payments');
    expect(service.activeChannels()).toEqual(['email', 'push']);
    service.toggleNotification('email', 'lessons');
    expect(service.activeChannels()).toEqual(['push']);
  });

  it('a reader of activeChannels does not run again when the list of channels stays the same', () => {
    const service = setup();
    const channels = watch(service.activeChannels);
    service.toggleNotification('email', 'payments');
    service.rename('Anna');
    channels.read();
    expect(channels.runs()).toBe(1);
  });

  it('a reader of activeChannels runs again when the channels change, even if their number does not', () => {
    const service = setup();
    const channels = watch(service.activeChannels);
    service.toggleNotification('push', 'lessons');
    service.toggleNotification('email', 'lessons');
    expect(channels.read()).toEqual(['push']);
    expect(channels.runs()).toBe(2);
  });
});

describe('SettingsPageComponent', () => {
  function render() {
    const fixture = TestBed.createComponent(SettingsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const find = (testId: string) => el.querySelector(`[data-testid="${testId}"]`) as HTMLInputElement | null;
    const text = (testId: string) => find(testId)?.textContent?.trim() ?? null;
    const toggle = (testId: string) => {
      const box = find(testId);
      if (!box) throw new Error(`No checkbox with data-testid="${testId}"`);
      box.click();
      fixture.detectChanges();
    };
    return { find, text, toggle, settle: () => fixture.detectChanges() };
  }

  it('shows the name, the speed, the active channels and a checkbox per channel and topic', () => {
    const { find, text } = render();
    expect(text('name')).toBe('New student');
    expect(text('speed')).toBe('Speed: 1x');
    expect(text('channels')).toBe('Active channels: email');
    expect(find('email-lessons')?.checked).toBe(true);
    expect(find('email-payments')?.checked).toBe(false);
    expect(find('push-lessons')?.checked).toBe(false);
    expect(find('push-payments')?.checked).toBe(false);
  });

  it('checkboxes change the settings and the channels line', () => {
    const { text, toggle } = render();
    const service = TestBed.inject(SettingsService);
    toggle('push-payments');
    expect(service.notifications().push.payments).toBe(true);
    expect(text('channels')).toBe('Active channels: email, push');
    toggle('email-lessons');
    toggle('push-payments');
    expect(text('channels')).toBe('No notifications');
  });
});
