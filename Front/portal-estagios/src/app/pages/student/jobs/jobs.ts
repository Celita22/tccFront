import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  StudentJobService
} from '../../../services/student/student-job';

import type {
  StudentJob,
  StudentJobFilters,
  CreateApplicationRequest
} from '../../../models/student/student-job';

@Component({
  selector: 'app-student-jobs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './jobs.html',
  styleUrl: './jobs.css'
})
export class Jobs implements OnInit {

  private readonly jobService = inject(StudentJobService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  private readonly backendUrl = 'http://localhost:8080';

  // =====================================
  // ESTADOS
  // =====================================

  readonly jobs = signal<StudentJob[]>([]);
  readonly selected = signal<StudentJob | null>(null);
  readonly recommended = computed(() => this.jobs()
    .filter(j => j.eligible && !j.alreadyApplied && j.compatibilityScore != null)
    .sort((a,b) => (b.compatibilityScore ?? 0) - (a.compatibilityScore ?? 0))
    .slice(0, 5));

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly submitting = signal(false);
  readonly loadError = signal(false);

  readonly showApplicationForm = signal(false);

  readonly errorMessage = signal('');
  readonly detailError = signal('');
  readonly successMessage = signal('');

  // =====================================
  // LOGÓTIPOS
  // =====================================

  readonly failedLogos = signal<Set<number>>(
    new Set<number>()
  );

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() =>
    this.jobs().length
  );

  readonly eligibleCount = computed(() =>
    this.jobs().filter(
      job => job.eligible
    ).length
  );

  readonly availableCount = computed(() =>
    this.jobs().filter(
      job => job.eligible && !job.alreadyApplied
    ).length
  );

  // =====================================
  // FORMULÁRIO DE FILTROS
  // =====================================

  readonly filtersForm = this.fb.nonNullable.group({

    search: [''],
    province: [''],
    workMode: [''],
    paid: ['ALL'],
    eligibleOnly: [false]

  });

  // =====================================
  // CARTA DE MOTIVAÇÃO
  // =====================================

