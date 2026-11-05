import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CompanyValidation } from
  '../../../services/extension/company-validation';

import { Notification } from
  '../../../services/notification/notification';

import {
  CompanyValidationResponse,
  CompanyValidationHistoryResponse,
  CompanyProfileStatus,
  CompanyDecisionType,
  CompanyDocumentType
} from '../../../models/extension/company-validation';

type CompanyFilter = CompanyProfileStatus | 'ALL';

@Component({
  selector: 'app-extension-companies',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './companies.html',
  styleUrl: './companies.css'
})
export class Companies implements OnInit {

  private readonly companyService = inject(CompanyValidation);
  private readonly notification = inject(Notification);

  readonly companies = signal<CompanyValidationResponse[]>([]);
  readonly selectedCompany = signal<CompanyValidationResponse | null>(null);
  readonly history = signal<CompanyValidationHistoryResponse[]>([]);

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly loadingHistory = signal(false);
  readonly savingDecision = signal(false);

  readonly searchTerm = signal('');
  readonly activeFilter = signal<CompanyFilter>('PENDING_REVIEW');

  readonly errorMessage = signal<string | null>(null);
  readonly decisionType = signal<CompanyDecisionType | null>(null);
  readonly decisionReason = signal('');

  readonly totalCount = computed(() => this.companies().length);

  readonly pendingCount = computed(() =>
    this.companies().filter(c => c.status === 'PENDING_REVIEW').length
  );

  readonly approvedCount = computed(() =>
    this.companies().filter(c => c.status === 'APPROVED').length
  );

  readonly correctionsCount = computed(() =>
    this.companies().filter(c => c.status === 'CORRECTION_REQUIRED').length
  );

