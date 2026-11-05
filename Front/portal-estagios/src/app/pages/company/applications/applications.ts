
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

import { ActivatedRoute } from '@angular/router';

import {
  CompanyApplication,
  ApplicationHistory,
  ApplicationStatus,
  UpdateApplicationStatusRequest
} from '../../../services/company/company-application';

import type {
  CompanyApplication as ApplicationModel
} from '../../../models/company/company-application';

type FilterStatus = ApplicationStatus | 'ALL';

@Component({
  selector: 'app-company-applications',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './applications.html',
  styleUrl: './applications.css'
})
export class Applications implements OnInit {

  private readonly applicationService = inject(CompanyApplication);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly applications = signal<ApplicationModel[]>([]);
  readonly selected = signal<ApplicationModel | null>(null);
  readonly history = signal<ApplicationHistory[]>([]);

  readonly loading = signal(true);
  readonly loadingDetails = signal(false);
  readonly loadingHistory = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly detailError = signal('');
  readonly success = signal('');

  readonly search = signal('');
  readonly filter = signal<FilterStatus>('ALL');
  readonly jobFilter = signal<number | null>(null);
  readonly nextStatus = signal<ApplicationStatus | null>(null);

  readonly form = this.fb.nonNullable.group({
    feedback: ['', Validators.maxLength(1000)],
    interviewScheduledAt: [''],
    interviewMode: ['PRESENTIAL'],
    interviewLocation: ['', Validators.maxLength(500)],
    interviewInstructions: ['', Validators.maxLength(1000)]
  });

  readonly total = computed(() => this.applications().length);

  readonly inProgress = computed(() =>
    this.applications().filter(a =>
      [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW_SCHEDULED',
        'INTERVIEW_COMPLETED'
      ].includes(a.status)
    ).length
  );

  readonly interviews = computed(() =>
    this.applications().filter(a =>
      a.status === 'INTERVIEW_SCHEDULED'
    ).length
  );

  readonly accepted = computed(() =>
    this.applications().filter(a =>
      a.status === 'ACCEPTED'
    ).length
  );

  readonly rejected = computed(() =>
    this.applications().filter(a =>
      a.status === 'REJECTED'
    ).length
  );

  readonly jobs = computed(() => {
    const unique = new Map<number, string>();

    for (const a of this.applications()) {
      unique.set(a.jobId, a.jobTitle);
    }

    return [...unique.entries()].map(([id, title]) => ({
      id,
      title
    }));
  });

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.filter();
    const jobId = this.jobFilter();

