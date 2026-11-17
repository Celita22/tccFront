import { AccountSecurity } from '../../../components/shared/account-security/account-security';
import { CommonModule } from '@angular/common';

import { HttpErrorResponse } from '@angular/common/http';

import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Company } from '../../../services/company/company';


import type {
  CompanyProfileResponse,
  CompanyProfileStatus,
  UpdateCompanyProfileRequest
} from '../../../models/company/company-profile';

type CompanyDocumentType =
  | 'logo'
  | 'registration'
  | 'nif';

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [
    CommonModule,
    AccountSecurity,
    ReactiveFormsModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit, OnDestroy {


  private readonly companyService = inject(Company);
  private readonly fb = inject(FormBuilder);



  readonly profile = signal<CompanyProfileResponse | null>(
    null
  );

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly submitting = signal(false);

  readonly uploading = signal<CompanyDocumentType | null>(
    null
  );

  readonly successMessage = signal('');
  readonly errorMessage = signal('');

  // =====================================
  // FORMULÁRIO
  // =====================================

  readonly form = this.fb.nonNullable.group({

    // IDENTIFICAÇÃO
    legalName: [''],
    tradeName: [''],
    nif: [''],
    businessSector: [''],
    companySize: [''],
    description: [''],

    // LOCALIZAÇÃO
    province: [''],
    municipality: [''],
    address: [''],

    // CONTACTOS
    phone: [''],
    website: [''],
    contactEmail: [''],

    // REPRESENTANTE
    representativeName: [''],
    representativePosition: [''],
    representativePhone: ['']
  });

  // =====================================
  // NOME DA EMPRESA
  // =====================================

  readonly companyName = computed(() => {
    return this.profile()?.name?.trim() || 'Empresa';
  });

  // =====================================
  // INICIAIS DA EMPRESA
  // =====================================

  readonly companyInitials = computed(() => {

    const name = this.companyName().trim();

    const parts = name
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 0) {
      return 'EM';
    }

    if (parts.length === 1) {
      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    const first = parts[0].charAt(0);
    const last = parts[parts.length - 1].charAt(0);

    return (first + last).toUpperCase();
  });

  // =====================================
  // ESTADO DO PERFIL
  // =====================================

  readonly status = computed<CompanyProfileStatus>(() => {

    return this.profile()?.status || 'INCOMPLETE';
  });

  // =====================================
  // PODE EDITAR?
  // =====================================

  readonly canEditDocuments = computed(() =>
    this.canEdit() || this.status() === 'APPROVED'
  );

  readonly canEdit = computed(() => {

    const currentStatus = this.status();

    return (
      currentStatus === 'INCOMPLETE' ||
      currentStatus === 'CORRECTION_REQUIRED'
    );
  });

  // =====================================
  // TEXTO DO ESTADO
  // =====================================

  readonly statusLabel = computed(() => {

    switch (this.status()) {

      case 'PENDING_REVIEW':
        return 'Em análise';

      case 'CORRECTION_REQUIRED':
        return 'Correções solicitadas';

      case 'APPROVED':
        return 'Aprovado';

      case 'REJECTED':
        return 'Rejeitado';

      case 'INCOMPLETE':
      default:
        return 'Perfil incompleto';
    }
  });

  // =====================================
  // PROGRESSO DO PERFIL
  // =====================================

  
  readonly profileProgress = computed(() => {

    const company = this.profile();

    if (!company) {
      return 0;
    }

    const requiredFields = [
      company.legalName,
      company.nif,
      company.businessSector,
      company.province,
      company.municipality,
      company.address,
      company.phone,
      company.representativeName,
      company.representativePosition
    ];

    const completedFields = requiredFields.filter(
      value => Boolean(value?.trim())
    ).length;

    const documents = [
      company.hasRegistrationDocument,
      company.hasNifDocument
    ];

    const completedDocuments = documents.filter(
      Boolean
    ).length;

    const total = requiredFields.length + documents.length;

    return Math.round(
      ((completedFields + completedDocuments) / total) * 100
    );
  });


  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadProfile();
  }

  // =====================================
  // CONSULTAR PERFIL
  // =====================================

  loadProfile(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.companyService.getMyProfile().subscribe({

      next: (company: CompanyProfileResponse) => {

        this.applyProfile(company);

        this.loading.set(false);
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível carregar o perfil da empresa.'
          )
        );

        this.loading.set(false);
      }
    });
  }

  // =====================================
  // APLICAR DADOS DO PERFIL
  // =====================================

  private applyProfile(
    company: CompanyProfileResponse
  ): void {

    this.profile.set(company);
    this.loadLogo();

    this.form.patchValue({

      // IDENTIFICAÇÃO
      legalName: company.legalName ?? '',
      tradeName: company.tradeName ?? '',
      nif: company.nif ?? '',
      businessSector: company.businessSector ?? '',
      companySize: company.companySize ?? '',
      description: company.description ?? '',

      // LOCALIZAÇÃO
      province: company.province ?? '',
      municipality: company.municipality ?? '',
      address: company.address ?? '',

      // CONTACTOS
      phone: company.phone ?? '',
      website: company.website ?? '',
      contactEmail: company.contactEmail ?? '',

      // REPRESENTANTE
      representativeName:
        company.representativeName ?? '',

      representativePosition:
        company.representativePosition ?? '',

      representativePhone:
        company.representativePhone ?? ''

    }, {
      emitEvent: false
    });

    if (this.canEdit()) {

      this.form.enable({
        emitEvent: false
      });

    } else {

      this.form.disable({
        emitEvent: false
      });
    }

    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  // =====================================
  // GUARDAR PERFIL
  // =====================================

  saveProfile(): void {

    if (
      !this.profile() ||
      !this.canEdit() ||
      this.saving() ||
      this.submitting() ||
      this.uploading() !== null ||
      this.loading()
    ) {
      return;
    }

    this.clearMessages();

    const request: UpdateCompanyProfileRequest =
      this.form.getRawValue();

    this.saving.set(true);

    this.companyService
      .updateMyProfile(request)
      .subscribe({

        next: (company: CompanyProfileResponse) => {

          this.applyProfile(company);

          this.saving.set(false);

          this.successMessage.set(
            'Perfil actualizado com sucesso.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.saving.set(false);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Não foi possível guardar as alterações.'
            )
          );
        }
      });
  }

  // =====================================
  // SELECCIONAR DOCUMENTO
  // =====================================

  onFileSelected(
    event: Event,
    type: CompanyDocumentType
  ): void {

    const input = event.target as HTMLInputElement;

    const file = input.files?.[0];

    if (!file) {
      return;
    }

    // Permitir seleccionar o mesmo ficheiro novamente
    input.value = '';

    if (
      !this.profile() ||
      !this.canEditDocuments() ||
      this.uploading() !== null ||
      this.saving() ||
      this.submitting() ||
      this.loading()
    ) {
      return;
    }

    this.clearMessages();

    // Impedir que uma actualização do perfil
    // apague alterações ainda não guardadas.
    if (this.form.dirty) {

      this.errorMessage.set(
        'Guarde primeiro as alterações do formulário antes de enviar documentos.'
      );

      return;
    }

    // =====================================
    // VALIDAR LOGÓTIPO
    // =====================================

    if (type === 'logo') {

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
      ];

      if (!allowedTypes.includes(file.type)) {

        this.errorMessage.set(
          'Seleccione uma imagem JPG, PNG ou WebP.'
        );

        return;
      }

      const maxSize = 2 * 1024 * 1024;

      if (file.size > maxSize) {

        this.errorMessage.set(
          'O logótipo não pode ultrapassar 2 MB.'
        );

        return;
      }

    } else {

      // =====================================
      // VALIDAR DOCUMENTOS PDF
      // =====================================

      if (file.type !== 'application/pdf') {

        this.errorMessage.set(
          'O documento deve estar em formato PDF.'
        );

        return;
      }
    }

    this.uploading.set(type);

    // =====================================
    // ESCOLHER OPERAÇÃO
    // =====================================

    const uploadRequest = type === 'logo'
      ? this.companyService.uploadLogo(file)
      : type === 'registration'
        ? this.companyService.uploadRegistrationDocument(file)
        : this.companyService.uploadNifDocument(file);

    // =====================================
    // ENVIAR FICHEIRO
    // =====================================

    uploadRequest.subscribe({

      next: (company: CompanyProfileResponse) => {

        this.uploading.set(null);

        this.applyProfile(company);

        this.successMessage.set(
          'Documento enviado com sucesso.'
        );
      },

      error: (error: HttpErrorResponse) => {

        this.uploading.set(null);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível enviar o documento.'
          )
        );
      }
    });
  }

  // =====================================
  // SUBMETER PERFIL À EXTENSÃO
  // =====================================

  submitForReview(): void {

    if (
      !this.profile() ||
      !this.canEdit() ||
      this.saving() ||
      this.submitting() ||
      this.uploading() !== null ||
      this.loading()
    ) {
      return;
    }

    this.clearMessages();

    // Garantir que os dados alterados
    // foram guardados antes da submissão.
    if (this.form.dirty) {

      this.errorMessage.set(
        'Guarde as alterações antes de submeter o perfil.'
      );

      return;
    }

    this.submitting.set(true);

    this.companyService.submitForReview().subscribe({

      next: (company: CompanyProfileResponse) => {

        this.submitting.set(false);

        this.applyProfile(company);

        this.successMessage.set(
          'Perfil submetido à Extensão para análise.'
        );
      },

      error: (error: HttpErrorResponse) => {

        this.submitting.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível submeter o perfil à Extensão.'
          )
        );
      }
    });
  }

  // =====================================
  // LIMPAR MENSAGENS
  // =====================================

  private clearMessages(): void {

    this.successMessage.set('');
    this.errorMessage.set('');
  }

  // =====================================
  // TRATAR ERROS DO BACKEND
  // =====================================

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    const response: unknown = error.error;

    if (
      typeof response === 'string' &&
      response.trim()
    ) {
      return response;
    }

    if (
      response !== null &&
      typeof response === 'object'
    ) {

      const data = response as {
        message?: unknown;
        detail?: unknown;
        error?: unknown;
      };

      if (
        typeof data.message === 'string' &&
        data.message.trim()
      ) {
        return data.message;
      }

      if (
        typeof data.detail === 'string' &&
        data.detail.trim()
      ) {
        return data.detail;
      }
    }

    if (error.status === 0) {

      return 'Não foi possível comunicar com o servidor.';
    }

    if (error.status === 401) {

      return 'A sua sessão expirou. Inicie sessão novamente.';
    }

    if (error.status === 403) {

      return 'Não tem autorização para realizar esta operação.';
    }

    return fallback;
  }


  // =====================================
  // VISUALIZAÇÃO DO LOGÓTIPO
  // =====================================

  readonly logoUrl = signal<string | null>(null);

  readonly loadingLogo = signal(false);

  // =====================================
  // CARREGAR LOGÓTIPO
  // =====================================

  loadLogo(): void {

    const company = this.profile();

    if (!company?.logoPath) {
      this.clearLogo();
      return;
    }

    this.loadingLogo.set(true);

    this.companyService.getMyLogo().subscribe({

      next: (blob: Blob) => {

        if (!blob.type.startsWith('image/')) {
          this.loadingLogo.set(false);
          return;
        }

        this.clearLogo();

        const url = URL.createObjectURL(blob);

        this.logoUrl.set(url);
        this.loadingLogo.set(false);
      },

      error: () => {
        this.loadingLogo.set(false);
      }
    });
  }

  // =====================================
  // VISUALIZAR DOCUMENTOS
  // =====================================

  viewDocument(
    type: 'registration' | 'nif'
  ): void {

    const company = this.profile();

    if (!company) {
      return;
    }

    if (
      type === 'registration' &&
      !company.hasRegistrationDocument
    ) {
      return;
    }

    if (
      type === 'nif' &&
      !company.hasNifDocument
    ) {
      return;
    }

    const request$ = type === 'registration'
      ? this.companyService.getMyRegistrationDocument()
      : this.companyService.getMyNifDocument();

    // Abrir a janela durante o clique para
    // evitar o bloqueio de pop-ups.
    const documentWindow = window.open(
      '',
      '_blank'
    );

    if (!documentWindow) {
      this.errorMessage.set(
        'O navegador bloqueou a abertura do documento.'
      );
      return;
    }

    request$.subscribe({

      next: (blob: Blob) => {

        if (blob.type !== 'application/pdf') {
          documentWindow.close();

          this.errorMessage.set(
            'O ficheiro recebido não é um PDF válido.'
          );

          return;
        }

        const url = URL.createObjectURL(blob);

        documentWindow.location.href = url;

        // A URL temporária mantém-se válida
        // até esta página ser descarregada.
      },

      error: () => {

        documentWindow.close();

        this.errorMessage.set(
          'Não foi possível visualizar o documento.'
        );
      }
    });
  }

  // =====================================
  // LIMPAR LOGÓTIPO ANTERIOR
  // =====================================

  private clearLogo(): void {

    const currentUrl = this.logoUrl();

    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
    }

    this.logoUrl.set(null);
  }

  // =====================================
  // LIMPEZA DO COMPONENTE
  // =====================================

  ngOnDestroy(): void {
    this.clearLogo();
  }

}
