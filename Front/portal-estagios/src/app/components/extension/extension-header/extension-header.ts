import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtensionProfile } from '../../../services/extension/extension-profile';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal, computed, DestroyRef } from '@angular/core';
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

  private readonly extensionProfile = inject(ExtensionProfile);
  private readonly destroyRef = inject(DestroyRef);
  private readonly storedName = signal('Extensão');
  readonly extensionName = computed(() => this.extensionProfile.current()?.name || this.storedName());

  // Contador partilhado com a página de notificações
  readonly unreadCount = this.notificationApi.unreadCount;


  ngOnInit(): void {

    this.loadUser();
    this.extensionProfile.current.set(null);
    this.extensionProfile.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: profile => { if (!this.extensionProfile.current()) this.extensionProfile.apply(profile); },
      error: () => { /* Mantém o nome da sessão se a consulta estiver indisponível. */ }
    });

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
        this.storedName.set(user.name.trim());
      }

    } catch (error) {

      console.error(
        'Erro ao consultar dados da Extensão:',
        error
      );
    }
  }
}