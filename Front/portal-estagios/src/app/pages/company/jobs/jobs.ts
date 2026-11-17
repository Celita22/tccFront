import { AcademicService, AcademicEntry } from '../../../services/academic';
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
  CompanyJob,
  JobFormRequest
} from '../../../services/company/company-job';

import { CompanyApplication } from
  '../../../services/company/company-application';

import { Company } from '../../../services/company/company';

import type {
  CompanyJob as JobModel,
  CompanyJobStatus
} from '../../../models/company/company-job';

import type {
  CompanyApplication as ApplicationModel
} from '../../../models/company/company-application';

type JobFilter = CompanyJobStatus | 'ALL';

@Component({
  selector: 'app-company-jobs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './jobs.html',
  styleUrl: './jobs.css'
})
export class Jobs implements OnInit {

  private readonly jobService = inject(CompanyJob);
  private readonly applicationService = inject(CompanyApplication);
  private readonly companyService = inject(Company);
  private readonly academicService = inject(AcademicService);
  readonly courses = signal<AcademicEntry[]>([]);
  readonly coursesError = signal('');
  loadCourses(): void {
    this.coursesError.set('');
    this.academicService.courses().subscribe({next: rows => this.courses.set(rows), error: () => this.coursesError.set('Não foi possível carregar os cursos.')});
  }
  selectedCourses(): string[] { return this.form.controls.eligibleCourses.value.split(',').map(c => c.trim()).filter(Boolean); }
  courseOptions(): string[] { return Array.from(new Set([...this.courses().map(c => c.name), ...this.selectedCourses()])); }
  changeCourses(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.form.controls.eligibleCourses.setValue(Array.from(select.selectedOptions, o => o.value).join(', '));
    this.form.controls.eligibleCourses.markAsDirty();
  }
  private readonly fb = inject(FormBuilder);

  // =====================================
  // DADOS
  // =====================================

  readonly jobs = signal<JobModel[]>([]);
  readonly applications = signal<ApplicationModel[]>([]);

  readonly loading = signal(true);
  readonly loadingApplications = signal(true);

  readonly jobsError = signal(false);
  readonly applicationsError = signal(false);

  readonly approved = signal(false);

