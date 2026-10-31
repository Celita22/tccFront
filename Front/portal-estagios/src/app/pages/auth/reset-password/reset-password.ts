
import { Component, inject, OnInit } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import { PasswordService } from '../../../services/password/password';

import {
  Notification as NotificationService
} from '../../../services/notification/notification';

// =====================================================
// VALIDADOR PERSONALIZADO
// =====================================================

function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword
    ? null
    : { passwordsMismatch: true };
}

// =====================================================
// COMPONENTE RESET PASSWORD
// =====================================================

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {

  // ===================================================
  // INJECÇÃO DE DEPENDÊNCIAS
  // ===================================================

  private readonly fb = inject(FormBuilder);

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly passwordService = inject(PasswordService);

  private readonly notificationService =
    inject(NotificationService);

  // ===================================================
  // ESTADOS DA INTERFACE
  // ===================================================

  token = '';

  loading = false;
  submitted = false;

  showPassword = false;
  showConfirmPassword = false;

  // ===================================================
  // FORMULÁRIO DE REDEFINIÇÃO
  // ===================================================

  resetForm = this.fb.nonNullable.group(
    {
      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8)
        ]
      ],

      confirmPassword: [
        '',
        Validators.required
      ]
    },
    {
      validators: passwordsMatch
    }
  );

  // ===================================================
  // INICIALIZAÇÃO
  // ===================================================

  ngOnInit(): void {

    // Obter o token enviado no link do e-mail
    this.token =
      this.route.snapshot.queryParamMap.get('token') ?? '';

    // Verificar se o token existe
    if (!this.token) {

      this.notificationService.error(
        'Link de recuperação inválido',
        'O link de recuperação não contém um token válido. Solicita um novo link para redefinires a tua palavra-passe.'
      );

    }
  }

  // ===================================================
  // VISIBILIDADE DAS PALAVRAS-PASSE
  // ===================================================

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword =
      !this.showConfirmPassword;
  }

  // ===================================================
  // SUBMISSÃO DO FORMULÁRIO
  // ===================================================

  onSubmit(): void {

    // Impedir múltiplas submissões
    if (this.loading) {
      return;
    }

    this.submitted = true;

    this.notificationService.close();

    // -------------------------------------------------
    // 1. VALIDAR TOKEN
    // -------------------------------------------------

    if (!this.token) {

      this.notificationService.error(
        'Link inválido',
        'O link de recuperação é inválido ou está em falta. Solicita um novo link.'
      );

      return;
    }

    // -------------------------------------------------
    // 2. VALIDAR FORMULÁRIO
    // -------------------------------------------------

    if (this.resetForm.invalid) {

      this.resetForm.markAllAsTouched();

      let message =
        'Verifica os campos obrigatórios e tenta novamente.';

      if (
        this.resetForm.controls.newPassword.hasError('minlength')
      ) {

        message =
          'A nova palavra-passe deve ter pelo menos 8 caracteres.';

      } else if (
        this.resetForm.hasError('passwordsMismatch')
      ) {

        message =
          'As palavras-passe introduzidas não coincidem.';

      }

      this.notificationService.warning(
        'Dados inválidos',
        message
      );

      return;
    }

    // -------------------------------------------------
    // 3. PREPARAR DADOS
    // -------------------------------------------------

    const request = {
      token: this.token,
      ...this.resetForm.getRawValue()
    };

    this.loading = true;

    // -------------------------------------------------
    // 4. ENVIAR PEDIDO AO BACKEND
    // -------------------------------------------------

    this.passwordService.resetPassword(request)
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({

        // =============================================
        // PALAVRA-PASSE REDEFINIDA
        // =============================================

        next: () => {

          this.resetForm.reset();

          this.resetForm.markAsPristine();
          this.resetForm.markAsUntouched();

          this.submitted = false;

          // Impedir nova submissão com o mesmo token
          this.token = '';

          this.notificationService.success(
            'Palavra-passe redefinida com sucesso!',
            'A tua palavra-passe foi actualizada. Já podes iniciar sessão no Nzoji com a nova palavra-passe.',
            'Iniciar sessão',
            () => {
              this.notificationService.close();

              void this.router.navigate(['/login']);
            }
          );

        },

        // =============================================
        // ERRO NA REDEFINIÇÃO
        // =============================================

        error: (error: HttpErrorResponse) => {

          let title =
            'Não foi possível redefinir a palavra-passe';

          let message =
            'Ocorreu um problema ao redefinir a palavra-passe. Tenta novamente.';

          // Token inválido, expirado ou dados inválidos
          if (error.status === 400 || error.status === 404) {

            title = 'Link inválido ou dados incorrectos';

            message =
              'O link pode ter expirado ou já ter sido utilizado, ou os dados introduzidos podem ser inválidos. Solicita um novo link se necessário.';

          }

          // Sem ligação ao backend
          else if (error.status === 0) {

            title = 'Sem ligação ao servidor';

            message =
              'Não foi possível comunicar com o servidor. Verifica a ligação.';

          }

          // Erro interno
          else if (error.status >= 500) {

            title = 'Ocorreu um problema';

            message =
              'Não foi possível actualizar a palavra-passe neste momento. Tenta novamente mais tarde.';

          }

          this.notificationService.error(
            title,
            message
          );

        }

      });
  }
}
