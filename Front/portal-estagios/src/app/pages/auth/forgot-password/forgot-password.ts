
import { Component, inject } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { PasswordService } from '../../../services/password/password';

import {
  Notification as NotificationService
} from '../../../services/notification/notification';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {

  private readonly fb = inject(FormBuilder);

  private readonly passwordService = inject(PasswordService);

  private readonly notificationService =
    inject(NotificationService);

  loading = false;
  submitted = false;

  forgotForm = this.fb.nonNullable.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ]
  });

  onSubmit(): void {

    if (this.loading) {
      return;
    }

    this.submitted = true;
    this.notificationService.close();

    // Validar formulário
    if (this.forgotForm.invalid) {

      this.forgotForm.markAllAsTouched();

      this.notificationService.warning(
        'E-mail inválido',
        'Introduz um endereço de e-mail válido para recuperares a tua palavra-passe.'
      );

      return;
    }

    const email = this.forgotForm.controls.email.value
      .trim()
      .toLowerCase();

    this.loading = true;

    this.passwordService.forgotPassword({ email })
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({

        next: () => {

          this.forgotForm.reset();
          this.forgotForm.markAsPristine();
          this.forgotForm.markAsUntouched();
          this.submitted = false;

          this.notificationService.success(
            'Pedido de recuperação recebido!',
            'Se existir uma conta associada a este e-mail, receberás uma mensagem com as instruções para redefinires a tua palavra-passe. Verifica também a pasta de spam.'
          );

        },

        error: (error: HttpErrorResponse) => {

          let title = 'Não foi possível enviar o pedido';

          let message =
            'Ocorreu um problema ao solicitar a recuperação da palavra-passe. Tenta novamente.';

          if (error.status === 400) {

            title = 'Dados inválidos';

            message =
              'Verifica o endereço de e-mail introduzido e tenta novamente.';

          } else if (error.status === 0) {

            title = 'Sem ligação ao servidor';

            message =
              'Não foi possível comunicar com o servidor. Verifica a ligação.';

          } else if (error.status >= 500) {

            title = 'Ocorreu um problema';

            message =
              'Não foi possível processar o pedido neste momento. Tenta novamente mais tarde.';

          }

          this.notificationService.error(
            title,
            message
          );

        }

      });
  }
}
