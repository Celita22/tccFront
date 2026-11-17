import { AcademicService, AcademicEntry } from '../../../services/academic';
import { AccountSecurity } from '../../../components/shared/account-security/account-security';

import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';


import { Notification } from '../../../services/notification/notification';


import {
  StudentProfile as StudentProfileService
} from '../../../services/student/student-profile';

import {
  StudentProfile as StudentProfileModel,
  UpdateStudentProfileRequest
} from '../../../models/student/student-profile';


@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    AccountSecurity,
    ReactiveFormsModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})

export class Profile implements OnInit {

  private readonly academicService = inject(AcademicService);
  readonly courses = signal<AcademicEntry[]>([]);
  readonly academicError = signal('');
  readonly academicLoading = signal(false);
  loadCourses(): void {
    this.academicLoading.set(true); this.academicError.set('');
    this.academicService.courses().subscribe({next: rows => {this.courses.set(rows); this.academicLoading.set(false);}, error: () => {this.academicLoading.set(false); this.academicError.set('Não foi possível carregar os cursos.');}});
  }
  hasCurrentCourse(): boolean { return this.courses().some(c => c.name === this.form.controls.course.value); }
  selectCourse(): void {
    const course = this.courses().find(c => c.name === this.form.controls.course.value);
    if (course) this.form.controls.department.setValue(course.departmentName);
  }
  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(StudentProfileService);
  private readonly notificationService = inject(Notification);

  // =====================================
  // ESTADOS DA PÁGINA
  // =====================================

  readonly profile = signal<StudentProfileModel | null>(null);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly submitting = signal(false);

  readonly hasUnsavedChanges = signal(false);

  readonly academicYears = [1, 2, 3, 4, 5, 6, 7];

  // =====================================
  // FORMULÁRIO
  // =====================================

  readonly form = this.fb.group({

    phone: ['', [
      Validators.maxLength(20)
    ]],

    birthDate: [''],

    municipality: [''],

    studentNumber: [''],

    course: [''],

    department: [''],

    academicYear: [
      null as number | null,
      [
        Validators.min(1),
        Validators.max(7)
      ]
    ],

    academicPeriod: [''],

    studyShift: [''],

    skills: [''],

    areasOfInterest: [''],

    availability: [''],

    linkedinUrl: [''],

    githubUrl: ['']
  });

  // =====================================
  // ESTADO DE APROVAÇÃO
  // =====================================

  readonly statusLabel = computed(() => {

    const status = this.profile()?.status;

    const labels: Record<string, string> = {
      INCOMPLETE: 'Perfil incompleto',
      PENDING_REVIEW: 'Aguarda aprovação',
      CORRECTION_REQUIRED: 'Correcções solicitadas',
      APPROVED: 'Perfil aprovado',
      REJECTED: 'Perfil rejeitado'
    };

    return status ? labels[status] ?? status : '—';
  });

  readonly editable = computed(() => {

    const status = this.profile()?.status;

    return status === 'INCOMPLETE'
      || status === 'CORRECTION_REQUIRED';
  });

  readonly busy = computed(() =>
    this.loading()
    || this.saving()
    || this.uploading()
    || this.submitting()
  );

  // =====================================
  // CAMPOS EM FALTA
  // =====================================

  readonly missingFields = computed(() => {

    const student = this.profile();

    if (!student) {
      return [];
    }

    const required: [boolean, string][] = [

      [
        !!student.profileImagePath,
        'Fotografia'
      ],

      [
        !!student.phone?.trim(),
        'Telefone'
      ],

      [
        !!student.studentNumber?.trim(),
        'Número de estudante'
      ],

      [
        !!student.course?.trim(),
        'Curso'
      ],

      [
        !!student.department?.trim(),
        'Departamento'
      ],

      [
        student.academicYear != null
          && student.academicYear >= 1,
        'Ano académico'
      ],

      [
        !!student.academicPeriod?.trim(),
        'Ano lectivo'
      ],

      [
        !!student.availability?.trim(),
        'Disponibilidade'
      ],

      [
        student.hasCv,
        'Curriculum Vitae'
      ],

      [
        student.hasEnrollmentProof,
        'Comprovativo académico'
      ]
    ];

    return required
      .filter(([complete]) => !complete)
      .map(([, label]) => label);
  });

  // =====================================
  // PERCENTAGEM DO PERFIL
  // =====================================

  readonly progress = computed(() => {

    if (!this.profile()) {
      return 0;
    }

    const total = 10;

    const complete =
      total - this.missingFields().length;

    return Math.round(
      (complete / total) * 100
    );
  });
  // =====================================
  // PERMISSÃO PARA ALTERAR FICHEIROS
  // =====================================

