import { InjectionToken, type Signal } from '@angular/core';

export interface Notification {
  id: number;
  text: string;
  read: boolean;
}

/**
 * То, что видят компоненты уведомлений. До переезда это NotificationsFacade над Store, после — SignalStore.
 * Компоненты знают только этот интерфейс и токен NOTIFICATIONS.
 *
 * Этот файл менять не нужно.
 */
export interface Notifications {
  readonly items: Signal<Notification[]>;
  readonly unreadCount: Signal<number>;
  readonly loading: Signal<boolean>;
  readonly error: Signal<string | null>;
  open(): void;
  markRead(id: number): void;
  markAllRead(): void;
}

export const NOTIFICATIONS = new InjectionToken<Notifications>('NOTIFICATIONS');

export function setRead(items: Notification[], id: number, read: boolean): Notification[] {
  return items.map((item) => (item.id === id ? { ...item, read } : item));
}

export const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));