  readonly applicationForm = this.fb.nonNullable.group({

    motivationLetter: [
      '',
      [
        Validators.maxLength(2000)
      ]
    ]

  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadJobs();

    this.route.paramMap.subscribe(params => {

      const rawId = params.get('id');

      if (rawId === null) {
        this.closeDetails();
        return;
      }

      const id = Number(rawId);

      if (Number.isInteger(id) && id > 0) {
        this.openById(id);
      }
    });
  }

  // =====================================
  // CONSTRUIR FILTROS
  // =====================================

  private buildFilters(): StudentJobFilters {

    const form = this.filtersForm.getRawValue();

    const filters: StudentJobFilters = {
      search: form.search.trim(),
      province: form.province.trim(),
      workMode: form.workMode.trim(),
      eligibleOnly: form.eligibleOnly
    };

    if (form.paid === 'true') {
      filters.paid = true;
    }

    if (form.paid === 'false') {
      filters.paid = false;
    }

    return filters;
  }

  // =====================================
  // LISTAR VAGAS
  // =====================================

  loadJobs(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    const filters = this.buildFilters();

    this.jobService
      .getAvailableJobs(filters)
      .subscribe({

        next: data => {

          this.jobs.set(data);
          this.loading.set(false);

          const current = this.selected();

          if (current) {

            const updated = data.find(
              job => job.id === current.id
            );

            if (updated) {
              this.selected.set(updated);
            }
          }
        },

        error: (error: HttpErrorResponse) => {

          this.loading.set(false);
          this.loadError.set(true);
          this.jobs.set([]);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Não foi possível carregar as vagas.'
            )
          );
        }
      });
  }

  // =====================================
  // PESQUISAR
  // =====================================

  searchJobs(): void {

    this.successMessage.set('');
    this.loadJobs();
  }

  // =====================================
  // LIMPAR FILTROS
  // =====================================

  clearFilters(): void {

    if (this.loading()) {
      return;
    }

    this.filtersForm.reset({
      search: '',
      province: '',
      workMode: '',
      paid: 'ALL',
      eligibleOnly: false
    });

    this.loadJobs();
  }

  // =====================================
  // ABRIR DETALHES
  // =====================================

  openJob(job: StudentJob): void {

    this.selected.set(job);

    this.showApplicationForm.set(false);
    this.applicationForm.reset();

    this.detailError.set('');
    this.successMessage.set('');
  }

  // =====================================
  // CONSULTAR PELO ID
  // =====================================

  openById(id: number): void {

    this.loadingDetails.set(true);
    this.detailError.set('');

    this.jobService
      .getJobDetails(id)
      .subscribe({

        next: job => {

          this.loadingDetails.set(false);
          this.openJob(job);
        },

        error: (error: HttpErrorResponse) => {

          this.loadingDetails.set(false);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Não foi possível consultar a vaga.'
            )
          );
        }
      });
  }

  // =====================================
  // FECHAR DETALHES
  // =====================================

  closeDetails(): void {

    if (this.submitting()) {
      return;
    }

    this.selected.set(null);
    this.showApplicationForm.set(false);

    this.applicationForm.reset();
    this.detailError.set('');
  }

  // =====================================
  // OBTER LOGÓTIPO DA EMPRESA
  // =====================================

  getCompanyLogo(job: StudentJob): string | null {

    const logo = job.companyLogoUrl?.trim();

    if (!logo) {
      return null;
    }

    // URL absoluta HTTP(S).
    if (
      logo.startsWith('https://') ||
      logo.startsWith('http://')
    ) {
      return logo;
    }

    // Não aceitar esquemas como javascript: ou data:.
    if (/^[a-z][a-z0-9+.-]*:/i.test(logo)) {
      return null;
    }

    // Caminho relativo fornecido pelo backend.
    const path = logo.startsWith('/')
      ? logo
      : `/${logo}`;

    return `${this.backendUrl}${path}`;
  }

  // =====================================
  // LOGÓTIPO INDISPONÍVEL
  // =====================================

  onLogoError(companyId: number): void {

    this.failedLogos.update(current => {

      const updated = new Set(current);

      updated.add(companyId);

      return updated;
    });
  }

  // =====================================
  // VERIFICAR POSSIBILIDADE DE CANDIDATURA
  // =====================================

  canApply(job: StudentJob): boolean {

    return job.eligible &&
      !job.alreadyApplied;
  }

  // =====================================
  // ABRIR FORMULÁRIO DE CANDIDATURA
  // =====================================

  prepareApplication(): void {

    const job = this.selected();

    if (
      !job ||
      !this.canApply(job) ||
      this.submitting()
    ) {
      return;
    }

    this.applicationForm.reset();

    this.detailError.set('');
    this.showApplicationForm.set(true);
  }

  // =====================================
  // CANCELAR PREENCHIMENTO
  // =====================================

  cancelApplication(): void {

    if (this.submitting()) {
      return;
    }

    this.showApplicationForm.set(false);
    this.applicationForm.reset();
    this.detailError.set('');
  }

  // =====================================
  // SUBMETER CANDIDATURA
  // =====================================

  submitApplication(): void {

    const job = this.selected();

    if (
      !job ||
      !this.canApply(job) ||
      !this.showApplicationForm() ||
      this.submitting()
    ) {
      return;
    }

    if (this.applicationForm.invalid) {

      this.applicationForm.markAllAsTouched();

      this.detailError.set(
        'A carta de motivação não pode ultrapassar 2000 caracteres.'
      );

      return;
    }

    const letter = this.applicationForm
      .getRawValue()
      .motivationLetter
      .trim();

    const request: CreateApplicationRequest = {
      motivationLetter: letter || null
    };

    this.submitting.set(true);
    this.detailError.set('');

    this.jobService
      .apply(job.id, request)
      .subscribe({

        next: () => {

          this.submitting.set(false);

          this.showApplicationForm.set(false);
          this.applicationForm.reset();

          // Actualizar o estado da vaga
          // sem precisar de carregar toda a página.
          const updatedJob: StudentJob = {
            ...job,
            alreadyApplied: true
          };

          this.selected.set(updatedJob);

          this.jobs.update(items =>
            items.map(item =>
              item.id === job.id
                ? updatedJob
                : item
            )
          );

          this.successMessage.set(
            'Candidatura submetida com sucesso! Consulta o acompanhamento em Minhas Candidaturas.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.submitting.set(false);

          this.detailError.set(
            this.getErrorMessage(
              error,
              'Não foi possível submeter a candidatura.'
            )
          );
        }
      });
  }

  // =====================================
  // MODALIDADES
  // =====================================

  workModeLabel(value: string | null): string {

    if (!value) {
      return 'Não informado';
    }

    const labels: Record<string, string> = {
      PRESENCIAL: 'Presencial',
      REMOTO: 'Remoto',
      REMOTE: 'Remoto',
      HIBRIDO: 'Híbrido',
      HYBRID: 'Híbrido'
    };

    return labels[value.toUpperCase()] || value;
  }

  // =====================================
  // TRATAR ERROS DO BACKEND
  // =====================================

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    const detail = error.error?.detail;
    const message = error.error?.message;

    if (
      typeof detail === 'string' &&
      detail.trim()
    ) {
      return detail;
    }

    if (
      typeof message === 'string' &&
      message.trim()
    ) {
      return message;
    }

    return fallback;
  }
}
