import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AdminService } from '../../../services/admin/admin';
import { Notification } from '../../../services/notification/notification';

import { User } from '../../../models/user/user.model';
import { UpdateUserRequest } from '../../../models/user/update-user-request.model';
import { CreateInternalUserRequest } from '../../../models/admin/create-internal-user-request.model';

type ModalMode = 'create' | 'view' | 'edit' | 'delete' | null;

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {

  // SERVIÇOS
  private readonly adminService = inject(AdminService);
  private readonly route = inject(ActivatedRoute);
  private readonly notificationService = inject(Notification);

  // ESTADOS
  users = signal<User[]>([]);
  loading = signal(true);
  saving = signal(false);

  // Erros apresentados na página ou no modal
  errorMessage = signal('');

  // PESQUISA E FILTROS
  searchTerm = signal('');
  selectedRole = signal('');

  // MODAIS
  selectedUser = signal<User | null>(null);
  modalMode = signal<ModalMode>(null);

  // FORMULÁRIO DE EDIÇÃO
  editName = '';
  editEmail = '';

  createName = '';
  createEmail = '';
  createRole: 'ADMIN' | 'EXTENSION' = 'EXTENSION';

  // UTILIZADORES FILTRADOS
  filteredUsers = computed(() => {
    const search = this.searchTerm().toLowerCase().trim();
    const role = this.selectedRole();

    return this.users().filter(user => {
      const matchesSearch =
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search);

      const matchesRole = !role || user.role === role;

      return matchesSearch && matchesRole;
    });
  });

  totalUsers = computed(() => this.filteredUsers().length);

  // INICIALIZAÇÃO
  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const type = params.get('type');

      const roles: Record<string, string> = {
        students: 'STUDENT',
        companies: 'COMPANY',
        extension: 'EXTENSION',
        admins: 'ADMIN'
      };

      this.selectedRole.set(type ? (roles[type] ?? '') : '');
    });

    this.loadUsers();
  }

  // CARREGAR UTILIZADORES
  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.adminService.getUsers().subscribe({
      next: users => {
        this.users.set(users);
        this.loading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.loading.set(false);

        const message = this.getErrorMessage(error);

        this.errorMessage.set(message);

        this.notificationService.error(
          'Erro ao carregar utilizadores',
          message
        );
      }
    });
  }

  // PESQUISA
  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  // FILTRO POR PERFIL
  onRoleChange(value: string): void {
    this.selectedRole.set(value);
  }

  // DESCRIÇÕES DOS PERFIS
  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      STUDENT: 'Estudante',
      COMPANY: 'Empresa',
      EXTENSION: 'Extensão',
      ADMIN: 'Administrador'
    };

    return labels[role] ?? role;
  }

  // DESCRIÇÕES DOS ESTADOS
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      ACTIVE: 'Activo',
      SUSPENDED: 'Suspenso',
      DISABLED: 'Desactivado'
    };

    return labels[status] ?? status;
  }

  // ABRIR MODAL DE CONSULTA
  openView(user: User): void {
    this.errorMessage.set('');
    this.selectedUser.set(user);
    this.modalMode.set('view');
  }

  // ABRIR MODAL DE EDIÇÃO
  openEdit(user: User): void {
    this.errorMessage.set('');

    this.selectedUser.set(user);

    this.editName = user.name;
    this.editEmail = user.email;

    this.modalMode.set('edit');
  }

  // ABRIR MODAL DE ELIMINAÇÃO
  openDelete(user: User): void {
    this.errorMessage.set('');
    this.selectedUser.set(user);
    this.modalMode.set('delete');
  }

  

  // ABRIR MODAL DE BLOQUEIO / DESBLOQUEIO
  openStatus(user: User): void {
    if (user.accountStatus === 'DISABLED' || this.saving()) return;

    const bloquear = user.accountStatus === 'ACTIVE';

    this.notificationService.warning(
      bloquear ? 'Bloquear utilizador' : 'Desbloquear utilizador',
      bloquear
        ? `Tens a certeza de que pretendes bloquear ${user.name}? A conta ficará suspensa.`
        : `Tens a certeza de que pretendes desbloquear ${user.name}? A conta voltará a estar activa.`,
      bloquear ? 'Bloquear' : 'Desbloquear',
      () => {
        this.notificationService.close();
        this.selectedUser.set(user);
        this.confirmStatus();
      }
    );
  }

  // FECHAR MODAL
  closeModal(): void {
    if (this.saving()) return;

    this.selectedUser.set(null);
    this.modalMode.set(null);
    this.errorMessage.set('');
  }

  // EDITAR UTILIZADOR
  saveUser(): void {
    const user = this.selectedUser();

    if (!user || this.saving()) return;

    const name = this.editName.trim();
    const email = this.editEmail.trim().toLowerCase();

    if (!name || !email) {
      this.errorMessage.set('Preenche o nome e o e-mail.');
      return;
    }

    const data: UpdateUserRequest = {
      name,
      email
    };

    this.saving.set(true);
    this.errorMessage.set('');

    this.adminService.updateUser(user.id, data).subscribe({
      next: updatedUser => {
        this.users.update(users =>
          users.map(item =>
            item.id === updatedUser.id ? updatedUser : item
          )
        );

        this.saving.set(false);
        this.closeModal();

        this.notificationService.success(
          'Utilizador actualizado',
          'Os dados do utilizador foram actualizados com sucesso.'
        );
      },

      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(this.getErrorMessage(error));
      }
    });
  }

  // ELIMINAR UTILIZADOR
  confirmDelete(): void {
    const user = this.selectedUser();

    if (!user || this.saving()) return;

    this.saving.set(true);
    this.errorMessage.set('');

    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update(users =>
          users.filter(item => item.id !== user.id)
        );

        this.saving.set(false);
        this.closeModal();

        this.notificationService.success(
          'Utilizador eliminado',
          'A conta do utilizador foi eliminada com sucesso.'
        );
      },

      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(this.getErrorMessage(error));
      }
    });
  }

  // BLOQUEAR / DESBLOQUEAR UTILIZADOR
  confirmStatus(): void {
    const user = this.selectedUser();

    if (!user || this.saving()) return;

    if (user.accountStatus === 'DISABLED') return;

    const newStatus: 'ACTIVE' | 'SUSPENDED' =
      user.accountStatus === 'ACTIVE'
        ? 'SUSPENDED'
        : 'ACTIVE';

    this.saving.set(true);
    this.errorMessage.set('');

    this.adminService.changeUserStatus(
      user.id,
      newStatus
    ).subscribe({
      next: updatedUser => {
        this.users.update(users =>
          users.map(item =>
            item.id === updatedUser.id ? updatedUser : item
          )
        );

        this.saving.set(false);
        this.closeModal();

        if (newStatus === 'SUSPENDED') {
          this.notificationService.success(
            'Utilizador bloqueado',
            'A conta do utilizador foi suspensa com sucesso.'
          );
        } else {
          this.notificationService.success(
            'Utilizador desbloqueado',
            'A conta do utilizador foi reactivada com sucesso.'
          );
        }
      },

      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMessage.set(this.getErrorMessage(error));
      }
    });
  }


  openCreate(): void {
    const role = this.selectedRole();

    if (
      this.saving() ||
      (role !== 'ADMIN' && role !== 'EXTENSION')
    ) {
      return;
    }

    this.errorMessage.set('');

    this.createName = '';
    this.createEmail = '';
    this.createRole = role;

    this.selectedUser.set(null);
    this.modalMode.set('create');
  }