  readonly searchTerm = signal('');
  readonly activeFilter = signal<JobFilter>('ALL');

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);

  readonly saving = signal(false);
  readonly submittingId = signal<number | null>(null);

  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  // =====================================
  // FORMULÁRIO
  // =====================================

  readonly form = this.fb.nonNullable.group({

    title: ['', [
      Validators.required,
      Validators.maxLength(200)
    ]],

    description: ['', Validators.required],
    responsibilities: ['', Validators.required],
    benefits: [''],
    area: ['', Validators.required],

    mandatoryRequirements: ['', Validators.required],
    preferredRequirements: [''],
    eligibleCourses: ['', Validators.required],

    minimumAcademicYear: [1, [
      Validators.required,
      Validators.min(1),
      Validators.max(7)
    ]],

    province: ['Luanda', Validators.required],
    municipality: ['', Validators.required],
    location: [''],

    workMode: ['PRESENTIAL', Validators.required],
    scheduleType: ['FULL_TIME', Validators.required],

    positions: [1, [
      Validators.required,
      Validators.min(1)
    ]],

    durationMonths: [3, [
      Validators.required,
      Validators.min(1)
    ]],

    paid: ['false', Validators.required],

    expectedStartDate: [''],
    applicationDeadline: ['', Validators.required]
  });

  // =====================================
  // INDICADORES
  // =====================================

  readonly totalJobs = computed(() => this.jobs().length);

  readonly publishedJobs = computed(() =>
    this.jobs().filter(j => j.status === 'PUBLISHED').length
  );

  readonly pendingJobs = computed(() =>
    this.jobs().filter(j => j.status === 'PENDING_REVIEW').length
  );

  readonly draftJobs = computed(() =>
    this.jobs().filter(j => j.status === 'DRAFT').length
  );

  readonly correctionsJobs = computed(() =>
    this.jobs().filter(
      j => j.status === 'CORRECTION_REQUIRED'
    ).length
  );

  // =====================================
  // PESQUISA E FILTROS
  // =====================================

  readonly filteredJobs = computed(() => {

    const search = this.searchTerm().trim().toLowerCase();
    const filter = this.activeFilter();

    return this.jobs().filter(job => {

      const matchesStatus =
        filter === 'ALL' || job.status === filter;

      const text = [
        job.title,
        job.area,
        job.province,
        job.municipality
      ].filter(Boolean).join(' ').toLowerCase();

      return matchesStatus && text.includes(search);
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadCourses();
    this.loadData();
  }

  loadData(): void {
    this.loadProfile();
    this.loadJobs();
    this.loadApplications();
  }

  private loadProfile(): void {

    this.companyService.getMyProfile().subscribe({
      next: company => {
        this.approved.set(company.status === 'APPROVED');
      },
      error: () => {
        this.approved.set(false);
      }
    });
  }

  // =====================================
  // CONSULTAR VAGAS
  // =====================================

  loadJobs(): void {

    this.loading.set(true);
    this.jobsError.set(false);

    this.jobService.getMyJobs().subscribe({

      next: jobs => {

        this.jobs.set(jobs);
        this.loading.set(false);
      },

      error: (error: HttpErrorResponse) => {

        console.error('Erro ao consultar vagas:', error);

        this.jobsError.set(true);
        this.loading.set(false);
        this.errorMessage.set(
          'Não foi possível carregar as vagas da empresa.'
        );
      }
    });
  }

  // =====================================
  // CONSULTAR CANDIDATURAS
  // =====================================

  private loadApplications(): void {

    this.loadingApplications.set(true);
    this.applicationsError.set(false);

    this.applicationService.getApplications().subscribe({

      next: applications => {

        this.applications.set(applications);
        this.loadingApplications.set(false);
      },

      error: error => {

        console.error(
          'Erro ao consultar candidaturas:',
          error
        );

        this.applicationsError.set(true);
        this.loadingApplications.set(false);
      }
    });
  }

  // =====================================
  // OCUPAÇÃO DA VAGA
  // =====================================

  acceptedCount(jobId: number): number {

    return this.applications().filter(application =>
      application.jobId === jobId &&
      application.status === 'ACCEPTED'
    ).length;
  }

  availablePositions(job: JobModel): number {

    return Math.max(
      0,
      (job.positions ?? 0) - this.acceptedCount(job.id)
    );
  }

  occupancyPercent(job: JobModel): number {

    if (!job.positions || job.positions <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round(
        (this.acceptedCount(job.id) / job.positions) * 100
      )
    );
  }

  // =====================================
  // FILTROS
  // =====================================

  updateSearch(value: string): void {
    this.searchTerm.set(value);
  }

  setFilter(filter: JobFilter): void {
    this.activeFilter.set(filter);
  }

  // =====================================
  // ABRIR FORMULÁRIO DE CRIAÇÃO
  // =====================================

  createJob(): void {

    if (!this.approved()) {
      this.errorMessage.set(
        'A empresa precisa de aprovação da Extensão antes de criar vagas.'
      );
      return;
    }

    this.editingId.set(null);

    this.form.reset({
      title: '',
      description: '',
      responsibilities: '',
      benefits: '',
      area: '',
      mandatoryRequirements: '',
      preferredRequirements: '',
      eligibleCourses: '',
      minimumAcademicYear: 1,
      province: 'Luanda',
      municipality: '',
      location: '',
      workMode: 'PRESENTIAL',
      scheduleType: 'FULL_TIME',
      positions: 1,
      durationMonths: 3,
      paid: 'false',
      expectedStartDate: '',
      applicationDeadline: ''
    });

    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  // =====================================
  // EDITAR VAGA
  // =====================================

  editJob(job: JobModel): void {

    if (!this.approved()) {
      this.errorMessage.set(
        'A empresa precisa de aprovação da Extensão.'
      );
      return;
    }

    if (
      job.status !== 'DRAFT' &&
      job.status !== 'CORRECTION_REQUIRED'
    ) {
      this.errorMessage.set(
        'Esta vaga não pode ser editada no estado actual.'
      );
      return;
    }

    this.editingId.set(job.id);

    this.form.patchValue({
      title: job.title,
      description: job.description ?? '',
      responsibilities: job.responsibilities ?? '',
      benefits: job.benefits ?? '',
      area: job.area ?? '',
      mandatoryRequirements: job.mandatoryRequirements ?? '',
      preferredRequirements: job.preferredRequirements ?? '',
      eligibleCourses: job.eligibleCourses ?? '',
      minimumAcademicYear: job.minimumAcademicYear ?? 1,
      province: job.province ?? '',
      municipality: job.municipality ?? '',
      location: job.location ?? '',
      workMode: job.workMode ?? 'PRESENTIAL',
      scheduleType: job.scheduleType ?? 'FULL_TIME',
      positions: job.positions ?? 1,
      durationMonths: job.durationMonths ?? 3,
      paid: String(job.paid ?? false),
      expectedStartDate: job.expectedStartDate ?? '',
      applicationDeadline: job.applicationDeadline ?? ''
    });

    this.errorMessage.set('');
    this.successMessage.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    if (!this.saving()) {
      this.showForm.set(false);
      this.editingId.set(null);
    }
  }

  // =====================================
  // CONSTRUIR REQUEST
  // =====================================

  private buildRequest(): JobFormRequest {

    const value = this.form.getRawValue();

    const optional = (text: string): string | null =>
      text.trim() || null;

    return {
      title: value.title.trim(),
      description: value.description.trim(),
      responsibilities: value.responsibilities.trim(),
      benefits: optional(value.benefits),
      area: value.area.trim(),

      mandatoryRequirements:
        value.mandatoryRequirements.trim(),

      preferredRequirements:
        optional(value.preferredRequirements),

      eligibleCourses: value.eligibleCourses.trim(),
      minimumAcademicYear: Number(value.minimumAcademicYear),

      province: value.province.trim(),
      municipality: value.municipality.trim(),
      location: optional(value.location),

      workMode: value.workMode,
      scheduleType: value.scheduleType,

      positions: Number(value.positions),
      durationMonths: Number(value.durationMonths),
      paid: value.paid === 'true',

      expectedStartDate:
        optional(value.expectedStartDate),

      applicationDeadline: value.applicationDeadline
    };
  }

  // =====================================
  // GUARDAR VAGA
  // =====================================

  saveJob(): void {

    if (this.saving()) {
      return;
    }

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.errorMessage.set(
        'Preenche correctamente os campos obrigatórios.'
      );
      return;
    }

    const request = this.buildRequest();

    if (
      request.expectedStartDate &&
      request.expectedStartDate < request.applicationDeadline
    ) {
      this.errorMessage.set(
        'A data prevista de início não pode ser anterior ao prazo de candidatura.'
      );
      return;
    }

    const id = this.editingId();

    const operation = id === null
      ? this.jobService.createJob(request)
      : this.jobService.updateJob(id, request);

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    operation.subscribe({

      next: saved => {

        this.saving.set(false);
        this.showForm.set(false);
        this.editingId.set(null);

        this.successMessage.set(
          `A vaga "${saved.title}" foi guardada com sucesso.`
        );

        this.loadJobs();
      },

      error: (error: HttpErrorResponse) => {

        this.saving.set(false);

        console.error('Erro ao guardar vaga:', error);

        this.errorMessage.set(
          error.error?.detail ||
          error.error?.message ||
          'Não foi possível guardar a vaga.'
        );
      }
    });
  }

  // =====================================
  // SUBMETER À EXTENSÃO
  // =====================================

  submitJob(job: JobModel): void {

    if (
      this.submittingId() !== null ||
      !this.approved()
    ) {
      return;
    }

    if (
      job.status !== 'DRAFT' &&
      job.status !== 'CORRECTION_REQUIRED'
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Pretendes submeter a vaga "${job.title}" à Extensão para aprovação?`
    );

    if (!confirmed) {
      return;
    }

    this.submittingId.set(job.id);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.jobService.submitJob(job.id).subscribe({

      next: () => {

        this.submittingId.set(null);

        this.successMessage.set(
          'Vaga submetida à Extensão com sucesso.'
        );

        this.loadJobs();
      },

      error: (error: HttpErrorResponse) => {

        this.submittingId.set(null);

        this.errorMessage.set(
          error.error?.detail ||
          error.error?.message ||
          'Não foi possível submeter a vaga.'
        );
      }
    });
  }

  // =====================================
  // ETIQUETAS DOS ESTADOS
  // =====================================

  statusLabel(status: CompanyJobStatus): string {

    const labels: Record<CompanyJobStatus, string> = {
      DRAFT: 'Rascunho',
      PENDING_REVIEW: 'Em análise',
      PUBLISHED: 'Publicada',
      CORRECTION_REQUIRED: 'Requer correcções',
      REJECTED: 'Rejeitada'
    };

    return labels[status] ?? status;
  }
}
