import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { Auth } from '../../../services/auth/auth';
import { RegisterRequest } from '../../../models/auth/register-request.model';

function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return password === confirmPassword
    ? null
    : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(Auth);
  private readonly router = inject(Router);

  showPassword = false;
  showConfirmPassword = false;

  accountType: 'student' | 'company' = 'student';

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  registerForm = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      acceptedTerms: [false, [Validators.requiredTrue]]
    },
    { validators: passwordsMatch }
  );

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  selectAccountType(type: 'student' | 'company'): void {
    this.accountType = type;
  }

  onSubmit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const data: RegisterRequest = this.registerForm.getRawValue();

    this.isLoading = true;

    const request$ = this.accountType === 'student'
      ? this.authService.registerStudent(data)
      : this.authService.registerCompany(data);

    request$.subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = response.message;

        // O registo foi concluído.
        // A navegação para a etapa seguinte será definida
        // quando implementarmos o fluxo de perfil.
      },

      error: (error: HttpErrorResponse) => {
        this.isLoading = false;

        if (error.status === 0) {
          this.errorMessage =
            'Não foi possível comunicar com o servidor.';
        } else if (error.status === 409) {
          this.errorMessage =
            'Este e-mail já está registado.';
        } else if (error.status === 400) {
          this.errorMessage =
            'Verifica os dados introduzidos.';
        } else {
          this.errorMessage =
            'Ocorreu um erro ao criar a conta. Tenta novamente.';
        }
      }
    });
  }
}
