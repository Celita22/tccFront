
import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import {
  NotificationApi
} from '../../../services/notification/notification-api';

import {
  Notification
} from '../../../services/notification/notification';

import {
  BackendNotificationType,
  NzojiNotification
} from '../../../models/notification/notification';

type NotificationFilter = 'ALL' | 'UNREAD' | 'READ';

@Component({
  selector: 'app-extension-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnInit {

  private readonly notificationApi = inject(NotificationApi);
  private readonly notificationService = inject(Notification);
  private readonly router = inject(Router);

  readonly notifications = signal<NzojiNotification[]>([]);

  readonly loading = signal(false);
  readonly updating = signal(false);

  readonly processingId = signal<number | null>(null);

  readonly filter = signal<NotificationFilter>('ALL');
  readonly searchTerm = signal('');

  readonly errorMessage = signal<string | null>(null);

  readonly unreadCount = computed(
    () => this.notifications().filter(item => !item.read).length
  );

  readonly readCount = computed(
    () => this.notifications().filter(item => item.read).length
  );

  readonly filteredNotifications = computed(() => {

    const term = this.searchTerm().trim().toLowerCase();

    return this.notifications().filter(item => {

      const matchesFilter =
        this.filter() === 'ALL' ||
        (this.filter() === 'UNREAD' && !item.read) ||
        (this.filter() === 'READ' && item.read);

      const matchesSearch =
        !term ||
        `${item.title} ${item.message}`.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  });

  ngOnInit(): void {
    this.loadNotifications();
  }

  // =====================================
  // CARREGAR NOTIFICAÇÕES
  // =====================================

  loadNotifications(): void {

    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      notifications: this.notificationApi.getMyNotifications(),
      count: this.notificationApi.getUnreadCount()
    }).subscribe({

      next: ({ notifications }) => {

        this.notifications.set(
          [...notifications].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          )
        );

        this.loading.set(false);
      },

      error: error => {
        this.loading.set(false);

        const message = this.getErrorMessage(error);
        this.errorMessage.set(message);

        this.notificationService.error(
          'Erro ao carregar notificações',
          message
        );
      }
    });
  }

  // =====================================
  // FILTROS
  // =====================================

  setFilter(value: NotificationFilter): void {
    this.filter.set(value);
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  // =====================================
  // MARCAR UMA NOTIFICAÇÃO COMO LIDA
  // =====================================

  markAsRead(item: NzojiNotification): void {

    if (item.read || this.processingId() !== null || this.updating()) {
      return;
    }

    this.processingId.set(item.id);

    this.notificationApi.markAsRead(item.id).subscribe({

      next: updated => {

        this.notifications.update(items =>
          items.map(existing =>
            existing.id === updated.id ? updated : existing
          )
        );

        this.processingId.set(null);
      },

      error: error => {

        this.processingId.set(null);

        this.notificationService.error(
          'Erro ao actualizar notificação',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // MARCAR TODAS COMO LIDAS
  // =====================================

  markAllAsRead(): void {

    if (
      this.unreadCount() === 0 ||
      this.updating() ||
      this.processingId() !== null
    ) {
      return;
    }

    this.updating.set(true);

    this.notificationApi.markAllAsRead().subscribe({

      next: () => {

        const readAt = new Date().toISOString();

        this.notifications.update(items =>
          items.map(item => ({
            ...item,
            read: true,
            readAt: item.readAt ?? readAt
          }))
        );

        this.updating.set(false);

        this.notificationService.success(
          'Notificações actualizadas',
          'Todas as notificações foram marcadas como lidas.'
        );
      },

      error: error => {

        this.updating.set(false);

        this.notificationService.error(
          'Erro ao actualizar notificações',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // ABRIR DESTINO DA NOTIFICAÇÃO
  // =====================================

  openNotification(item: NzojiNotification): void {

    if (this.updating() || this.processingId() !== null) {
      return;
    }

    const navigate = () => {

      const url = item.targetUrl;

      // Permitir apenas rotas internas da Extensão.
      if (
        url &&
        (
          url === '/extension' ||
          url.startsWith('/extension/')
        ) &&
        !url.startsWith('//')
      ) {
        this.router.navigateByUrl(url);
      }
    };

    if (item.read) {
      navigate();
      return;
    }

    this.processingId.set(item.id);

    this.notificationApi.markAsRead(item.id).subscribe({

      next: updated => {

        this.notifications.update(items =>
          items.map(existing =>
            existing.id === updated.id ? updated : existing
          )
        );

        this.processingId.set(null);
        navigate();
      },

      error: error => {

        this.processingId.set(null);

        this.notificationService.error(
          'Erro ao abrir notificação',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // ÍCONES
  // =====================================

  getIcon(type: BackendNotificationType): string {

    if (
      type.startsWith('PROFILE_') ||
      type.startsWith('COMPANY_')
    ) {
      return 'person_check';
    }

    if (type.startsWith('JOB_')) {
      return 'work';
    }

    if (type.startsWith('APPLICATION_')) {
      return 'assignment';
    }

    if (type.startsWith('INTERNSHIP_')) {
      return 'school';
    }

    if (type === 'INTERVIEW_SCHEDULED') {
      return 'event';
    }

    return 'notifications';
  }

  // =====================================
  // TRATAR ERROS
  // =====================================

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Não foi possível comunicar com o servidor.';

        case 401:
          return 'A sessão expirou. Inicia sessão novamente.';

        case 403:
          return 'Não tens permissão para esta operação.';

        case 404:
          return 'A notificação solicitada não foi encontrada.';

        case 500:
          return 'Ocorreu um erro interno no backend.';

        default:
          return `Erro HTTP ${error.status}.`;
      }
    }

    return 'Não foi possível concluir a operação.';
  }

// =====================================
  // MARCAR TODAS COMO NÃO LIDAS
  // =====================================
  markAllAsUnread(): void {

    if (
      this.loading() ||
      this.updating() ||
      this.processingId() !== null ||
      this.readCount() === 0
    ) {
      return;
    }

    this.updating.set(true);

    this.notificationApi.markAllAsUnread().subscribe({

      next: () => {

        this.notifications.update(items =>
          items.map(item => ({
            ...item,
            read: false,
            readAt: null
          }))
        );

        this.updating.set(false);

        this.notificationService.success(
          'Notificações actualizadas',
          'Todas as notificações foram marcadas como não lidas.'
        );
      },

      error: error => {

        this.updating.set(false);

        this.notificationService.error(
          'Erro ao actualizar notificações',
          this.getErrorMessage(error)
        );
      }
    });
  }



  // =====================================
  // MARCAR UMA COMO NÃO LIDA
  // =====================================

  markAsUnread(item: NzojiNotification): void {

    if (
      !item.read ||
      this.processingId() !== null ||
      this.updating()
    ) {
      return;
    }

    this.processingId.set(item.id);

    this.notificationApi.markAsUnread(item.id).subscribe({

      next: updated => {

        this.notifications.update(items =>
          items.map(existing =>
            existing.id === updated.id
              ? updated
              : existing
          )
        );

        this.processingId.set(null);
      },

      error: error => {

        this.processingId.set(null);

        this.notificationService.error(
          'Erro ao actualizar notificação',
          this.getErrorMessage(error)
        );
      }
    });
  }

}
