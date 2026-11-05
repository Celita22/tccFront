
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
  selector: 'app-student-notifications',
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

  readonly processingId = signal<number | null>(null);
  readonly updating = signal(false);

  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly filter = signal<NotificationFilter>('ALL');
  readonly searchTerm = signal('');

  readonly headerUnreadCount =
    this.notificationApi.unreadCount;

  // =====================================
  // INDICADORES
  // =====================================

  readonly totalCount = computed(() =>
    this.notifications().length
  );

  readonly unreadCount = computed(() =>
    this.notifications().filter(n => !n.read).length
  );

  readonly readCount = computed(() =>
    this.notifications().filter(n => n.read).length
  );

  // =====================================
  // FILTROS E PESQUISA
  // =====================================

  readonly filteredNotifications = computed(() => {

    const filter = this.filter();
    const search = this.searchTerm().trim().toLowerCase();

    return this.notifications().filter(notification => {

      const matchesFilter =
        filter === 'ALL' ||
        (filter === 'UNREAD' && !notification.read) ||
        (filter === 'READ' && notification.read);

      const text = [
        notification.title,
        notification.message
      ].join(' ').toLowerCase();

      return matchesFilter && text.includes(search);
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadNotifications();
  }

  // =====================================
  // PESQUISA
  // =====================================

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  setFilter(value: NotificationFilter): void {
    this.filter.set(value);
  }

  // =====================================
  // CONSULTAR NOTIFICAÇÕES
  // =====================================

  loadNotifications(): void {

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    this.notificationApi.getMyNotifications().subscribe({

      next: data => {
        this.notifications.set(data);
        this.loading.set(false);
        this.notificationApi.refreshUnreadCount();
      },

      error: (error: HttpErrorResponse) => {
        console.error('Erro nas notificações:', error);

        this.loading.set(false);
        this.loadError.set(true);

        this.errorMessage.set(
          'Não foi possível carregar as notificações.'
        );
      }
    });
  }

  // =====================================
  // MARCAR UMA COMO LIDA
  // =====================================

  markAsRead(notification: NzojiNotification): void {

    if (
      notification.read ||
      this.processingId() !== null ||
      this.updating()
    ) {
      return;
    }

    this.processingId.set(notification.id);
    this.errorMessage.set('');

    this.notificationApi
      .markAsRead(notification.id)
      .subscribe({

        next: updated => {

          this.notifications.update(list =>
            list.map(item =>
              item.id === updated.id ? updated : item
            )
          );

          this.processingId.set(null);
        },

        error: () => {
          this.processingId.set(null);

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
      this.loading() ||
      this.loadError() ||
      this.unreadCount() === 0 ||
      this.updating() ||
      this.processingId() !== null
    ) {
      return;
    }

    this.updating.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.notificationApi.markAllAsRead().subscribe({

      next: () => {
        this.updating.set(false);

        this.loadNotifications();

        this.successMessage.set(
          'Todas as notificações foram marcadas como lidas.'
        );
      },

      error: () => {
        this.updating.set(false);

        this.errorMessage.set(
          'Não foi possível actualizar as notificações.'
        );
      }
    });
  }

  // =====================================
  // ABRIR NOTIFICAÇÃO
  // =====================================

  openNotification(notification: NzojiNotification): void {

    if (
      this.processingId() !== null ||
      this.updating() ||
      !this.isValidTarget(notification.targetUrl)
    ) {
      return;
    }

    if (notification.read) {
      this.navigate(notification.targetUrl);
      return;
    }

    this.processingId.set(notification.id);

    this.notificationApi
      .markAsRead(notification.id)
      .subscribe({

        next: updated => {

          this.notifications.update(list =>
            list.map(item =>
              item.id === updated.id ? updated : item
            )
          );

          this.processingId.set(null);
          this.navigate(updated.targetUrl);
        },

        error: () => {
          this.processingId.set(null);

          this.errorMessage.set(
            'Não foi possível abrir a notificação.'
          );
        }
      });
  }

  // =====================================
  // VALIDAR DESTINO DO ESTUDANTE
  // =====================================

  isValidTarget(url: string | null): boolean {

    if (!url) return false;

    return (
      (url === '/student' ||
        url.startsWith('/student/') ||
        url.startsWith('/student?')) &&
      !url.startsWith('//') &&
      !url.includes('\\') &&
      !url.includes('://')
    );
  }

  private navigate(url: string | null): void {

    if (!this.isValidTarget(url) || !url) return;

    this.router.navigateByUrl(url).then(success => {
      if (!success) {
        this.errorMessage.set(
          'Não foi possível abrir o destino.'
        );
      }
    });
  }

  // =====================================
  // ÍCONES POR TIPO
  // =====================================

  getIcon(type: string): string {

    if (type.includes('INTERVIEW')) {
      return 'event';
    }

    if (type.includes('APPLICATION')) {
      return 'assignment';
    }

    if (type.includes('INTERNSHIP')) {
      return 'school';
    }

    if (type.includes('PROFILE')) {
      return 'verified_user';
    }

    if (type.includes('JOB')) {
      return 'work';
    }

    return 'notifications';
  }
}
