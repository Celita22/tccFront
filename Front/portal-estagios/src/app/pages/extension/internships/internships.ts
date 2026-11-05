import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import {
  ExtensionInternship
} from '../../../services/extension/extension-internship';

import type {
  CompanyInternship as InternshipModel,
  InternshipStatus
} from '../../../models/company/company-internship';

type InternshipFilter = InternshipStatus | 'ALL';
type ActionMode = 'formalize' | 'cancel' | null;

@Component({
  selector: 'app-extension-internships',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './internships.html',
  styleUrl: './internships.css'
})
export class Internships implements OnInit {

  private readonly internshipService =
    inject(ExtensionInternship);

  private readonly route = inject(ActivatedRoute);

  // =====================================
  // ESTADOS DA PÁGINA
  // =====================================

  readonly internships = signal<InternshipModel[]>([]);

  readonly selected = signal<InternshipModel | null>(null);

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal(false);

  readonly errorMessage = signal('');
  readonly detailError = signal('');
  readonly successMessage = signal('');

  readonly searchTerm = signal('');
  readonly filter = signal<InternshipFilter>('ALL');

  readonly actionMode = signal<ActionMode>(null);
  readonly cancellationReason = signal('');

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() =>
    this.internships().length
  );

  readonly pending = computed(() =>
    this.countStatus('PENDING_FORMALIZATION')
  );

  readonly ready = computed(() =>
    this.countStatus('READY_TO_START')
  );

  readonly active = computed(() =>
    this.countStatus('ACTIVE')
  );

  readonly completed = computed(() =>
    this.countStatus('COMPLETED')
  );

  readonly cancelled = computed(() =>
    this.countStatus('CANCELLED')
  );

  private countStatus(status: InternshipStatus): number {
    return this.internships().filter(
      item => item.status === status
    ).length;
  }

  // =====================================
  // FILTRAR ESTÁGIOS
  // =====================================

  readonly filteredInternships = computed(() => {

    const currentFilter = this.filter();

    const search = this.searchTerm()
      .trim()
      .toLowerCase();

    return this.internships().filter(item => {

      const matchesStatus =
        currentFilter === 'ALL' ||
        item.status === currentFilter;

      const content = [
        item.studentName,
        item.companyName,
        item.jobTitle,
        item.internshipLocation ?? ''
      ].join(' ').toLowerCase();

      return matchesStatus && content.includes(search);
    });
  });

  // =====================================
  // VERIFICAR CONDIÇÕES DO ESTÁGIO
  // =====================================

  readonly hasCompleteDetails = computed(() => {

    const item = this.selected();

    if (!item) {
      return false;
    }

    return Boolean(
      item.expectedStartDate &&
      item.expectedEndDate &&
      item.expectedEndDate > item.expectedStartDate &&
      item.internshipSupervisor?.trim() &&
      item.internshipLocation?.trim() &&
      item.activitiesDescription?.trim()
    );
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadInternships();

    this.route.paramMap.subscribe(params => {

      const idParam = params.get('id');

      if (!idParam) {
        this.closeDetails();
        return;
      }

      const id = Number(idParam);

      if (Number.isInteger(id) && id > 0) {
        this.openById(id);
      }
    });
  }

  // =====================================
  // LISTAR ESTÁGIOS
  // =====================================

  loadInternships(): void {

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    this.internshipService.getAll().subscribe({

      next: data => {

        this.internships.set(data);
        this.loading.set(false);

        // Actualizar também os dados do painel aberto.
        const current = this.selected();

        if (current) {

          const updated = data.find(
            item => item.id === current.id
          );

          if (updated) {
            this.selected.set(updated);
          }
        }
      },

      error: (error: HttpErrorResponse) => {

        this.loading.set(false);
        this.loadError.set(true);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível carregar os estágios.'
          )
        );
      }
    });
  }

  // =====================================
  // PESQUISA
  // =====================================

  onSearch(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.searchTerm.set(input.value);
  }

  setFilter(filter: InternshipFilter): void {
    this.filter.set(filter);
  }

  // =====================================
  // ABRIR DETALHES
  // =====================================

  openInternship(item: InternshipModel): void {

    this.selected.set(item);

    this.actionMode.set(null);
    this.detailError.set('');
    this.successMessage.set('');
    this.cancellationReason.set('');
  }

  // =====================================
  // CONSULTAR ESTÁGIO POR ID
  // =====================================

  openById(id: number): void {

    this.loadingDetails.set(true);
    this.errorMessage.set('');

    this.internshipService.getById(id).subscribe({

      next: item => {

        this.loadingDetails.set(false);
        this.openInternship(item);
      },

      error: (error: HttpErrorResponse) => {

        this.loadingDetails.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível consultar o estágio.'
          )
        );
      }
    });
  }

  // =====================================
  // FECHAR DETALHES
  // =====================================

  closeDetails(): void {

    if (this.saving()) {
      return;
    }

    this.selected.set(null);
    this.actionMode.set(null);
    this.detailError.set('');
    this.successMessage.set('');
    this.cancellationReason.set('');
  }

  // =====================================
  // PREPARAR FORMALIZAÇÃO
  // =====================================

  prepareFormalization(): void {

    const item = this.selected();

    if (
      !item ||
      item.status !== 'PENDING_FORMALIZATION' ||
      this.saving()
    ) {
      return;
    }

    this.detailError.set('');
    this.successMessage.set('');
    this.actionMode.set('formalize');
  }

  // =====================================
  // CONFIRMAR FORMALIZAÇÃO
  // =====================================

  confirmFormalization(): void {

    const item = this.selected();

    if (
      !item ||
      item.status !== 'PENDING_FORMALIZATION' ||
      this.actionMode() !== 'formalize' ||
      this.saving()
    ) {
      return;
    }

    if (!this.hasCompleteDetails()) {

      this.detailError.set(
        'As condições do estágio devem estar completas antes da formalização.'
      );

      return;
    }

    this.saving.set(true);
    this.detailError.set('');
    this.successMessage.set('');

    this.internshipService
      .confirmFormalization(item.id)
      .subscribe({

        next: updated => {

          this.saving.set(false);

          this.applyUpdate(updated);
          this.actionMode.set(null);

          this.successMessage.set(
            'Formalização confirmada com sucesso. A Empresa já pode registar o início do estágio.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.saving.set(false);

          this.detailError.set(
            this.getErrorMessage(
              error,
              'Não foi possível confirmar a formalização.'
            )
          );
        }
      });
  }

  // =====================================
  // VERIFICAR SE PODE CANCELAR
  // =====================================

  canCancel(item: InternshipModel): boolean {

    return [
      'PENDING_FORMALIZATION',
      'READY_TO_START',
      'ACTIVE'
    ].includes(item.status);
  }

  // =====================================
  // PREPARAR CANCELAMENTO
  // =====================================

  prepareCancellation(): void {

    const item = this.selected();

    if (
      !item ||
      !this.canCancel(item) ||
      this.saving()
    ) {
      return;
    }

    this.actionMode.set('cancel');
    this.cancellationReason.set('');
    this.detailError.set('');
    this.successMessage.set('');
  }

  // =====================================
  // ALTERAR MOTIVO
  // =====================================

  onReasonChange(event: Event): void {

    const textarea =
      event.target as HTMLTextAreaElement;

    this.cancellationReason.set(
      textarea.value
    );
  }

  // =====================================
  // CONFIRMAR CANCELAMENTO
  // =====================================

  confirmCancellation(): void {

    const item = this.selected();

    if (
      !item ||
      !this.canCancel(item) ||
      this.actionMode() !== 'cancel' ||
      this.saving()
    ) {
      return;
    }

    const reason =
      this.cancellationReason().trim();

    if (!reason) {

      this.detailError.set(
        'O motivo do cancelamento é obrigatório.'
      );

      return;
    }

    if (reason.length > 1000) {

      this.detailError.set(
        'O motivo não pode ultrapassar 1000 caracteres.'
      );

      return;
    }

    this.saving.set(true);
    this.detailError.set('');
    this.successMessage.set('');

    this.internshipService
      .cancel(item.id, reason)
      .subscribe({

        next: updated => {

          this.saving.set(false);

          this.applyUpdate(updated);
          this.actionMode.set(null);
          this.cancellationReason.set('');

          this.successMessage.set(
            'Estágio cancelado com sucesso. O motivo foi comunicado ao Estudante e à Empresa.'
          );
        },

        error: (error: HttpErrorResponse) => {

          this.saving.set(false);

          this.detailError.set(
            this.getErrorMessage(
              error,
              'Não foi possível cancelar o estágio.'
            )
          );
        }
      });
  }

  // =====================================
  // FECHAR CONFIRMAÇÃO
  // =====================================

  cancelAction(): void {

    if (this.saving()) {
      return;
    }

    this.actionMode.set(null);
    this.detailError.set('');
    this.cancellationReason.set('');
  }

  // =====================================
  // ACTUALIZAR ESTÁGIO NA LISTAGEM
  // =====================================

  private applyUpdate(updated: InternshipModel): void {

    this.selected.set(updated);

    this.internships.update(items => {

      return items.map(item =>
        item.id === updated.id
          ? updated
          : item
      );
    });
  }

  // =====================================
  // TRADUZIR ESTADOS
  // =====================================

  statusLabel(status: InternshipStatus): string {

    const labels: Record<InternshipStatus, string> = {

      PENDING_FORMALIZATION: 'Por formalizar',

      READY_TO_START: 'Pronto para iniciar',

      ACTIVE: 'Em curso',

      COMPLETED: 'Concluído',

      CANCELLED: 'Cancelado'
    };

    return labels[status];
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

    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    return fallback;
  }
}