createInternalUser(): void {
    if (this.saving()) return;

    const name = this.createName.trim();
    const email = this.createEmail.trim().toLowerCase();

    if (!name || !email) {
      this.errorMessage.set(
        'Preenche o nome e o e-mail.'
      );
      return;
    }

    const data: CreateInternalUserRequest = {
      name,
      email,
      role: this.createRole
    };

    this.saving.set(true);
    this.errorMessage.set('');

    this.adminService.createInternalUser(data).subscribe({
      next: createdUser => {
        this.users.update(users => [
          createdUser,
          ...users
        ]);

        this.saving.set(false);
        this.closeModal();

        this.notificationService.success(
          'Utilizador criado',
          'A conta foi criada com sucesso e as credenciais temporárias foram enviadas para o e-mail do utilizador.'
        );
      },

      error: (error: HttpErrorResponse) => {
        this.saving.set(false);

        this.errorMessage.set(
          this.getErrorMessage(error)
        );
      }
    });
  }


  // TRATAMENTO DE ERROS HTTP
  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Não foi possível estabelecer ligação com o servidor.';
    }

    if (error.status === 400) {
      return 'Os dados enviados são inválidos.';
    }

    if (error.status === 401) {
      return 'A tua sessão expirou. Inicia sessão novamente.';
    }

    if (error.status === 403) {
      return 'Não tens permissão para realizar esta operação.';
    }

    if (error.status === 404) {
      return 'Utilizador não encontrado.';
    }

    if (error.status === 409) {
      return 'O e-mail já está associado a outra conta ou existe um conflito com os dados.';
    }

    return 'Não foi possível concluir a operação. Tenta novamente.';
  }
}
