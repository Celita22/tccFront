
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { CompanyJob } from
  '../../../services/company/company-job';

import type {
  CompanyJob as CompanyJobModel,
  CompanyJobStatus
} from '../../../models/company/company-job';

// =====================================
// SERVIÇOS
// =====================================

import { Company } from
  '../../../services/company/company';

import { CompanyApplication } from
  '../../../services/company/company-application';

import { NotificationApi } from
  '../../../services/notification/notification-api';

// =====================================
// MODELOS
// =====================================

import type {
  CompanyProfileResponse,
  CompanyProfileStatus
} from '../../../models/company/company-profile';

import type {
  CompanyApplication as CompanyApplicationModel
} from '../../../models/company/company-application';

@Component({
  selector: 'app-company-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  // =====================================
  // SERVIÇOS
  // =====================================

  private readonly companyService = inject(Company);

  private readonly applicationService =
    inject(CompanyApplication);

  private readonly notificationApi =
    inject(NotificationApi);

  // =====================================
  // ESTADOS
  // =====================================

  readonly profile =
    signal<CompanyProfileResponse | null>(null);

  readonly applications =
    signal<CompanyApplicationModel[]>([]);

  readonly loading = signal(true);

  readonly loadingApplications = signal(true);

  readonly applicationsError = signal(false);

  readonly errorMessage = signal('');

  readonly unreadCount =
    this.notificationApi.unreadCount;

  // =====================================
  // DADOS DA EMPRESA
  // =====================================

  readonly companyName = computed(() => {

    return this.profile()?.name?.trim() || 'Empresa';
  });

  // =====================================
  // ESTADO DO PERFIL
  // =====================================

  readonly status = computed<CompanyProfileStatus>(() => {

    return this.profile()?.status || 'INCOMPLETE';
  });

  // =====================================
  // DESCRIÇÃO DO ESTADO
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

      default:
        return 'Perfil incompleto';
    }
  });

  // =====================================
  // VERIFICAR SE A EMPRESA FOI APROVADA
  // =====================================

  readonly isApproved = computed(() => {

    return this.status() === 'APPROVED';
  });

  // =====================================
  // VERIFICAR SE PODE EDITAR PERFIL
  // =====================================

  readonly canEditProfile = computed(() => {

    return (
      this.status() === 'INCOMPLETE' ||
      this.status() === 'CORRECTION_REQUIRED'
    );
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

    const completedDocuments = [
      company.hasRegistrationDocument,
      company.hasNifDocument
    ].filter(Boolean).length;

    const totalRequirements =
      requiredFields.length + 2;

    return Math.round(
      (
        (completedFields + completedDocuments) /
        totalRequirements
      ) * 100
    );
  });

  // =====================================
  // DESCRIÇÃO DA VALIDAÇÃO
  // =====================================

  readonly statusDescription = computed(() => {

    switch (this.status()) {

      case 'APPROVED':
        return (
          'A sua empresa foi validada pela Extensão. ' +
          'Já pode gerir oportunidades de estágio.'
        );

      case 'PENDING_REVIEW':
        return (
          'O perfil da empresa está em análise pela Extensão. ' +
          'Acompanhe as notificações.'
        );

      case 'CORRECTION_REQUIRED':
        return (
          this.profile()?.rejectionReason ||
          'A Extensão solicitou alterações ao perfil da empresa.'
        );

      case 'REJECTED':
        return (
          this.profile()?.rejectionReason ||
          'O perfil não foi aprovado. Consulte a decisão da Extensão.'
        );

      default:
        return (
          'Complete os dados e documentos para solicitar ' +
          'a validação pela Extensão.'
        );
    }
  });

  // =====================================
  // TOTAL DE CANDIDATURAS
  // =====================================

  readonly totalApplications = computed<number | null>(() => {

    if (
      this.loadingApplications() ||
      this.applicationsError()
    ) {
      return null;
    }

    return this.applications().length;
  });

  // =====================================
  // CANDIDATURAS RECENTES
  // =====================================

  readonly recentApplications = computed(() => {

    return [...this.applications()]
      .sort((a, b) => {

        const dateA = a.submittedAt
          ? new Date(a.submittedAt).getTime()
          : 0;

        const dateB = b.submittedAt
          ? new Date(b.submittedAt).getTime()
          : 0;

        return dateB - dateA;
      })
      .slice(0, 5);
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadHome();
  }

  // =====================================
  // ACTUALIZAR DASHBOARD
  // =====================================

  loadHome(): void {

    this.loadProfile();

    this.loadJobs();

    this.loadApplications();

    this.notificationApi.refreshUnreadCount();
    }

  // =====================================
  // CONSULTAR PERFIL DA EMPRESA
  // =====================================

  private loadProfile(): void {

    this.loading.set(true);

    this.errorMessage.set('');

    this.companyService.getMyProfile().subscribe({

      next: (company: CompanyProfileResponse) => {

        this.profile.set(company);

        this.loading.set(false);
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao carregar perfil da empresa:',
          error
        );

        this.loading.set(false);

        this.errorMessage.set(
          error.status === 0
            ? 'Não foi possível comunicar com o servidor.'
            : 'Não foi possível carregar o perfil da empresa.'
        );
      }
    });
  }

  // =====================================
  // CONSULTAR CANDIDATURAS RECEBIDAS
  // =====================================

  private loadApplications(): void {

    this.loadingApplications.set(true);

    this.applicationsError.set(false);

    this.applicationService.getApplications().subscribe({

      next: (
        applications: CompanyApplicationModel[]
      ) => {

        this.applications.set(applications);

        this.loadingApplications.set(false);
      },

      error: (error: HttpErrorResponse) => {

        console.error(
          'Erro ao carregar candidaturas:',
          error
        );

        this.applications.set([]);

        this.applicationsError.set(true);

        this.loadingApplications.set(false);
      }
    });
  }


  // =====================================
  // SERVIÇO DE VAGAS
  // =====================================

  private readonly jobService = inject(CompanyJob);

  // =====================================
  // ESTADOS DAS VAGAS
  // =====================================

  readonly jobs = signal<CompanyJobModel[]>([]);

  readonly loadingJobs = signal(true);

  readonly jobsError = signal(false);

  // =====================================
  // TOTAL DE VAGAS
  // =====================================

  readonly totalJobs = computed<number | null>(() => {

    if (this.loadingJobs() || this.jobsError()) {
      return null;
    }

    return this.jobs().length;
  });

  // =====================================
  // CONTAGEM POR ESTADO
  // =====================================

  readonly jobCounts = computed(() => {

    const counts: Record<CompanyJobStatus, number> = {
      DRAFT: 0,
      PENDING_REVIEW: 0,
      PUBLISHED: 0,
      CORRECTION_REQUIRED: 0,
      REJECTED: 0
    };

    for (const job of this.jobs()) {

      if (Object.prototype.hasOwnProperty.call(
        counts,
        job.status
      )) {
        counts[job.status]++;
      }
    }

    return counts;
  });

  // =====================================
  // VAGAS RECENTES
  // =====================================

  readonly recentJobs = computed(() => {

    return [...this.jobs()]
      .sort((a, b) => {

        const dateA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

        const dateB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

        return dateB - dateA;
      })
      .slice(0, 5);
  });

  // =====================================
  // CONSULTAR VAGAS
  // =====================================

  private loadJobs(): void {

    this.loadingJobs.set(true);
    this.jobsError.set(false);

    this.jobService.getMyJobs().subscribe({

      next: (jobs: CompanyJobModel[]) => {

        this.jobs.set(jobs);

        this.loadingJobs.set(false);
      },

      error: (error: HttpErrorResponse) => {

        console.error(
            'Erro ao consultar vagas:',
            {
            status: error.status,
            url: error.url,
            message: error.message,
            response: error.error
            }
        );

        this.jobs.set([]);
        this.jobsError.set(true);
        this.loadingJobs.set(false);
        }
    });
  }

}
