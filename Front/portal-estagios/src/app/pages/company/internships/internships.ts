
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
  CompanyInternship as CompanyInternshipService,
  AcceptedApplication
} from '../../../services/company/company-internship';

import type {
  CompanyInternship as InternshipModel,
  CreateInternshipRequest,
  UpdateInternshipDetailsRequest,
  InternshipDecisionRequest,
  InternshipStatus
} from '../../../models/company/company-internship';

type Filter = InternshipStatus | 'ALL';
type Action = 'start' | 'complete' | null;

@Component({
  selector: 'app-company-internships',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './internships.html',
  styleUrl: './internships.css'
})
export class Internships implements OnInit {

  private readonly service = inject(CompanyInternshipService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  // =====================================
  // ESTADOS
  // =====================================

  readonly internships = signal<InternshipModel[]>([]);
  readonly applications = signal<AcceptedApplication[]>([]);

  readonly selected = signal<InternshipModel | null>(null);

  readonly loading = signal(false);
  readonly loadingApplications = signal(false);
  readonly saving = signal(false);
  readonly loadError = signal(false);

  readonly showCreate = signal(false);
  readonly editMode = signal(false);
  readonly actionMode = signal<Action>(null);

  readonly searchTerm = signal('');
  readonly filter = signal<Filter>('ALL');

  readonly errorMessage = signal('');
  readonly formError = signal('');
  readonly successMessage = signal('');

  // =====================================
  // FORMULÁRIO DE REGISTO
  // =====================================

  readonly createForm = this.fb.group({

    applicationId: this.fb.control<number | null>(
      null,
      Validators.required
    ),

    expectedStartDate: this.fb.nonNullable.control(
      '',
      Validators.required
    ),

    expectedEndDate: this.fb.nonNullable.control(
      '',
      Validators.required
    ),

    internshipSupervisor: this.fb.nonNullable.control(
      '',
      Validators.required
    ),

    supervisorContact: this.fb.nonNullable.control(''),

    internshipLocation: this.fb.nonNullable.control(
      '',
      Validators.required
    ),

    activitiesDescription: this.fb.nonNullable.control(
      '',
      Validators.required
    )
  });

  // =====================================
  // FORMULÁRIO DE ACTUALIZAÇÃO
  // =====================================

  readonly detailsForm = this.fb.nonNullable.group({

    expectedStartDate: ['', Validators.required],
    expectedEndDate: ['', Validators.required],
    internshipSupervisor: ['', Validators.required],
    supervisorContact: [''],
    internshipLocation: ['', Validators.required],
    activitiesDescription: ['', Validators.required]
  });

  // =====================================
  // FORMULÁRIO DE DECISÃO
  // =====================================

  readonly decisionForm = this.fb.nonNullable.group({
    date: ['', Validators.required]
  });

  // =====================================
  // INDICADORES
  // =====================================

  readonly total = computed(() => this.internships().length);

  readonly pending = computed(() =>
    this.count('PENDING_FORMALIZATION')
  );

  readonly ready = computed(() =>
    this.count('READY_TO_START')
  );

  readonly active = computed(() =>
    this.count('ACTIVE')
  );

  readonly completed = computed(() =>
    this.count('COMPLETED')
  );

  readonly cancelled = computed(() =>
    this.count('CANCELLED')
  );

  private count(status: InternshipStatus): number {

    return this.internships().filter(
      item => item.status === status
    ).length;
  }

  // =====================================
  // CANDIDATURAS DISPONÍVEIS
  // =====================================

  readonly availableApplications = computed(() => {

    const registered = new Set(
      this.internships().map(item => item.applicationId)
    );

    return this.applications().filter(item =>
      item.status === 'ACCEPTED' &&
      !registered.has(item.id)
    );
  });

  // =====================================
  // FILTRAR ESTÁGIOS
  // =====================================

  readonly filteredInternships = computed(() => {

    const status = this.filter();
    const term = this.searchTerm().trim().toLowerCase();

    return this.internships().filter(item => {

      const matchesStatus =
        status === 'ALL' || item.status === status;

      const content = [
        item.studentName,
        item.jobTitle,
        item.companyName,
        item.internshipLocation || ''
      ].join(' ').toLowerCase();

      return matchesStatus && content.includes(term);
    });
  });

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadInternships();
    this.loadApplications();

    this.route.paramMap.subscribe(params => {

      const id = Number(params.get('id'));

      if (
        params.get('id') &&
        Number.isInteger(id) &&
        id > 0
      ) {
        this.openById(id);
      }
    });
  }

  // =====================================
  // CARREGAR ESTÁGIOS
  // =====================================

