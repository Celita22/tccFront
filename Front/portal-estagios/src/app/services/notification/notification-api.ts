import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import {
  NzojiNotification,
  NotificationUnreadCount,
  NotificationReadAllResponse
} from '../../models/notification/notification';

@Injectable({
  providedIn: 'root'
})
export class NotificationApi {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/notifications';

  // Estado partilhado entre header e página
  private readonly unreadCountState = signal(0);

  readonly unreadCount =
    this.unreadCountState.asReadonly();

  // =====================================
  // CONSULTAR NOTIFICAÇÕES
  // =====================================

  getMyNotifications(): Observable<NzojiNotification[]> {
    return this.http.get<NzojiNotification[]>(
      this.apiUrl
    );
  }

  // =====================================
  // CONTAR NÃO LIDAS
  // =====================================

  getUnreadCount(): Observable<NotificationUnreadCount> {

    return this.http.get<NotificationUnreadCount>(
      `${this.apiUrl}/unread-count`
    ).pipe(
      tap(response => {
        this.unreadCountState.set(response.unreadCount);
      })
    );
  }

  // =====================================
  // ACTUALIZAR CONTADOR
  // =====================================

  refreshUnreadCount(): void {

    this.getUnreadCount().subscribe({
      error: error => {
        console.error(
          'Erro ao actualizar contador de notificações:',
          error
        );
      }
    });
  }

  // =====================================
  // MARCAR UMA COMO LIDA
  // =====================================

  markAsRead(id: number): Observable<NzojiNotification> {

    return this.http.patch<NzojiNotification>(
      `${this.apiUrl}/${id}/read`,
      {}
    ).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }

  // =====================================
  // MARCAR TODAS COMO LIDAS
  // =====================================

  markAllAsRead(): Observable<NotificationReadAllResponse> {

    return this.http.patch<NotificationReadAllResponse>(
      `${this.apiUrl}/read-all`,
      {}
    ).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }

  // =====================================
  // LIMPAR CONTADOR LOCAL NO LOGOUT
  // =====================================

  clear(): void {
    this.unreadCountState.set(0);
  }

   // =====================================
  // MARCAR TODAS COMO NÃO LIDAS
  // =====================================
    markAllAsUnread(): Observable<NotificationReadAllResponse> {

    return this.http.patch<NotificationReadAllResponse>(
      `${this.apiUrl}/unread-all`,
      {}
    ).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }

  // =====================================
  // MARCAR UMA COMO NÃO LIDA
  // =====================================

  markAsUnread(id: number): Observable<NzojiNotification> {

    return this.http.patch<NzojiNotification>(
      `${this.apiUrl}/${id}/unread`,
      {}
    ).pipe(
      tap(() => this.refreshUnreadCount())
    );
  }
}
