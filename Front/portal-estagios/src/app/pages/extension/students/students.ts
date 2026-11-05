import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { StudentValidation } from '../../../services/extension/student-validation';
import { Notification } from '../../../services/notification/notification';

import {
  ProfileStatus,
  StudentValidationResponse,
  ValidationHistoryResponse,
  StudentDecisionType
} from '../../../models/extension/student-validation';

type FilterStatus = ProfileStatus | 'ALL';

@Component({
  selector: 'app-extension-students',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './students.html',
  styleUrl: './students.css'
})
export class Students implements OnInit {

  private readonly studentService = inject(StudentValidation);
  private readonly notificationService = inject(Notification);

  // =====================================
  // ESTADOS
  // =====================================

  readonly students = signal<StudentValidationResponse[]>([]);

  readonly selectedStudent =
    signal<StudentValidationResponse | null>(null);

  readonly history =
    signal<ValidationHistoryResponse[]>([]);

  readonly loading = signal(false);
  readonly loadingDetails = signal(false);
  readonly loadingHistory = signal(false);
  readonly savingDecision = signal(false);

  readonly errorMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly activeFilter = signal<FilterStatus>('PENDING_REVIEW');

  readonly decisionType =
    signal<StudentDecisionType | null>(null);

  readonly decisionReason = signal('');

  // =====================================
  // INDICADORES DA LISTA
  // =====================================

  readonly totalStudents = computed(
    () => this.students().length
  );

  readonly pendingCount = computed(
    () => this.students().filter(
      student => student.status === 'PENDING_REVIEW'
    ).length
  );

  readonly approvedCount = computed(
    () => this.students().filter(
      student => student.status === 'APPROVED'
    ).length
  );

  readonly correctionsCount = computed(
    () => this.students().filter(
      student => student.status === 'CORRECTION_REQUIRED'
    ).length
  );

  // =====================================
  // FILTRO E PESQUISA
  // =====================================