  readonly canEditDocuments = computed(() => {

    const status = this.profile()?.status;

    return status === 'INCOMPLETE'
      || status === 'CORRECTION_REQUIRED'
      || status === 'APPROVED';
  });
  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadCourses();

    this.form.valueChanges.subscribe(() => {
      this.hasUnsavedChanges.set(this.form.dirty);
    });

    this.loadProfile();
  }

  // =====================================
  // CONSULTAR PERFIL
  // =====================================

  loadProfile(): void {

    this.loading.set(true);

    this.profileService.getProfile().subscribe({

      next: (student) => {

        this.applyProfile(student);

        this.loading.set(false);
      },

      error: (error) => {

        this.loading.set(false);

        this.notificationService.error(
          'Erro ao carregar perfil',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // GUARDAR PERFIL
  // =====================================

  saveProfile(): void {

    if (!this.editable() || this.busy()) {
      return;
    }

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.notificationService.warning(
        'Dados inválidos',
        'Verifica os campos preenchidos antes de guardar.'
      );

      return;
    }

    this.saving.set(true);

    const raw = this.form.getRawValue();

    const request: UpdateStudentProfileRequest = {

      phone: this.clean(raw.phone),

      birthDate: this.clean(raw.birthDate),

      municipality: this.clean(raw.municipality),

      studentNumber: this.clean(raw.studentNumber),

      course: this.clean(raw.course),

      department: this.clean(raw.department),

      academicYear: raw.academicYear != null
        ? Number(raw.academicYear)
        : null,

      academicPeriod: this.clean(raw.academicPeriod),

      studyShift: this.clean(raw.studyShift),

      skills: this.clean(raw.skills),

      areasOfInterest: this.clean(raw.areasOfInterest),

      availability: this.clean(raw.availability),

      linkedinUrl: this.clean(raw.linkedinUrl),

      githubUrl: this.clean(raw.githubUrl)
    };

    this.profileService.updateProfile(request).subscribe({

      next: (student) => {

        this.applyProfile(student);

        this.saving.set(false);

        this.notificationService.success(
          'Perfil actualizado',
          'As tuas informações foram guardadas com sucesso.'
        );
      },

      error: (error) => {

        this.saving.set(false);

        this.notificationService.error(
          'Erro ao guardar perfil',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // UPLOAD DE DOCUMENTOS
  // =====================================

  onFileSelected(
    event: Event,
    type: 'image' | 'cv' | 'enrollment'
  ): void {

    const input =
      event.target as HTMLInputElement;

    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!this.canEditDocuments() || this.busy()) {
      input.value = '';
      return;
    }

    // Impedir que uma resposta de upload
    // substitua alterações ainda por guardar.
    if (this.form.dirty) {

      this.notificationService.warning(
        'Alterações por guardar',
        'Guarda primeiro as alterações do formulário antes de carregar ficheiros.'
      );

      input.value = '';
      return;
    }

    // =====================================
    // VALIDAR FOTOGRAFIA
    // =====================================

    if (type === 'image') {

      if (!file.type.startsWith('image/')) {

        this.notificationService.warning(
          'Fotografia inválida',
          'Selecciona uma imagem válida.'
        );

        input.value = '';
        return;
      }

      if (file.size > 2 * 1024 * 1024) {

        this.notificationService.warning(
          'Fotografia demasiado grande',
          'A fotografia não pode ultrapassar 2 MB.'
        );

        input.value = '';
        return;
      }
    }

    // =====================================
    // VALIDAR DOCUMENTOS PDF
    // =====================================

    if (type !== 'image'
        && file.type !== 'application/pdf') {

      this.notificationService.warning(
        'Documento inválido',
        'O documento deve estar no formato PDF.'
      );

      input.value = '';
      return;
    }

    // =====================================
    // EXECUTAR UPLOAD
    // =====================================

    this.uploading.set(true);

    const upload$ = type === 'image'
      ? this.profileService.uploadImage(file)
      : type === 'cv'
        ? this.profileService.uploadCv(file)
        : this.profileService.uploadEnrollmentProof(file);

    upload$.subscribe({

      next: (student) => {

        this.applyProfile(student);

        this.uploading.set(false);

        input.value = '';

        const documentName =
          type === 'image'
            ? 'Fotografia'
            : type === 'cv'
              ? 'Curriculum Vitae'
              : 'Comprovativo académico';

        this.notificationService.success(
          'Ficheiro carregado',
          `${documentName} carregado com sucesso.`
        );
      },

      error: (error) => {

        this.uploading.set(false);

        input.value = '';

        this.notificationService.error(
          'Erro ao carregar ficheiro',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // SUBMETER PERFIL À EXTENSÃO
  // =====================================

  submitProfile(): void {

    if (!this.editable() || this.busy()) {
      return;
    }

    if (this.form.dirty) {

      this.notificationService.warning(
        'Alterações por guardar',
        'Guarda as alterações antes de submeteres o perfil.'
      );

      return;
    }

    if (this.missingFields().length > 0) {

      this.notificationService.warning(
        'Perfil incompleto',
        'Completa os seguintes campos: '
          + this.missingFields().join(', ') + '.'
      );

      return;
    }

    this.submitting.set(true);

    this.profileService.submitForReview().subscribe({

      next: (student) => {

        this.applyProfile(student);

        this.submitting.set(false);

        this.notificationService.success(
          'Perfil submetido',
          'O teu perfil foi enviado para análise da Extensão. '
            + 'Serás notificado quando houver uma decisão.'
        );
      },

      error: (error) => {

        this.submitting.set(false);

        this.notificationService.error(
          'Erro na submissão',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // SINCRONIZAR FORMULÁRIO COM API
  // =====================================

  private applyProfile(student: StudentProfileModel): void {

    if (student.profileImagePath) {this.loadProfileImage();}
    this.profile.set(student);

    this.form.patchValue(
      {
        phone: student.phone ?? '',
        birthDate: student.birthDate ?? '',
        municipality: student.municipality ?? '',

        studentNumber: student.studentNumber ?? '',
        course: student.course ?? '',
        department: student.department ?? '',
        academicYear: student.academicYear,
        academicPeriod: student.academicPeriod ?? '',
        studyShift: student.studyShift ?? '',

        skills: student.skills ?? '',
        areasOfInterest: student.areasOfInterest ?? '',
        availability: student.availability ?? '',
        linkedinUrl: student.linkedinUrl ?? '',
        githubUrl: student.githubUrl ?? ''
      },
      {
        emitEvent: false
      }
    );

    if (this.editable()) {

      this.form.enable({
        emitEvent: false
      });

    } else {

      this.form.disable({
        emitEvent: false
      });
    }

    this.form.markAsPristine();
    this.form.markAsUntouched();

    this.hasUnsavedChanges.set(false);
  }

  // =====================================
  // LIMPAR CAMPOS
  // =====================================

  private clean(
    value: string | null | undefined
  ): string | null {

    return value?.trim() || null;
  }

  // =====================================
  // TRATAR ERROS DA API
  // =====================================

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      const body = error.error;

      if (typeof body === 'string' && body.trim()) {
        return body;
      }

      return body?.detail
        ?? body?.message
        ?? body?.error
        ?? 'Não foi possível concluir a operação.';
    }

    return 'Ocorreu um erro inesperado.';
  }
  
readonly imageUrl = signal<string | null>(null);

private currentImageObjectUrl: string | null = null;

// =====================================
// CARREGAR FOTOGRAFIA
// =====================================

loadProfileImage(): void {

  this.profileService.getProfileImage().subscribe({

    next: (blob) => {

      if (this.currentImageObjectUrl) {
        URL.revokeObjectURL(this.currentImageObjectUrl);
      }

      const objectUrl = URL.createObjectURL(blob);

      this.currentImageObjectUrl = objectUrl;
      this.imageUrl.set(objectUrl);
    },

    error: () => {
      this.imageUrl.set(null);
    }
  });
}

// =====================================
// VISUALIZAR DOCUMENTOS PDF
// =====================================

viewDocument(
  type: 'cv' | 'enrollment'
): void {

  // Abrir a janela no clique evita bloqueios
  // de pop-up após a resposta assíncrona.
  const preview = window.open('', '_blank');

  if (!preview) {
    this.notificationService.warning(
      'Visualização bloqueada',
      'Permite a abertura de novas janelas no navegador.'
    );
    return;
  }

  const request$ = type === 'cv'
    ? this.profileService.getCv()
    : this.profileService.getEnrollmentProof();

  request$.subscribe({

    next: (blob) => {
      const pdfBlob = new Blob(
        [blob],
        { type: 'application/pdf' }
      );

      const url = URL.createObjectURL(pdfBlob);

      preview.location.href = url;

      // Este URL deve continuar válido enquanto
      // a aba de visualização estiver em utilização.
    },

    error: (error) => {
      preview.close();

      this.notificationService.error(
        'Erro ao abrir documento',
        this.getErrorMessage(error)
      );
    }
  });
}
ngOnDestroy(): void {
  if (this.currentImageObjectUrl) {
    URL.revokeObjectURL(this.currentImageObjectUrl);
    this.currentImageObjectUrl = null;
  }
}
  
}