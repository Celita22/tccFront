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
  StudentInternship
} from '../../../services/student/student-internship';

import type {
  CompanyInternship as InternshipModel,
  InternshipStatus
} from '../../../models/company/company-internship';

@Component({
  selector: 'app-student-internships',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './internships.html',
  styleUrl: './internships.css'
})
export class Internships implements OnInit {

  private readonly internshipService =
    inject(StudentInternship);

  private readonly route = inject(ActivatedRoute);

  // =====================================
  // ESTADOS
  // =====================================

  readonly internships = signal<InternshipModel[]>([]);
  readonly selected = signal<InternshipModel | null>(null);

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);

  readonly errorMessage = signal('');
  readonly detailError = signal('');

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() =>
    this.internships().length
  );

  readonly active = computed(() =>
    this.internships().filter(
      item => item.status === 'ACTIVE'
    ).length
  );

  readonly completed = computed(() =>
    this.internships().filter(
      item => item.status === 'COMPLETED'
    ).length
  );

  // =====================================
  // ESTÁGIO PRINCIPAL
  // =====================================

  readonly currentInternship = computed(() => {

    const items = [...this.internships()];

    const priority: InternshipStatus[] = [
      'ACTIVE',
      'READY_TO_START',
      'PENDING_FORMALIZATION',
      'COMPLETED',
      'CANCELLED'
    ];

    for (const status of priority) {

      const match = items.find(
        item => item.status === status
      );

      if (match) {
        return match;
      }
    }

    return null;
  });

  // =====================================
  // HISTÓRICO
  // =====================================

  readonly history = computed(() => {

    const current = this.currentInternship();

    return this.internships().filter(
      item => item.id !== current?.id
    );
  });

  // =====================================
  // ETAPAS DO ESTÁGIO
  // =====================================

  readonly steps = [
    { label: 'Registado', description: 'Empresa' },
    { label: 'Formalizado', description: 'Extensão' },
    { label: 'Iniciado', description: 'Empresa' },
    { label: 'Concluído', description: 'Empresa' }
  ];

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadInternships();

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
  // LISTAR ESTÁGIOS
  // =====================================

  loadInternships(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.internshipService.getMyInternships().subscribe({

      next: data => {

        this.internships.set(data);
        this.loading.set(false);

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

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível carregar os teus estágios.'
          )
        );
      }
    });
  }

  // =====================================
  // CONSULTAR DETALHES
  // =====================================

  openInternship(item: InternshipModel): void {

    this.selected.set(item);
    this.detailError.set('');
  }

  openById(id: number): void {

    this.loadingDetails.set(true);
    this.detailError.set('');

    this.internshipService.getMyInternship(id).subscribe({

      next: item => {

        this.loadingDetails.set(false);
        this.openInternship(item);
      },

      error: (error: HttpErrorResponse) => {

        this.loadingDetails.set(false);

        this.detailError.set(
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

    this.selected.set(null);
    this.detailError.set('');
  }

  // =====================================
  // ÍNDICE DA ETAPA ACTUAL
  // =====================================

  stepIndex(status: InternshipStatus): number {

    switch (status) {

      case 'PENDING_FORMALIZATION':
        return 0;

      case 'READY_TO_START':
        return 1;

      case 'ACTIVE':
        return 2;

      case 'COMPLETED':
        return 3;

      case 'CANCELLED':
        return -1;
    }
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
  // DESCRIÇÃO DO ESTADO
  // =====================================

  statusDescription(status: InternshipStatus): string {

    const descriptions: Record<InternshipStatus, string> = {

      PENDING_FORMALIZATION:
        'A Empresa registou o teu estágio. Aguarda a confirmação da formalização pela Extensão.',

      READY_TO_START:
        'A Extensão confirmou a formalização. A Empresa já pode registar o início do teu estágio.',

      ACTIVE:
        'O teu estágio está em curso. Consulta as informações e acompanha o processo.',

      COMPLETED:
        'A Empresa registou a conclusão do teu estágio.',

      CANCELLED:
        'Este estágio foi cancelado. Consulta o motivo apresentado nos detalhes.'
    };

    return descriptions[status];
  }

  // =====================================
  // TRATAR ERROS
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