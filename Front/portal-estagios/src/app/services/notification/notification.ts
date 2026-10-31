
import { Injectable, signal } from '@angular/core';

export type NotificationType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export interface NotificationData {
  type: NotificationType;
  title: string;
  message: string;
  actionLabel?: string;
  action?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class Notification {

  private readonly notificationState =
    signal<NotificationData | null>(null);

  readonly notification =
    this.notificationState.asReadonly();

  show(
    type: NotificationType,
    title: string,
    message: string,
    actionLabel?: string,
    action?: () => void
  ): void {
    this.notificationState.set({
      type,
      title,
      message,
      actionLabel,
      action
    });
  }

  success(
    title: string,
    message: string,
    actionLabel?: string,
    action?: () => void
  ): void {
    this.show('success', title, message, actionLabel, action);
  }

  error(title: string, message: string): void {
    this.show('error', title, message);
  }

  warning(
    title: string,
    message: string,
    actionLabel?: string,
    action?: () => void
  ): void {
    this.show('warning', title, message, actionLabel, action);
  }

  info(title: string, message: string): void {
    this.show('info', title, message);
  }

  close(): void {
    this.notificationState.set(null);
  }
}