  readonly filteredStudents = computed(() => {

    const term = this.searchTerm()
      .trim()
      .toLowerCase();

    return this.students().filter(student => {

      const matchesStatus =
        this.activeFilter() === 'ALL' ||
        student.status === this.activeFilter();

      if (!matchesStatus) {
        return false;
      }

      if (!term) {
        return true;
      }

      const searchable = [
        student.name,
        student.email,
        student.studentNumber,
        student.course,
        student.department
      ].filter(value => !!value)
       .join(' ')
       .toLowerCase();

      return searchable.includes(term);
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadStudents();
  }

  // =====================================
  // LISTAR ESTUDANTES
  // =====================================

  loadStudents(): void {

    this.loading.set(true);
    this.errorMessage.set(null);

    // Carregamos todos os estados para permitir
    // pesquisa e filtros sem novas requisições.
    this.studentService.getStudents().subscribe({

      next: students => {
        this.students.set(students);
        this.loading.set(false);
      },

      error: error => {
        this.loading.set(false);

        const message = this.getErrorMessage(error);
        this.errorMessage.set(message);

        this.notificationService.error(
          'Erro ao carregar estudantes',
          message
        );
      }
    });
  }

  // =====================================
  // PESQUISAR
  // =====================================

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  setFilter(filter: FilterStatus): void {
    this.activeFilter.set(filter);
  }

  // =====================================
  // CONSULTAR ESTUDANTE
  // =====================================

  openStudent(id: number): void {

    this.closeDecision();
    this.selectedStudent.set(null);
    this.history.set([]);

    this.loadingDetails.set(true);

    this.studentService.getStudent(id).subscribe({

      next: student => {
        this.selectedStudent.set(student);
        this.loadingDetails.set(false);
        this.loadHistory(id);
      },

      error: error => {
        this.loadingDetails.set(false);

        this.notificationService.error(
          'Erro ao consultar estudante',
          this.getErrorMessage(error)
        );
      }
    });
  }

  closeStudent(): void {

    if (this.savingDecision()) {
      return;
    }

    this.selectedStudent.set(null);
    this.history.set([]);
    this.closeDecision();
  }

  // =====================================
  // CONSULTAR HISTÓRICO
  // =====================================

  loadHistory(id: number): void {

    this.loadingHistory.set(true);

    this.studentService.getStudentHistory(id).subscribe({

      next: history => {

        if (this.selectedStudent()?.studentId !== id) {
          return;
        }

        this.history.set(history);
        this.loadingHistory.set(false);
      },

      error: error => {

        if (this.selectedStudent()?.studentId !== id) {
          return;
        }

        this.loadingHistory.set(false);

        console.error(
          'Erro ao consultar histórico:',
          error
        );
      }
    });
  }

  // =====================================
  // ABRIR DECISÃO
  // =====================================

  openDecision(type: StudentDecisionType): void {

    if (
      !this.selectedStudent() ||
      this.selectedStudent()?.status !== 'PENDING_REVIEW'
    ) {
      return;
    }

    this.decisionType.set(type);
    this.decisionReason.set('');
  }

  closeDecision(): void {
    this.decisionType.set(null);
    this.decisionReason.set('');
  }

  onReasonChange(event: Event): void {

    const textarea = event.target as HTMLTextAreaElement;
    this.decisionReason.set(textarea.value);
  }

  // =====================================
  // CONFIRMAR DECISÃO
  // =====================================

  confirmDecision(): void {

    const student = this.selectedStudent();
    const type = this.decisionType();

    if (!student || !type || this.savingDecision()) {
      return;
    }

    if (student.status !== 'PENDING_REVIEW') {
      this.notificationService.warning(
        'Decisão indisponível',
        'Este perfil já não está pendente de avaliação.'
      );
      return;
    }

    const reason = this.decisionReason().trim();

    if (type !== 'approve' && !reason) {
      this.notificationService.warning(
        'Motivo obrigatório',
        'Indica o motivo da decisão.'
      );
      return;
    }

    if (reason.length > 1000) {
      this.notificationService.warning(
        'Motivo demasiado longo',
        'O motivo não pode ultrapassar 1000 caracteres.'
      );
      return;
    }

    this.savingDecision.set(true);

    const id = student.studentId;

    const request$ = type === 'approve'
      ? this.studentService.approveStudent(id)
      : type === 'corrections'
        ? this.studentService.requestCorrections(
            id,
            { reason }
          )
        : this.studentService.rejectStudent(
            id,
            { reason }
          );

    request$.subscribe({

      next: updated => {

        this.savingDecision.set(false);

        this.selectedStudent.set(updated);

        this.students.update(students =>
          students.map(item =>
            item.studentId === updated.studentId
              ? updated
              : item
          )
        );

        this.closeDecision();
        this.loadHistory(id);
        this.loadStudents();

        const messages = {
          approve: {
            title: 'Perfil aprovado',
            message: 'O perfil do estudante foi aprovado.'
          },
          corrections: {
            title: 'Correcções solicitadas',
            message: 'O pedido de correcções foi registado.'
          },
          reject: {
            title: 'Perfil rejeitado',
            message: 'A rejeição foi registada.'
          }
        };

        this.notificationService.success(
          messages[type].title,
          messages[type].message
        );
      },

      error: error => {

        this.savingDecision.set(false);

        this.notificationService.error(
          'Não foi possível concluir a avaliação',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // NOMES DOS ESTADOS
  // =====================================

  getStatusLabel(status: ProfileStatus): string {

    const labels: Record<ProfileStatus, string> = {
      INCOMPLETE: 'Incompleto',
      PENDING_REVIEW: 'Pendente',
      CORRECTION_REQUIRED: 'Correcções solicitadas',
      APPROVED: 'Aprovado',
      REJECTED: 'Rejeitado'
    };

    return labels[status];
  }

  // =====================================
  // MENSAGEM DE ERRO
  // =====================================

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {
        case 0:
          return 'Não foi possível comunicar com o backend.';

        case 400:
          return 'Os dados enviados são inválidos.';

        case 401:
          return 'A sessão expirou. Inicia sessão novamente.';

        case 403:
          return 'Não tens permissão para esta operação.';

        case 404:
          return 'O estudante solicitado não foi encontrado.';

        case 409:
          return 'Este perfil foi alterado. Actualiza a página.';

        case 500:
          return 'Ocorreu um erro interno no backend.';
      }

      const body = error.error;

      if (body && typeof body === 'object') {
        return body.detail
          ?? body.message
          ?? 'Não foi possível concluir a operação.';
      }
    }

    return 'Não foi possível concluir a operação.';
  }


viewDocument(
  type: 'cv' | 'enrollment-proof'
): void {

  const student = this.selectedStudent();

  if (!student) {
    return;
  }

  const preview = window.open('', '_blank');

  if (!preview) {
    this.notificationService.warning(
      'Visualização bloqueada',
      'Permite a abertura de novas janelas.'
    );
    return;
  }

  const request$ = type === 'cv'
    ? this.studentService.getStudentCv(student.studentId)
    : this.studentService.getStudentEnrollmentProof(
        student.studentId
      );

  request$.subscribe({

    next: blob => {

      const pdf = new Blob(
        [blob],
        { type: 'application/pdf' }
      );

      const url = URL.createObjectURL(pdf);

      preview.location.href = url;
    },

    error: error => {

      preview.close();

      this.notificationService.error(
        'Erro ao abrir documento',
        this.getErrorMessage(error)
      );
    }
  });
}


  // =====================================
  // VISUALIZAR FOTOGRAFIA DO ESTUDANTE
  // =====================================

  viewStudentImage(): void {

    const student = this.selectedStudent();

    if (!student) {
      return;
    }

    if (!student.hasProfileImage) {
      this.notificationService.warning(
        'Fotografia indisponível',
        'Este estudante ainda não carregou uma fotografia.'
      );
      return;
    }

    // Abrir a janela imediatamente após o clique,
    // evitando o bloqueio de pop-ups.
    const preview = window.open('', '_blank');

    if (!preview) {
      this.notificationService.warning(
        'Visualização bloqueada',
        'Permite a abertura de novas janelas no navegador.'
      );
      return;
    }

    this.studentService
      .getStudentImage(student.studentId)
      .subscribe({

        next: (blob: Blob) => {

          const imageUrl = URL.createObjectURL(blob);

          preview.location.href = imageUrl;

          // Mantém o URL disponível para a nova aba.
          // A limpeza deve ser gerida quando a
          // visualização já não estiver em utilização.
        },

        error: (error: unknown) => {

          preview.close();

          this.notificationService.error(
            'Erro ao visualizar fotografia',
            this.getErrorMessage(error)
          );
        }
      });
  }

}
