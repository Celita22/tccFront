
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

import { NotificationApi } from
  '../../../services/notification/notification-api';

import type { NzojiNotification } from
  '../../../models/notification/notification';

type NotificationFilter = 'ALL' | 'UNREAD' | 'READ';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {

  private readonly notificationApi = inject(NotificationApi);
  private readonly router = inject(Router);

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
    this.notifications().filter(item => !item.read).length
  );

  readonly readCount = computed(() =>
    this.notifications().filter(item => item.read).length
  );

  // =====================================
  // FILTROS
  // =====================================

  readonly filteredNotifications = computed(() => {

    const filter = this.filter();
    const search = this.searchTerm().trim().toLowerCase();

    return this.notifications().filter(item => {

      const matchesFilter =
        filter === 'ALL' ||
        (filter === 'UNREAD' && !item.read) ||
        (filter === 'READ' && item.read);

      const text =
        `${item.title} ${item.message}`.toLowerCase();

      return matchesFilter && text.includes(search);
    });
  });

  ngOnInit(): void {
    this.loadNotifications();
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  setFilter(value: NotificationFilter): void {
    this.filter.set(value);
  }

  // =====================================
  // CONSULTAR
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
        console.error(
          'Erro ao consultar notificações do Admin:',
          error
        );

        this.loading.set(false);
        this.loadError.set(true);

        this.errorMessage.set(
          'Não foi possível consultar as notificações.'
        );
      }
    });
  }

  // =====================================
  // MARCAR COMO LIDA
  // =====================================

  markAsRead(item: NzojiNotification): void {

    if (
      item.read ||
      this.processingId() !== null ||
      this.updating()
    ) return;

    this.processingId.set(item.id);
    this.errorMessage.set('');

    this.notificationApi.markAsRead(item.id).subscribe({

      next: updated => {

        this.notifications.update(list =>
          list.map(notification =>
            notification.id === updated.id
              ? updated
              : notification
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
    ) return;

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

  openNotification(item: NzojiNotification): void {

    if (
      this.processingId() !== null ||
      this.updating() ||
      !this.isValidTarget(item.targetUrl)
    ) return;

    if (item.read) {
      this.navigate(item.targetUrl);
      return;
    }

    this.processingId.set(item.id);

    this.notificationApi.markAsRead(item.id).subscribe({

      next: updated => {

        this.notifications.update(list =>
          list.map(notification =>
            notification.id === updated.id
              ? updated
              : notification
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
  // ROTAS DO ADMINISTRADOR
  // =====================================

  isValidTarget(url: string | null): boolean {

    if (!url) return false;

    return (
      (url === '/admin' ||
        url.startsWith('/admin/') ||
        url.startsWith('/admin?')) &&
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
  // ÍCONES
  // =====================================

  getIcon(type: string): string {

    if (type.includes('PROFILE')) {
      return 'verified_user';
    }

    if (type.includes('COMPANY')) {
      return 'business';
    }

    if (type.includes('JOB')) {
      return 'work';
    }

    if (type.includes('APPLICATION')) {
      return 'assignment';
    }

    if (type === 'SYSTEM') {
      return 'campaign';
    }

    return 'notifications';
  }
}