    return this.applications().filter(a => {
      const matchesSearch =
        `${a.studentName} ${a.jobTitle}`
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        status === 'ALL' || a.status === status;

      const matchesJob =
        jobId === null || a.jobId === jobId;

      return matchesSearch && matchesStatus && matchesJob;
    });
  });

  readonly actions = computed<ApplicationStatus[]>(() => {
    const application = this.selected();

    if (!application) return [];

    switch (application.status) {
      case 'SUBMITTED':
        return ['UNDER_REVIEW', 'REJECTED'];

      case 'UNDER_REVIEW':
        return ['SHORTLISTED', 'REJECTED'];

      case 'SHORTLISTED':
        return ['INTERVIEW_SCHEDULED', 'REJECTED'];

      case 'INTERVIEW_SCHEDULED':
        return ['INTERVIEW_COMPLETED', 'REJECTED'];

      case 'INTERVIEW_COMPLETED':
        return ['ACCEPTED', 'REJECTED'];

      default:
        return [];
    }
  });

  ngOnInit(): void {
    this.loadApplications();

    this.route.queryParamMap.subscribe(params => {
      const jobId = Number(params.get('jobId'));

      this.jobFilter.set(
        Number.isInteger(jobId) && jobId > 0
          ? jobId
          : null
      );
    });

    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));

      if (Number.isInteger(id) && id > 0) {
        this.openById(id);
      } else {
        this.closeDetails();
      }
    });
  }

  // =====================================
  // LISTAR
  // =====================================

  loadApplications(): void {
    this.loading.set(true);
    this.error.set('');

    this.applicationService.getApplications().subscribe({
      next: data => {
        this.applications.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Erro nas candidaturas:', err);
        this.error.set(this.errorText(
          err,
          'Não foi possível carregar as candidaturas.'
        ));
        this.loading.set(false);
      }
    });
  }

  // =====================================
  // DETALHES
  // =====================================

  openApplication(application: ApplicationModel): void {
    this.selected.set(application);
    this.nextStatus.set(null);
    this.detailError.set('');
    this.success.set('');

    this.form.reset({
      feedback: '',
      interviewScheduledAt: '',
      interviewMode: 'PRESENTIAL',
      interviewLocation: '',
      interviewInstructions: ''
    });

    this.loadHistory(application.id);
  }

  openById(id: number): void {
    this.loadingDetails.set(true);
    this.detailError.set('');

    this.applicationService.getApplication(id).subscribe({
      next: application => {
        this.loadingDetails.set(false);
        this.openApplication(application);
      },
      error: (err: HttpErrorResponse) => {
        this.loadingDetails.set(false);
        this.error.set(this.errorText(
          err,
          'Não foi possível consultar a candidatura.'
        ));
      }
    });
  }

  closeDetails(): void {
    if (this.saving()) return;

    this.selected.set(null);
    this.nextStatus.set(null);
    this.history.set([]);
    this.detailError.set('');
  }

  loadHistory(id: number): void {
    this.loadingHistory.set(true);
    this.history.set([]);

    this.applicationService.getHistory(id).subscribe({
      next: data => {
        if (this.selected()?.id === id) {
          this.history.set(data);
          this.loadingHistory.set(false);
        }
      },
      error: (err: HttpErrorResponse) => {
        if (this.selected()?.id === id) {
          this.loadingHistory.set(false);
          this.detailError.set(this.errorText(
            err,
            'Não foi possível consultar o histórico.'
          ));
        }
      }
    });
  }

  // =====================================
  // ESCOLHER PRÓXIMO ESTADO
  // =====================================

  chooseAction(status: ApplicationStatus): void {
    if (!this.actions().includes(status)) return;

    this.nextStatus.set(status);
    this.detailError.set('');
  }

  // =====================================
  // ACTUALIZAR ESTADO
  // =====================================

  saveDecision(): void {
    const application = this.selected();
    const status = this.nextStatus();

    if (
      !application ||
      !status ||
      this.saving() ||
      !this.actions().includes(status)
    ) return;

    const values = this.form.getRawValue();
    const feedback = values.feedback.trim() || null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.detailError.set(
        'Verifica os campos e os limites de caracteres.'
      );
      return;
    }

    if (status === 'REJECTED' && !feedback) {
      this.detailError.set(
        'É obrigatório indicar o motivo da rejeição.'
      );
      return;
    }

    let interviewScheduledAt: string | null = null;
    let interviewMode: string | null = null;
    let interviewLocation: string | null = null;
    let interviewInstructions: string | null = null;

    if (status === 'INTERVIEW_SCHEDULED') {
      const datetime = values.interviewScheduledAt;
      const location = values.interviewLocation.trim();

      if (!datetime || !location) {
        this.detailError.set(
          'Preenche a data, hora e local ou link da entrevista.'
        );
        return;
      }

      if (
        !Number.isFinite(new Date(datetime).getTime()) ||
        new Date(datetime).getTime() <= Date.now()
      ) {
        this.detailError.set(
          'A entrevista deve ser marcada para uma data futura.'
        );
        return;
      }

      interviewScheduledAt =
        datetime.length === 16 ? `${datetime}:00` : datetime;

      interviewMode = values.interviewMode;
      interviewLocation = location;
      interviewInstructions =
        values.interviewInstructions.trim() || null;
    }

    const request: UpdateApplicationStatusRequest = {
      status,
      feedback,
      interviewScheduledAt,
      interviewMode,
      interviewLocation,
      interviewInstructions
    };

    this.saving.set(true);
    this.detailError.set('');
    this.success.set('');

    this.applicationService
      .updateStatus(application.id, request)
      .subscribe({
        next: updated => {
          this.saving.set(false);
          this.selected.set(updated);
          this.nextStatus.set(null);

          this.applications.update(list =>
            list.map(item =>
              item.id === updated.id ? updated : item
            )
          );

          this.success.set(
            'Estado da candidatura actualizado com sucesso.'
          );

          this.loadHistory(updated.id);
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.detailError.set(this.errorText(
            err,
            'Não foi possível actualizar a candidatura.'
          ));
        }
      });
  }

  // =====================================
  // ETIQUETAS
  // =====================================

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      SUBMITTED: 'Submetida',
      UNDER_REVIEW: 'Em análise',
      SHORTLISTED: 'Pré-seleccionada',
      INTERVIEW_SCHEDULED: 'Entrevista agendada',
      INTERVIEW_COMPLETED: 'Entrevista realizada',
      ACCEPTED: 'Aceite',
      REJECTED: 'Rejeitada',
      WITHDRAWN: 'Retirada',
      CANCELLED: 'Cancelada'
    };

    return labels[status] ?? status;
  }

  private errorText(
    error: HttpErrorResponse,
    fallback: string
  ): string {
    return error.error?.detail ||
      error.error?.message ||
      fallback;
  }
}
