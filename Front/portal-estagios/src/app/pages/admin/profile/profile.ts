import { AccountSecurity } from '../../../components/shared/account-security/account-security';

import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { AdminUser } from '../../../models/admin/admin-user';
import { AdminService } from '../../../services/admin/admin';
import { Notification } from '../../../services/notification/notification';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AccountSecurity],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit, OnDestroy {

  private readonly adminService = inject(AdminService);
  private readonly notificationService = inject(Notification);
  private readonly fb = inject(FormBuilder);

  private photoObjectUrl: string | null = null;
  private photoRequestVersion = 0;

  // =====================================
  // ESTADOS REACTIVOS
  // =====================================

  readonly profile = signal<AdminUser | null>(null);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly loadingPhoto = signal(false);

  readonly photoPreview = signal<string | null>(null);

  // =====================================
  // FORMULÁRIO
  // =====================================

  readonly form = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(150)
    ]],

    phone: ['', Validators.maxLength(20)],

    jobTitle: ['', Validators.maxLength(100)],

    department: ['', Validators.maxLength(100)]
  });

  // =====================================
  // PROPRIEDADES CALCULADAS
  // =====================================

  readonly initials = computed(() => {
    const name = this.profile()?.name?.trim();

    if (!name) {
      return 'A';
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  });

  readonly accountStatusLabel = computed(() => {
    const status = this.profile()?.accountStatus;

    switch (status) {
      case 'ACTIVE':
        return 'Activo';

      case 'BLOCKED':
        return 'Bloqueado';

      case 'SUSPENDED':
        return 'Suspenso';

      default:
        return status ?? '';
    }
  });

  readonly hasPhoto = computed(() => {
    return !!this.profile()?.profilePhotoUrl;
  });

  // =====================================
  // CICLO DE VIDA
  // =====================================

  ngOnInit(): void {
    this.loadProfile();
  }

  ngOnDestroy(): void {
    this.photoRequestVersion++;
    this.clearPhoto();
  }

  // =====================================
  // CONSULTAR PERFIL
  // =====================================

  loadProfile(): void {
    this.loading.set(true);

    this.adminService.getMyProfile().subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.fillForm(profile);

        this.loading.set(false);

        if (profile.profilePhotoUrl) {
          this.loadSavedPhoto();
        } else {
          this.photoRequestVersion++;
          this.clearPhoto();
          this.loadingPhoto.set(false);
        }
      },

      error: (error) => {
        console.error(
          'Erro ao carregar perfil:',
          error
        );

        this.loading.set(false);

        if (error.status === 401) {
          this.notificationService.error(
            'Sessão expirada',
            'A tua sessão expirou. Inicia sessão novamente.'
          );

        } else if (error.status === 403) {
          this.notificationService.error(
            'Acesso negado',
            'Não tens permissão para consultar este perfil.'
          );

        } else if (error.status === 404) {
          this.notificationService.error(
            'Perfil não encontrado',
            'O perfil do Administrador não foi encontrado.'
          );

        } else {
          this.notificationService.error(
            'Erro ao carregar perfil',
            'Não foi possível carregar os dados do perfil.'
          );
        }
      }
    });
  }

  // =====================================
  // RECUPERAR FOTOGRAFIA DO BACKEND
  // =====================================

  private loadSavedPhoto(): void {
    const requestVersion = ++this.photoRequestVersion;

    this.loadingPhoto.set(true);

    this.adminService.getMyPhoto().subscribe({
      next: (blob) => {
        if (requestVersion !== this.photoRequestVersion) {
          return;
        }

        this.clearPhoto();

        this.photoObjectUrl = URL.createObjectURL(blob);

        this.photoPreview.set(this.photoObjectUrl);

        this.loadingPhoto.set(false);
      },

      error: (error) => {
        if (requestVersion !== this.photoRequestVersion) {
          return;
        }

        console.error(
          'Erro ao recuperar fotografia:',
          error
        );

        this.clearPhoto();
        this.loadingPhoto.set(false);
      }
    });
  }

  // =====================================
  // LIMPAR FOTOGRAFIA LOCAL
  // =====================================

  private clearPhoto(): void {
    this.photoPreview.set(null);

    if (this.photoObjectUrl) {
      URL.revokeObjectURL(this.photoObjectUrl);
      this.photoObjectUrl = null;
    }
  }

  // =====================================
  // PREENCHER FORMULÁRIO
  // =====================================

  private fillForm(profile: AdminUser): void {
    this.form.patchValue({
      name: profile.name ?? '',
      phone: profile.phone ?? '',
      jobTitle: profile.jobTitle ?? '',
      department: profile.department ?? ''
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  // =====================================
  // GUARDAR ALTERAÇÕES
  // =====================================

  saveProfile(): void {
    if (this.saving()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.notificationService.warning(
        'Dados inválidos',
        'Verifica os campos do formulário antes de guardar.'
      );

      return;
    }

    const values = this.form.getRawValue();

    const name = values.name.trim();

    if (!name) {
      this.form.controls.name.setErrors({
        required: true
      });

      this.form.controls.name.markAsTouched();

      this.notificationService.warning(
        'Nome obrigatório',
        'Introduz o teu nome completo.'
      );

      return;
    }

    this.saving.set(true);

    this.adminService.updateMyProfile({
      name,
      phone: values.phone.trim() || null,
      jobTitle: values.jobTitle.trim() || null,
      department: values.department.trim() || null
    }).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.fillForm(profile);

        this.saving.set(false);

        this.adminService.notifyProfileChanged();

        this.notificationService.success(
          'Perfil actualizado',
          'Os dados do teu perfil foram actualizados com sucesso.'
        );
      },

      error: (error) => {
        console.error(
          'Erro ao actualizar perfil:',
          error
        );

        this.saving.set(false);

        if (error.status === 401) {
          this.notificationService.error(
            'Sessão expirada',
            'A tua sessão expirou. Inicia sessão novamente.'
          );

        } else {
          this.notificationService.error(
            'Erro ao actualizar perfil',
            'Não foi possível guardar as alterações. Tenta novamente.'
          );
        }
      }
    });
  }

  // =====================================
  // CARREGAR OU SUBSTITUIR FOTOGRAFIA
  // =====================================

  uploadPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || this.uploading()) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.notificationService.warning(
        'Formato inválido',
        'Selecciona uma imagem JPG, PNG ou WEBP.'
      );

      input.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      this.notificationService.warning(
        'Imagem demasiado grande',
        'A fotografia não pode ultrapassar 2 MB.'
      );

      input.value = '';
      return;
    }

    this.uploading.set(true);

    // Impede que um pedido antigo substitua a nova foto.
    this.photoRequestVersion++;

    // Pré-visualização imediata
    const reader = new FileReader();

    reader.onload = () => {
      if (this.uploading()) {
        this.clearPhoto();

        this.photoPreview.set(
          reader.result as string
        );
      }
    };

    reader.readAsDataURL(file);

    this.adminService.uploadMyPhoto(file).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.uploading.set(false);

        // Recupera a fotografia definitiva do backend.
        this.loadSavedPhoto();

        // Notifica o cabeçalho da alteração.
        this.adminService.notifyProfileChanged();

        this.notificationService.success(
          'Fotografia actualizada',
          'A fotografia do teu perfil foi actualizada com sucesso.'
        );

        input.value = '';
      },

      error: (error) => {
        console.error(
          'Erro ao carregar fotografia:',
          error
        );

        this.uploading.set(false);

        // Restaura a fotografia anterior, se existir.
        if (this.profile()?.profilePhotoUrl) {
          this.loadSavedPhoto();
        } else {
          this.clearPhoto();
        }

        this.notificationService.error(
          'Erro ao carregar fotografia',
          'Não foi possível guardar a fotografia. Tenta novamente.'
        );

        input.value = '';
      }
    });
  }

  // =====================================
  // REMOVER FOTOGRAFIA
  // =====================================

  deletePhoto(): void {
    if (this.uploading() || !this.hasPhoto()) {
      return;
    }

    this.uploading.set(true);

    this.adminService.deleteMyPhoto().subscribe({
      next: (profile) => {
        this.profile.set(profile);

        this.photoRequestVersion++;
        this.clearPhoto();

        this.loadingPhoto.set(false);
        this.uploading.set(false);

        this.adminService.notifyProfileChanged();

        this.notificationService.success(
          'Fotografia removida',
          'A fotografia do teu perfil foi removida com sucesso.'
        );
      },

      error: (error) => {
        console.error(
          'Erro ao remover fotografia:',
          error
        );

        this.uploading.set(false);

        this.notificationService.error(
          'Erro ao remover fotografia',
          'Não foi possível remover a fotografia. Tenta novamente.'
        );
      }
    });
  }

  // =====================================
  // CANCELAR ALTERAÇÕES
  // =====================================

  cancelChanges(): void {
    const currentProfile = this.profile();

    if (currentProfile) {
      this.fillForm(currentProfile);
    }
  }
}
