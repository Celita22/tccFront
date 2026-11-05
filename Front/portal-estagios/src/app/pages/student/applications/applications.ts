import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import {
  StudentApplicationService
} from '../../../services/student/student-application';

import type {
  StudentApplication,
  ApplicationStatus,
  ApplicationStatusHistory
} from '../../../models/student/student-application';

type ApplicationFilter = ApplicationStatus | 'ALL';

@Component({
  selector: 'app-student-applications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './applications.html',
  styleUrl: './applications.css'
})
export class Applications implements OnInit {

  private readonly service = inject(StudentApplicationService);
  private readonly route = inject(ActivatedRoute);

  readonly applications = signal<StudentApplication[]>([]);
  readonly selected = signal<StudentApplication | null>(null);
  readonly history = signal<ApplicationStatusHistory[]>([]);

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly loadingHistory = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal(false);

  readonly searchTerm = signal('');
  readonly filter = signal<ApplicationFilter>('ALL');

  readonly showWithdrawConfirmation = signal(false);

  readonly errorMessage = signal('');
  readonly detailError = signal('');
  readonly historyError = signal('');
  readonly successMessage = signal('');

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() => this.applications().length);

  readonly underAnalysis = computed(() =>
    this.applications().filter(item =>
      [
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW_SCHEDULED',
        'INTERVIEW_COMPLETED'
      ].includes(item.status)
    ).length
  );

  readonly accepted = computed(() =>
    this.applications().filter(
      item => item.status === 'ACCEPTED'
    ).length
  );

  readonly rejected = computed(() =>
    this.applications().filter(
      item => item.status === 'REJECTED'
    ).length
  );

  // =====================================
  // PESQUISA E FILTROS
  // =====================================

  readonly filteredApplications = computed(() => {

    const filter = this.filter();
    const search = this.searchTerm().trim().toLowerCase();

    return this.applications().filter(item => {

      const matchesStatus =
        filter === 'ALL' || item.status === filter;

      const content = [
        item.jobTitle,
        item.companyName,
        item.studentName
      ].join(' ').toLowerCase();

      return matchesStatus && content.includes(search);
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadApplications();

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
  // LISTAR CANDIDATURAS
  // =====================================

  loadApplications(): void {

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    this.service.getMyApplications().subscribe({

      next: data => {

        this.applications.set(data);
        this.loading.set(false);

        const current = this.selected();

        if (current) {
          const updated = data.find(
            item => item.id === current.id
          );

          if (updated) this.selected.set(updated);
        }
      },

      error: (error: HttpErrorResponse) => {

        this.loading.set(false);
        this.loadError.set(true);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível carregar as tuas candidaturas.'
          )
        );
      }
    });
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  setFilter(filter: ApplicationFilter): void {
    this.filter.set(filter);
  }

  // =====================================
  // ABRIR DETALHES
  // =====================================

  openApplication(item: StudentApplication): void {

    this.selected.set(item);

    this.detailError.set('');
    this.historyError.set('');
    this.history.set([]);
    this.showWithdrawConfirmation.set(false);

    this.loadHistory(item.id);
  }

  openById(id: number): void {

    this.loadingDetails.set(true);
    this.detailError.set('');

    this.service.getMyApplication(id).subscribe({

      next: item => {

        this.loadingDetails.set(false);
        this.openApplication(item);
      },

      error: (error: HttpErrorResponse) => {

        this.loadingDetails.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível consultar a candidatura.'
          )
        );
      }
    });
  }

  closeDetails(): void {

    if (this.saving()) return;

    this.selected.set(null);
    this.history.set([]);
    this.showWithdrawConfirmation.set(false);
    this.detailError.set('');
    this.historyError.set('');
  }

  // =====================================
  // CONSULTAR HISTÓRICO
  // =====================================

  loadHistory(applicationId: number): void {

    this.loadingHistory.set(true);
    this.historyError.set('');

    this.service.getMyHistory(applicationId).subscribe({

      next: data => {

        // Evitar apresentar histórico de uma
        // candidatura que já foi fechada.
        if (this.selected()?.id === applicationId) {
          this.history.set(data);
        }

        this.loadingHistory.set(false);
      },

      error: (error: HttpErrorResponse) => {

        if (this.selected()?.id === applicationId) {
          this.historyError.set(
            this.getErrorMessage(
              error,
              'Não foi possível consultar o histórico.'
            )
          );
        }

        this.loadingHistory.set(false);
      }
    });
  }

  // =====================================
  // REGRAS DE RETIRADA
  // =====================================

  canWithdraw(item: StudentApplication): boolean {

    return [
      'SUBMITTED',
      'UNDER_REVIEW',
      'SHORTLISTED',
      'INTERVIEW_SCHEDULED',
      'INTERVIEW_COMPLETED'
    ].includes(item.status);
  }

  prepareWithdraw(): void {

    const item = this.selected();

    if (!item || !this.canWithdraw(item) || this.saving()) {
      return;
    }

    this.detailError.set('');
    this.showWithdrawConfirmation.set(true);
  }

  cancelWithdraw(): void {

    if (this.saving()) return;

    this.showWithdrawConfirmation.set(false);
    this.detailError.set('');
  }

  // =====================================
  // RETIRAR CANDIDATURA
  // =====================================

  confirmWithdraw(): void {

    const item = this.selected();

    if (
      !item ||
      !this.canWithdraw(item) ||
      !this.showWithdrawConfirmation() ||
      this.saving()
    ) {
      return;
    }

    this.saving.set(true);
    this.detailError.set('');

    this.service.withdrawApplication(item.id).subscribe({

      next: updated => {

        this.saving.set(false);
        this.showWithdrawConfirmation.set(false);

        this.selected.set(updated);

        this.applications.update(items =>
          items.map(application =>
            application.id === updated.id
              ? updated
              : application
          )
        );

        this.successMessage.set(
          'Candidatura retirada com sucesso.'
        );

        this.loadHistory(updated.id);
      },

      error: (error: HttpErrorResponse) => {

        this.saving.set(false);

        this.detailError.set(
          this.getErrorMessage(
            error,
            'Não foi possível retirar a candidatura.'
          )
        );
      }
    });
  }

  // =====================================
  // ESTADOS
  // =====================================

  statusLabel(status: ApplicationStatus): string {

    const labels: Record<ApplicationStatus, string> = {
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

    return labels[status];
  }

  statusDescription(status: ApplicationStatus): string {

    const descriptions: Record<ApplicationStatus, string> = {
      SUBMITTED:
        'A tua candidatura foi submetida e aguarda análise da Empresa.',

      UNDER_REVIEW:
        'A Empresa está a analisar a tua candidatura.',

      SHORTLISTED:
        'Foste pré-seleccionado para continuar no processo.',

      INTERVIEW_SCHEDULED:
        'A Empresa agendou uma entrevista. Consulta as informações abaixo.',

      INTERVIEW_COMPLETED:
        'A entrevista foi realizada. Aguarda a decisão da Empresa.',

      ACCEPTED:
        'A tua candidatura foi aceite. Aguarda o registo e a formalização do estágio.',

      REJECTED:
        'A Empresa decidiu não avançar com a tua candidatura.',

      WITHDRAWN:
        'Esta candidatura foi retirada por ti.',

      CANCELLED:
        'O processo desta candidatura foi cancelado.'
    };

    return descriptions[status];
  }

  // =====================================
  // TRATAMENTO DE ERROS
  // =====================================

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    const detail = error.error?.detail;
    const message = error.error?.message;

    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    return fallback;
  }
}
