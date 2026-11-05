import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NotificationApi } from '../../../services/notification/notification-api';
import { RouterLink } from '@angular/router';

interface LoggedUser {
  name: string;
  role: string;
}

@Component({
  selector: 'app-extension-header',
  imports: [RouterLink],
  templateUrl: './extension-header.html',
  styleUrl: './extension-header.css',
})
export class ExtensionHeader implements OnInit {


  private readonly notificationApi = inject(NotificationApi);

  readonly extensionName = signal('Extensão');

  // Contador partilhado com a página de notificações
  readonly unreadCount = this.notificationApi.unreadCount;


  ngOnInit(): void {

    this.loadUser();

    this.notificationApi.refreshUnreadCount();
  }

  private loadUser(): void {

    const storedUser =
      sessionStorage.getItem('nzoji_user');

    if (!storedUser) {
      return;
    }

    try {

      const user =
        JSON.parse(storedUser) as LoggedUser;

      if (
        user.role === 'EXTENSION' &&
        user.name?.trim()
      ) {
        this.extensionName.set(user.name.trim());
      }

    } catch (error) {

      console.error(
        'Erro ao consultar dados da Extensão:',
        error
      );
    }
  }
}