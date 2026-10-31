import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PasswordService } from '../../../services/password/password';
import { Notification } from '../../../services/notification/notification';

function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;

  if (!password || !confirm) {
    return null;
  }

  return password === confirm
    ? null
    : { passwordsMismatch: true };
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css'
})
export class ChangePassword {

  private readonly fb = inject(FormBuilder);
  private readonly passwordService = inject(PasswordService);
  private readonly notificationService = inject(Notification);
  private readonly router = inject(Router);

  loading = false;
  submitted = false;

  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  form = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: [
        '',
        [Validators.required, Validators.minLength(8)]
      ],
      confirmPassword: ['', Validators.required]
    },
    {
      validators: passwordsMatch
    }
  );

  onSubmit(): void {

    if (this.loading) {
      return;
    }

    this.submitted = true;
    this.notificationService.close();

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.notificationService.warning(
        'Dados inválidos',
        'Verifica as palavras-passe introduzidas.'
      );

      return;
    }

    this.loading = true;

    this.passwordService.changePassword(
      this.form.getRawValue()
    )
    .pipe(finalize(() => this.loading = false))
    .subscribe({

      next: () => {

        const storedUser = sessionStorage.getItem('nzoji_user');

        if (storedUser) {
          const user = JSON.parse(storedUser);

          user.mustChangePassword = false;

          sessionStorage.setItem(
            'nzoji_user',
            JSON.stringify(user)
          );
        }

        this.form.reset();
        this.submitted = false;

        this.notificationService.success(
          'Palavra-passe alterada com sucesso!',
          'A tua palavra-passe foi actualizada. Já podes aceder à plataforma.',
          'Continuar',
          () => {
            this.notificationService.close();

            const user = JSON.parse(
              sessionStorage.getItem('nzoji_user') || '{}'
            );

            if (user.role === 'ADMIN') {
              void this.router.navigate(['/admin/home']);

            } else if (user.role === 'EXTENSION') {
              void this.router.navigate(['/extension/home']);

            } else if (user.role === 'COMPANY') {
              void this.router.navigate(['/company/home']);

            } else {
              void this.router.navigate(['/student/home']);
            }
          }
        );
      },

      error: (error: HttpErrorResponse) => {

        if (error.status === 400) {
          this.notificationService.error(
            'Palavra-passe inválida',
            'Verifica a palavra-passe actual e os novos dados.'
          );

        } else if (error.status === 401) {
          this.notificationService.error(
            'Sessão inválida',
            'Inicia sessão novamente.'
          );

        } else if (error.status === 403) {
          this.notificationService.error(
            'Acesso negado',
            'Não foi possível autorizar a alteração.'
          );

        } else {
          this.notificationService.error(
            'Erro ao alterar a palavra-passe',
            'Não foi possível concluir a operação. Tenta novamente.'
          );
        }
      }
    });
  }
}