  readonly filteredCompanies = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    return this.companies().filter(company => {
      const statusMatches =
        this.activeFilter() === 'ALL' ||
        company.status === this.activeFilter();

      const searchMatches = !search || [
        company.name,
        company.legalName,
        company.tradeName,
        company.nif,
        company.email,
        company.businessSector
      ].some(value => (value ?? '').toLowerCase().includes(search));

      return statusMatches && searchMatches;
    });
  });

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    if (this.loading() || this.savingDecision()) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    // Carregar todas para calcular os indicadores correctamente.
    this.companyService.getCompanies().subscribe({
      next: companies => {
        this.companies.set(companies);
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.errorMessage.set(this.getErrorMessage(error));
      }
    });
  }

  setFilter(filter: CompanyFilter): void {
    this.activeFilter.set(filter);
  }

  onSearch(event: Event): void {
    this.searchTerm.set(
      (event.target as HTMLInputElement).value
    );
  }

  openCompany(company: CompanyValidationResponse): void {
    this.selectedCompany.set(company);
    this.history.set([]);
    this.decisionType.set(null);
    this.loadingDetails.set(true);

    this.companyService.getCompany(company.companyId).subscribe({
      next: detail => {
        this.selectedCompany.set(detail);
        this.loadingDetails.set(false);
        this.loadHistory(detail.companyId);
      },
      error: error => {
        this.loadingDetails.set(false);
        this.notification.error(
          'Erro ao consultar empresa',
          this.getErrorMessage(error)
        );
      }
    });
  }

  closeCompany(): void {
    if (this.savingDecision()) return;

    this.selectedCompany.set(null);
    this.history.set([]);
    this.decisionType.set(null);
    this.decisionReason.set('');
  }

  loadHistory(companyId: number): void {
    this.loadingHistory.set(true);

    this.companyService.getCompanyHistory(companyId).subscribe({
      next: history => {
        if (this.selectedCompany()?.companyId === companyId) {
          this.history.set(history);
        }
        this.loadingHistory.set(false);
      },
      error: () => {
        this.loadingHistory.set(false);
        this.notification.error(
          'Erro ao consultar histórico',
          'Não foi possível carregar o histórico da empresa.'
        );
      }
    });
  }

  openDecision(type: CompanyDecisionType): void {
    if (this.selectedCompany()?.status !== 'PENDING_REVIEW') return;

    this.decisionType.set(type);
    this.decisionReason.set('');
  }

  closeDecision(): void {
    if (this.savingDecision()) return;

    this.decisionType.set(null);
    this.decisionReason.set('');
  }

  onReasonChange(event: Event): void {
    this.decisionReason.set(
      (event.target as HTMLTextAreaElement).value
    );
  }

  confirmDecision(): void {
    const company = this.selectedCompany();
    const type = this.decisionType();
    const reason = this.decisionReason().trim();

    if (!company || !type || this.savingDecision()) return;

    if (company.status !== 'PENDING_REVIEW') {
      this.notification.error(
        'Operação indisponível',
        'A empresa já não está pendente de validação.'
      );
      return;
    }

    if (type !== 'approve' && !reason) {
      this.notification.error(
        'Motivo obrigatório',
        'Indica o motivo da rejeição ou das correcções.'
      );
      return;
    }

    if (reason.length > 1000) {
      this.notification.error(
        'Motivo demasiado longo',
        'O motivo não pode ultrapassar 1000 caracteres.'
      );
      return;
    }

    let request$: Observable<CompanyValidationResponse>;

    switch (type) {
      case 'approve':
        request$ = this.companyService.approveCompany(company.companyId);
        break;
      case 'reject':
        request$ = this.companyService.rejectCompany(
          company.companyId,
          { reason }
        );
        break;
      case 'corrections':
        request$ = this.companyService.requestCorrections(
          company.companyId,
          { reason }
        );
        break;
    }

    this.savingDecision.set(true);

    request$.subscribe({
      next: updated => {
        this.companies.update(items =>
          items.map(item =>
            item.companyId === updated.companyId ? updated : item
          )
        );

        this.selectedCompany.set(updated);
        this.savingDecision.set(false);
        this.decisionType.set(null);
        this.decisionReason.set('');
        this.loadHistory(updated.companyId);

        this.notification.success(
          'Validação concluída',
          type === 'approve'
            ? 'A empresa foi aprovada com sucesso.'
            : type === 'reject'
              ? 'A empresa foi rejeitada e o motivo foi registado.'
              : 'O pedido de correcções foi registado.'
        );
      },
      error: error => {
        this.savingDecision.set(false);
        this.notification.error(
          'Erro ao validar empresa',
          this.getErrorMessage(error)
        );
      }
    });
  }

  viewDocument(type: CompanyDocumentType): void {
    const company = this.selectedCompany();
    if (!company) return;

    // Abrir durante o clique para evitar bloqueio de pop-ups.
    const preview = window.open('', '_blank');

    if (!preview) {
      this.notification.error(
        'Visualização bloqueada',
        'Permite a abertura de janelas para visualizar o documento.'
      );
      return;
    }

    this.companyService.getCompanyFile(
      company.companyId, type
    ).subscribe({
      next: blob => {
        if (!blob.size) {
          preview.close();
          this.notification.error(
            'Documento vazio',
            'O documento não tem conteúdo.'
          );
          return;
        }

        preview.location.href = URL.createObjectURL(blob);
      },
      error: error => {
        preview.close();
        this.notification.error(
          'Erro ao abrir documento',
          this.getErrorMessage(error)
        );
      }
    });
  }

  getStatusLabel(status: CompanyProfileStatus): string {
    const labels: Record<CompanyProfileStatus, string> = {
      INCOMPLETE: 'Incompleto',
      PENDING_REVIEW: 'Pendente',
      CORRECTION_REQUIRED: 'Correcções',
      APPROVED: 'Aprovada',
      REJECTED: 'Rejeitada'
    };

    return labels[status] ?? status;
  }

  getDecisionTitle(): string {
    switch (this.decisionType()) {
      case 'approve': return 'Aprovar empresa';
      case 'reject': return 'Rejeitar empresa';
      case 'corrections': return 'Solicitar correcções';
      default: return '';
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0: return 'Não foi possível comunicar com o backend.';
        case 400: return 'Os dados da operação são inválidos.';
        case 401: return 'A sessão expirou. Inicia sessão novamente.';
        case 403: return 'Não tens permissão para esta operação.';
        case 404: return 'O recurso solicitado não foi encontrado.';
        case 409: return 'A empresa já não está pendente de validação.';
        case 500: return 'Ocorreu um erro interno no backend.';
        default: return `Erro HTTP ${error.status}.`;
      }
    }

    return 'Não foi possível concluir a operação.';
  }
}
