import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { Router } from '@angular/router';

import {
  NotificationApi
} from '../../../services/notification/notification-api';

import type {
  NzojiNotification
} from '../../../models/notification/notification';

type NotificationFilter = 'ALL' | 'UNREAD' | 'READ';

@Component({
  selector: 'app-company-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {

  private readonly notificationApi = inject(NotificationApi);
  private readonly router = inject(Router);

  // =====================================
  // ESTADOS
  // =====================================

  readonly notifications = signal<NzojiNotification[]>([]);

  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly markingId = signal<number | null>(null);
  readonly markingAll = signal(false);

  readonly filter = signal<NotificationFilter>('ALL');

  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  // Contador partilhado com o Header.
  readonly unreadCount = this.notificationApi.unreadCount;

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() =>
    this.notifications().length
  );

  readonly unread = computed(() =>
    this.notifications().filter(n => !n.read).length
  );

  readonly read = computed(() =>
    this.notifications().filter(n => n.read).length
  );

  // =====================================
  // FILTROS
  // =====================================

  readonly filteredNotifications = computed(() => {

    const filter = this.filter();

    return this.notifications().filter(notification => {

      if (filter === 'UNREAD') {
        return !notification.read;
      }

      if (filter === 'READ') {
        return notification.read;
      }

      return true;
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadNotifications();
  }

  // =====================================
  // CARREGAR NOTIFICAÇÕES
  // =====================================

  loadNotifications(): void {

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    this.notificationApi.getMyNotifications().subscribe({

      next: notifications => {

        this.notifications.set(notifications);
        this.loading.set(false);

        this.notificationApi.refreshUnreadCount();
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao carregar notificações:',
          error
        );

        this.loading.set(false);
        this.loadError.set(true);

        this.errorMessage.set(
          'Não foi possível carregar as notificações.'
        );
      }
    });
  }

  // =====================================
  // FILTRAR
  // =====================================

  setFilter(value: NotificationFilter): void {
    this.filter.set(value);
  }

  // =====================================
  // MARCAR COMO LIDA
  // =====================================

  markAsRead(notification: NzojiNotification): void {

    if (
      notification.read ||
      this.markingId() !== null ||
      this.markingAll()
    ) {
      return;
    }

    this.markingId.set(notification.id);
    this.errorMessage.set('');

    this.notificationApi.markAsRead(notification.id).subscribe({

      next: updated => {

        this.notifications.update(list =>
          list.map(item =>
            item.id === updated.id ? updated : item
          )
        );

        this.markingId.set(null);
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao marcar notificação como lida:',
          error
        );

        this.markingId.set(null);

        this.errorMessage.set(
          'Não foi possível marcar a notificação como lida.'
        );
      }
    });
  }

  // =====================================
  // MARCAR TODAS COMO LIDAS
  // =====================================

  markAllAsRead(): void {

    if (
      this.unread() === 0 ||
      this.markingAll() ||
      this.markingId() !== null
    ) {
      return;
    }

    this.markingAll.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.notificationApi.markAllAsRead().subscribe({

      next: () => {

        // Recarregamos para obter os dados reais
        // de leitura e as datas do backend.

        this.markingAll.set(false);

        this.successMessage.set(
          'Todas as notificações foram marcadas como lidas.'
        );

        this.loadNotifications();
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao marcar todas como lidas:',
          error
        );

        this.markingAll.set(false);

        this.errorMessage.set(
          'Não foi possível marcar todas as notificações como lidas.'
        );
      }
    });
  }

  // =====================================
  // ABRIR NOTIFICAÇÃO
  // =====================================

  openNotification(notification: NzojiNotification): void {

    if (
      this.markingId() !== null ||
      this.markingAll()
    ) {
      return;
    }

    if (notification.read) {
      this.navigateToTarget(notification.targetUrl);
      return;
    }

    this.markingId.set(notification.id);
    this.errorMessage.set('');

    this.notificationApi.markAsRead(notification.id).subscribe({

      next: updated => {

        this.notifications.update(list =>
          list.map(item =>
            item.id === updated.id ? updated : item
          )
        );

        this.markingId.set(null);

        this.navigateToTarget(updated.targetUrl);
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao abrir notificação:',
          error
        );

        this.markingId.set(null);

        this.errorMessage.set(
          'Não foi possível abrir a notificação.'
        );
      }
    });
  }

  // =====================================
  // NAVEGAÇÃO
  // =====================================

  private navigateToTarget(targetUrl: string | null): void {

    if (!targetUrl) {
      return;
    }

    // Apenas rotas internas da Empresa.
    if (
      !targetUrl.startsWith('/company/') ||
      targetUrl.startsWith('//') ||
      targetUrl.includes('\\')
    ) {
      this.errorMessage.set(
        'Esta notificação não possui um destino válido para a Empresa.'
      );
      return;
    }

    this.router.navigateByUrl(targetUrl);
  }

  // =====================================
  // ÍCONES
  // =====================================

  typeIcon(type: string): string {

    if (type.includes('APPLICATION')) {
      return 'assignment_ind';
    }

    if (type.includes('INTERVIEW')) {
      return 'event';
    }

    if (type.includes('JOB')) {
      return 'work';
    }

    if (type.includes('COMPANY') || type.includes('PROFILE')) {
      return 'verified';
    }

    if (type.includes('INTERNSHIP')) {
      return 'school';
    }

    return 'notifications';
  }
}
