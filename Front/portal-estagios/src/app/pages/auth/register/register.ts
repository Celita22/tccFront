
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

import { RegisterRequest } from
  '../../../models/auth/register-request.model';

import {
  Notification as NotificationService
} from '../../../services/notification/notification';


// =====================================================
// VALIDADORES PERSONALIZADOS
// =====================================================

// Verificar se as palavras-passe coincidem
function passwordsMatch(
  control: AbstractControl
): ValidationErrors | null {

  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword
    ? null
    : { passwordMismatch: true };
}


// Validar o e-mail institucional do ISPTEC
function institutionalEmailValidator(
  control: AbstractControl
): ValidationErrors | null {

  const email = String(control.value ?? '').trim();

  if (!email) {
    return null;
  }

  const institutionalEmailRegex =
    /^[^\s@]+@isptec\.co\.ao$/i;

  return institutionalEmailRegex.test(email)
    ? null
    : { institutionalEmail: true };
}


// =====================================================
// TIPOS
// =====================================================

type AccountType = 'student' | 'company';

type FieldName =
  | 'name'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'acceptedTerms';


// =====================================================
// COMPONENTE REGISTER
// =====================================================

@Component({
  selector: 'app-register',
  standalone: true,

  imports: [
    RouterLink,
    ReactiveFormsModule
  ],

  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  // ===================================================
  // INJECÇÃO DE DEPENDÊNCIAS
  // ===================================================

  private readonly fb = inject(FormBuilder);

  private readonly authService = inject(Auth);

  private readonly notificationService =
    inject(NotificationService);

  private readonly router = inject(Router);


  // ===================================================
  // ESTADOS DA INTERFACE
  // ===================================================

  showPassword = false;
  showConfirmPassword = false;

  accountType: AccountType = 'student';

  isLoading = false;
  submitted = false;


  // ===================================================
  // FORMULÁRIO DE REGISTO
  // ===================================================

  registerForm = this.fb.nonNullable.group(
    {
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(3)
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email,
          institutionalEmailValidator
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8)
        ]
      ],

      confirmPassword: [
        '',
        [
          Validators.required
        ]
      ],

      acceptedTerms: [
        false,
        [
          Validators.requiredTrue
        ]
      ]
    },
    {
      validators: passwordsMatch
    }
  );


  // ===================================================
  // VISIBILIDADE DAS PALAVRAS-PASSE
  // ===================================================

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword =
      !this.showConfirmPassword;
  }


  // ===================================================
  // SELECCIONAR TIPO DE CONTA
  // ===================================================

  selectAccountType(type: AccountType): void {

    if (this.isLoading) {
      return;
    }

    this.accountType = type;

    this.notificationService.close();

    const emailControl =
      this.registerForm.controls.email;

    // Estudante: e-mail institucional obrigatório
    if (type === 'student') {

      emailControl.setValidators([
        Validators.required,
        Validators.email,
        institutionalEmailValidator
      ]);

    } else {

      // Empresa: qualquer e-mail válido
      emailControl.setValidators([
        Validators.required,
        Validators.email
      ]);
    }

    emailControl.updateValueAndValidity();
  }


  // ===================================================
  // MENSAGENS DE VALIDAÇÃO
  // ===================================================

  getFieldError(field: FieldName): string {

    const control =
      this.registerForm.controls[field];

    if (!control.touched && !this.submitted) {
      return '';
    }

    // Confirmação da palavra-passe
    if (
      field === 'confirmPassword' &&
      !control.hasError('required') &&
      this.registerForm.hasError('passwordMismatch')
    ) {
      return 'As palavras-passe não coincidem.';
    }

    if (!control.invalid) {
      return '';
    }

    // Campos obrigatórios
    if (control.hasError('required')) {

      switch (field) {

        case 'name':
          return 'O nome completo é obrigatório.';

        case 'email':
          return 'O e-mail é obrigatório.';

        case 'password':
          return 'A palavra-passe é obrigatória.';

        case 'confirmPassword':
          return 'Confirma a tua palavra-passe.';
      }
    }

    // Termos e Condições
    if (control.hasError('requiredTrue')) {
      return 'Deves aceitar os termos e a política de privacidade.';
    }

    // Comprimento mínimo
    if (control.hasError('minlength')) {

      if (field === 'name') {
        return 'O nome deve ter pelo menos 3 caracteres.';
      }

      if (field === 'password') {
        return 'A palavra-passe deve ter pelo menos 8 caracteres.';
      }
    }

    // Formato do e-mail
    if (control.hasError('email')) {
      return 'Introduz um endereço de e-mail válido.';
    }

    // E-mail institucional
    if (control.hasError('institutionalEmail')) {
      return 'Utiliza o teu e-mail institucional (@isptec.co.ao).';
    }

    return '';
  }


  // ===================================================
  // SUBMISSÃO DO FORMULÁRIO
  // ===================================================

  onSubmit(): void {

    // Impedir múltiplas submissões
    if (this.isLoading) {
      return;
    }

    this.submitted = true;

    this.notificationService.close();

    // -----------------------------------------------
    // 1. VALIDAR FORMULÁRIO
    // -----------------------------------------------

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      this.notificationService.warning(
        'Dados incompletos',
        'Verifica os campos obrigatórios e tenta novamente.'
      );

      return;
    }


    // -----------------------------------------------
    // 2. PREPARAR DADOS
    // -----------------------------------------------

    const data: RegisterRequest = {
      ...this.registerForm.getRawValue(),

      name:
        this.registerForm.controls.name.value.trim(),

      email:
        this.registerForm.controls.email.value
          .trim()
          .toLowerCase()
    };


    // -----------------------------------------------
    // 3. IDENTIFICAR TIPO DE CONTA
    // -----------------------------------------------

    const isCompany =
      this.accountType === 'company';

    this.isLoading = true;


    // -----------------------------------------------
    // 4. ESCOLHER ENDPOINT
    // -----------------------------------------------

    const request$ = isCompany
      ? this.authService.registerCompany(data)
      : this.authService.registerStudent(data);


    // -----------------------------------------------
    // 5. ENVIAR PEDIDO AO BACKEND
    // -----------------------------------------------

    request$.subscribe({

      // =============================================
      // REGISTO CONCLUÍDO
      // =============================================

      next: () => {

        this.isLoading = false;

        this.registerForm.reset();

        this.submitted = false;

        this.notificationService.success(

          isCompany
            ? 'Conta da empresa criada com sucesso!'
            : 'Conta criada com sucesso!',

          isCompany
            ? 'O registo da tua empresa foi concluído. Inicia sessão para completares o perfil da empresa. Depois, poderás submetê-lo à aprovação da Extensão.'
            : 'O teu registo no Nzoji foi concluído. Inicia sessão para completares o teu perfil académico.',

          'Iniciar sessão',

          () => {
            void this.router.navigate(['/login']);
          }
        );
      },


      // =============================================
      // ERRO NO REGISTO
      // =============================================

      error: (error: HttpErrorResponse) => {

        this.isLoading = false;

        let title = 'Não foi possível criar a conta';

        let message =
          'Ocorreu um problema ao realizar o registo. Tenta novamente.';


        // E-mail duplicado
        if (error.status === 409) {

          title = 'Este e-mail já está registado';

          message =
            'Já existe uma conta associada a este endereço de e-mail. Inicia sessão ou utiliza outro endereço.';

        }

        // Dados inválidos
        else if (error.status === 400) {

          title = 'Dados inválidos';

          message =
            'Verifica os dados introduzidos e tenta novamente.';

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
            'Não foi possível concluir o registo. Tenta novamente mais tarde.';

        }

        this.notificationService.error(
          title,
          message
        );
      }
    });
  }
}
