
import { Component, inject } from '@angular/core';

import {
  Notification as NotificationService,
  type NotificationType
} from '../../../services/notification/notification';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [],
  templateUrl: './notification.html',
  styleUrl: './notification.css'
})
export class Notification {

  private readonly notificationService =
    inject(NotificationService);

  readonly notification =
    this.notificationService.notification;

  getIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      success: 'check',
      error: 'close',
      warning: 'priority_high',
      info: 'info'
    };

    return icons[type];
  }

  close(): void {
    this.notificationService.close();
  }

  continue(): void {
    const action = this.notification()?.action;

    this.close();
    action?.();
  }
}
