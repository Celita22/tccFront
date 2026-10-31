import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../../services/auth/auth';
import { Notification } from '../../../services/notification/notification';
import { LoginResponse } from '../../../models/auth/login-response.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private readonly authService = inject(Auth);
  private readonly notificationService = inject(Notification);
  private readonly router = inject(Router);

  email = '';
  password = '';

  showPassword = false;
  isLoading = false;

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {

    if (!this.email.trim() || !this.password) {
      this.notificationService.warning(
        'Campos obrigatórios',
        'Introduz o teu e-mail e a palavra-passe.'
      );
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.notificationService.close();

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({

      next: (response: LoginResponse) => {

        this.isLoading = false;

        // Guardar o token JWT
        sessionStorage.setItem(
          'nzoji_access_token',
          response.accessToken
        );

        // Guardar os dados do utilizador
        sessionStorage.setItem(
          'nzoji_user',
          JSON.stringify({
            id: response.userId,
            name: response.name,
            email: response.email,
            role: response.role,
            mustChangePassword: response.mustChangePassword
          })
        );

        // Verificar se a alteração da palavra-passe é obrigatória
        if (response.mustChangePassword) {

          void this.router.navigate(['/change-password']);

          return;
        }

        // Redireccionar conforme o perfil
        switch (response.role) {

          case 'STUDENT':
            void this.router.navigate(['/student/home']);
            break;

          case 'COMPANY':
            void this.router.navigate(['/company/home']);
            break;

          case 'EXTENSION':
            void this.router.navigate(['/extension/home']);
            break;

          case 'ADMIN':
            void this.router.navigate(['/admin/home']);
            break;

          default:
            this.notificationService.error(
              'Perfil desconhecido',
              'Não foi possível identificar o teu perfil.'
            );
        }
      },

      error: (error: HttpErrorResponse) => {

        this.isLoading = false;

        if (error.status === 401) {
          this.notificationService.error(
            'Não foi possível iniciar sessão',
            'E-mail ou palavra-passe incorrectos.'
          );

        } else if (error.status === 403) {
          this.notificationService.error(
            'Acesso não autorizado',
            'A tua conta não está autorizada a iniciar sessão.'
          );

        } else if (error.status === 0) {
          this.notificationService.error(
            'Erro de ligação',
            'Não foi possível estabelecer ligação com o servidor.'
          );

        } else {
          this.notificationService.error(
            'Erro ao iniciar sessão',
            'Ocorreu um problema. Tenta novamente.'
          );
        }
      }
    });
  }
}