  loadInternships(): void {

    this.loading.set(true);
    this.loadError.set(false);
    this.errorMessage.set('');

    this.service.getMyInternships().subscribe({

      next: data => {

        this.internships.set(data);
        this.loading.set(false);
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
  // CARREGAR CANDIDATURAS
  // =====================================

  loadApplications(): void {

    this.loadingApplications.set(true);

    this.service.getApplications().subscribe({

      next: data => {

        this.applications.set(data);
        this.loadingApplications.set(false);
      },

      error: (error: HttpErrorResponse) => {

        this.loadingApplications.set(false);
        this.formError.set(
          this.getErrorMessage(
            error,
            'Não foi possível consultar as candidaturas.'
          )
        );
      }
    });
  }

  // =====================================
  // PESQUISA E FILTROS
  // =====================================

  onSearch(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.searchTerm.set(input.value);
  }

  setFilter(value: Filter): void {
    this.filter.set(value);
  }

  // =====================================
  // ABRIR REGISTO
  // =====================================

  openCreate(): void {

    this.createForm.reset();

    this.formError.set('');
    this.successMessage.set('');
    this.showCreate.set(true);

    this.loadApplications();
  }

  closeCreate(): void {

    if (this.saving()) return;

    this.showCreate.set(false);
    this.formError.set('');
  }

  // =====================================
  // REGISTAR ESTÁGIO
  // =====================================

  registerInternship(): void {

    if (this.saving()) return;

    this.formError.set('');

    if (this.createForm.invalid) {

      this.createForm.markAllAsTouched();

      this.formError.set(
        'Preenche os campos obrigatórios.'
      );

      return;
    }

    const data = this.createForm.getRawValue();
    const applicationId = data.applicationId;

    if (
      applicationId === null ||
      !this.availableApplications().some(
        item => item.id === applicationId
      )
    ) {

      this.formError.set(
        'Selecciona uma candidatura aceite disponível.'
      );

      return;
    }

    if (
      data.expectedEndDate <= data.expectedStartDate
    ) {

      this.formError.set(
        'A data de conclusão deve ser posterior à data de início.'
      );

      return;
    }

    if (
      !data.internshipSupervisor.trim() ||
      !data.internshipLocation.trim() ||
      !data.activitiesDescription.trim()
    ) {

      this.formError.set(
        'Indica o supervisor, o local e as actividades.'
      );

      return;
    }

    const request: CreateInternshipRequest = {
      expectedStartDate: data.expectedStartDate,
      expectedEndDate: data.expectedEndDate,
      internshipSupervisor: data.internshipSupervisor.trim(),
      supervisorContact: data.supervisorContact.trim() || null,
      internshipLocation: data.internshipLocation.trim(),
      activitiesDescription: data.activitiesDescription.trim()
    };

    this.saving.set(true);

    this.service
      .createInternship(applicationId, request)
      .subscribe({

        next: created => {

          this.saving.set(false);
          this.showCreate.set(false);

          this.createForm.reset();

          this.successMessage.set(
            'Estágio registado com sucesso. A formalização está pendente de confirmação pela Extensão.'
          );

          this.loadInternships();
          this.loadApplications();
          this.openInternship(created);
        },

        error: (error: HttpErrorResponse) => {

          this.saving.set(false);

          this.formError.set(
            this.getErrorMessage(
              error,
              'Não foi possível registar o estágio.'
            )
          );
        }
      });
  }

  // =====================================
  // ABRIR DETALHES
  // =====================================

  openInternship(item: InternshipModel): void {

    this.selected.set(item);

    this.editMode.set(false);
    this.actionMode.set(null);
    this.formError.set('');

    this.detailsForm.patchValue({

      expectedStartDate: item.expectedStartDate || '',
      expectedEndDate: item.expectedEndDate || '',
      internshipSupervisor: item.internshipSupervisor || '',
      supervisorContact: item.supervisorContact || '',
      internshipLocation: item.internshipLocation || '',
      activitiesDescription: item.activitiesDescription || ''
    });
  }

  openById(id: number): void {

    this.service.getMyInternship(id).subscribe({

      next: item => this.openInternship(item),

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Não foi possível consultar o estágio.'
          )
        );
      }
    });
  }

  closeDetails(): void {

    if (this.saving()) return;

    this.selected.set(null);
    this.editMode.set(false);
    this.actionMode.set(null);
    this.formError.set('');
  }

  // =====================================
  // EDITAR CONDIÇÕES
  // =====================================

  editDetails(): void {

    const item = this.selected();

    if (
      !item ||
      item.status !== 'PENDING_FORMALIZATION'
    ) return;

    this.formError.set('');
    this.editMode.set(true);
    this.actionMode.set(null);
  }

  cancelEdit(): void {

    const item = this.selected();

    if (item) this.openInternship(item);
  }

  saveDetails(): void {

    const item = this.selected();

    if (
      !item ||
      item.status !== 'PENDING_FORMALIZATION' ||
      this.detailsForm.invalid ||
      this.saving()
    ) {

      this.detailsForm.markAllAsTouched();
      return;
    }

    const value = this.detailsForm.getRawValue();

    if (
      value.expectedEndDate <= value.expectedStartDate
    ) {

      this.formError.set(
        'A data de conclusão deve ser posterior à data de início.'
      );

      return;
    }

    if (
      !value.internshipSupervisor.trim() ||
      !value.internshipLocation.trim() ||
      !value.activitiesDescription.trim()
    ) {
      this.formError.set(
        'Indica o supervisor, o local e as actividades.'
      );
      return;
    }

    const request: UpdateInternshipDetailsRequest = {

      expectedStartDate: value.expectedStartDate,
      expectedEndDate: value.expectedEndDate,
      internshipSupervisor: value.internshipSupervisor.trim(),
      supervisorContact: value.supervisorContact.trim() || null,
      internshipLocation: value.internshipLocation.trim(),
      activitiesDescription: value.activitiesDescription.trim()
    };

    this.saving.set(true);
    this.formError.set('');

    this.service.updateDetails(item.id, request).subscribe({

      next: updated => {

        this.saving.set(false);
        this.applyUpdate(updated);

        this.editMode.set(false);

        this.successMessage.set(
          'Condições do estágio actualizadas com sucesso.'
        );
      },

      error: (error: HttpErrorResponse) => {

        this.saving.set(false);

        this.formError.set(
          this.getErrorMessage(
            error,
            'Não foi possível actualizar as condições.'
          )
        );
      }
    });
  }

  // =====================================
  // PREPARAR INÍCIO OU CONCLUSÃO
  // =====================================

  prepareAction(mode: Action): void {

    const item = this.selected();

    if (!item || this.saving()) return;

    if (
      mode === 'start' &&
      item.status !== 'READY_TO_START'
    ) return;

    if (
      mode === 'complete' &&
      item.status !== 'ACTIVE'
    ) return;

    this.actionMode.set(mode);
    this.editMode.set(false);
    this.formError.set('');

    // A data efectiva deve ser confirmada
    // pela Empresa. Não assumir automaticamente.
    this.decisionForm.reset();
  }

  cancelAction(): void {

    if (this.saving()) return;

    this.actionMode.set(null);
    this.formError.set('');
  }

  // =====================================
  // CONFIRMAR INÍCIO OU CONCLUSÃO
  // =====================================

  confirmAction(): void {

    const item = this.selected();
    const mode = this.actionMode();

    if (
      !item ||
      !mode ||
      this.decisionForm.invalid ||
      this.saving()
    ) {

      this.decisionForm.markAllAsTouched();
      return;
    }

    if (
      (mode === 'start' && item.status !== 'READY_TO_START') ||
      (mode === 'complete' && item.status !== 'ACTIVE')
    ) return;

    const date = this.decisionForm.getRawValue().date;

    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Luanda',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());

    if (date > today) {

      this.formError.set(
        'Não podes confirmar uma data futura.'
      );
      return;
    }

    if (
      mode === 'start' &&
      item.expectedEndDate &&
      date > item.expectedEndDate
    ) {
      this.formError.set(
        'O início não pode ultrapassar o fim previsto.'
      );
      return;
    }

    if (
      mode === 'complete' &&
      item.startDate &&
      date < item.startDate
    ) {
      this.formError.set(
        'A conclusão não pode anteceder o início.'
      );
      return;
    }

    const request: InternshipDecisionRequest = {
      date,
      reason: null
    };

    this.saving.set(true);
    this.formError.set('');

    const operation = mode === 'start'
      ? this.service.start(item.id, request)
      : this.service.complete(item.id, request);

    operation.subscribe({

      next: updated => {

        this.saving.set(false);
        this.applyUpdate(updated);
        this.actionMode.set(null);

        this.successMessage.set(
          mode === 'start'
            ? 'Início do estágio confirmado com sucesso.'
            : 'Conclusão do estágio registada com sucesso.'
        );
      },

      error: (error: HttpErrorResponse) => {

        this.saving.set(false);

        this.formError.set(
          this.getErrorMessage(
            error,
            'Não foi possível concluir a operação.'
          )
        );
      }
    });
  }

  // =====================================
  // ACTUALIZAR LISTA
  // =====================================

  private applyUpdate(updated: InternshipModel): void {

    this.selected.set(updated);

    this.internships.update(items =>
      items.map(item =>
        item.id === updated.id ? updated : item
      )
    );
  }

  // =====================================
  // ESTADOS E ERROS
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

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string
  ): string {

    const detail = error.error?.detail;
    const message = error.error?.message;

    return typeof detail === 'string' && detail.trim()
      ? detail
      : typeof message === 'string' && message.trim()
        ? message
        : fallback;
  }
}
