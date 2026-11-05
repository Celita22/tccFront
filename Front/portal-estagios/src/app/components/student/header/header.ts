import {Component, inject, OnInit, OnDestroy, signal} from '@angular/core';

import { RouterLink } from '@angular/router';

import { StudentProfile } from '../../../services/student/student-profile';
import { NotificationApi } from '../../../services/notification/notification-api';

interface LoggedUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-student-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {

  // =====================================
  // SERVIÇOS
  // =====================================

  private readonly profileService = inject(StudentProfile);
  private readonly notificationApi = inject(NotificationApi);

  readonly unreadCount = this.notificationApi.unreadCount;

  // =====================================
  // DADOS DO ESTUDANTE
  // =====================================

  studentName = 'Estudante';
  studentInitials = 'ES';

  readonly studentImageUrl = signal<string | null>(null);

  private imageObjectUrl: string | null = null;

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadStoredUser();
    this.loadStudentProfile();
    this.notificationApi.refreshUnreadCount();
  }

  // =====================================
  // DADOS GUARDADOS NA SESSÃO
  // =====================================

  private loadStoredUser(): void {

    const storedUser = sessionStorage.getItem('nzoji_user');

    if (!storedUser) {
      return;
    }

    try {

      const user = JSON.parse(storedUser) as LoggedUser;

      if (
        user.role === 'STUDENT' &&
        user.name?.trim()
      ) {
        this.updateStudentName(user.name);
      }

    } catch {
      // Mantém os valores padrão.
    }
  }

  // =====================================
  // CONSULTAR PERFIL NO BACKEND
  // =====================================

  private loadStudentProfile(): void {

    this.profileService.getProfile().subscribe({

      next: (student) => {

        if (student.name?.trim()) {
          this.updateStudentName(student.name);
        }

        if (student.profileImagePath) {
          this.loadStudentImage();
        } else {
          this.clearImage();
        }

      },

      error: (error) => {
        console.error(
          'Erro ao consultar o perfil do estudante:',
          error
        );

        this.clearImage();
      }
    });
  }

  // =====================================
  // CARREGAR FOTOGRAFIA DO BACKEND
  // =====================================

  private loadStudentImage(): void {

    this.profileService.getProfileImage().subscribe({

      next: (blob) => {

        this.clearImage();

        this.imageObjectUrl = URL.createObjectURL(blob);

        this.studentImageUrl.set(this.imageObjectUrl);
      },

      error: (error) => {

        console.error(
          'Erro ao carregar fotografia do estudante:',
          error
        );

        this.clearImage();
      }
    });
  }

  // =====================================
  // ACTUALIZAR NOME E INICIAIS
  // =====================================

  private updateStudentName(name: string): void {

    this.studentName = name.trim();

    this.studentInitials = this.getInitials(
      this.studentName
    );
  }

  // =====================================
  // OBTER INICIAIS
  // =====================================

  private getInitials(name: string): string {

    const parts = name.trim().split(/\s+/);

    if (parts.length === 0 || !parts[0]) {
      return 'ES';
    }

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0][0] +
      parts[parts.length - 1][0]
    ).toUpperCase();
  }

  // =====================================
  // LIMPAR FOTOGRAFIA
  // =====================================

  private clearImage(): void {

    this.studentImageUrl.set(null);

    if (this.imageObjectUrl) {
      URL.revokeObjectURL(this.imageObjectUrl);
      this.imageObjectUrl = null;
    }
  }

  // =====================================
  // DESTRUIÇÃO DO COMPONENTE
  // =====================================

  ngOnDestroy(): void {
    this.clearImage();
  }
}
