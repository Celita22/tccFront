
import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  effect,
  inject,
  signal
} from '@angular/core';

import { AdminService } from '../../../services/admin/admin';
import { NotificationApi } from '../../../services/notification/notification-api';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-header.html',
  styleUrl: './admin-header.css'
})
export class AdminHeader implements OnInit, OnDestroy {

  private readonly adminService = inject(AdminService);
  private readonly notificationApi = inject(NotificationApi);

readonly unreadCount = this.notificationApi.unreadCount;

  readonly adminName = signal('Administrador');
  readonly adminInitials = signal('AD');
  readonly adminPhoto = signal<string | null>(null);

  private photoObjectUrl: string | null = null;
  private photoRequestId = 0;

  constructor() {
    // Recarregar quando o perfil for alterado
    effect(() => {
      this.adminService.profileVersion();
      this.loadAdminProfile();
    });
  }

  ngOnInit(): void {
    this.loadAdminProfile();
  }

  private loadAdminProfile(): void {
    this.adminService.getMyProfile().subscribe({
      next: (profile) => {
        this.adminName.set(profile.name);
        this.adminInitials.set(
          this.getInitials(profile.name)
        );

        if (profile.profilePhotoUrl) {
          this.loadPhoto();
        } else {
          this.clearPhoto();
        }
      },

      error: (error) => {
        console.error(
          'Erro ao carregar o perfil do administrador:',
          error
        );
      }
    });
  }

  private loadPhoto(): void {
    const requestId = ++this.photoRequestId;

    this.adminService.getMyPhoto().subscribe({
      next: (blob) => {
        if (requestId !== this.photoRequestId) {
          return;
        }

        this.clearPhoto(false);

        this.photoObjectUrl = URL.createObjectURL(blob);
        this.adminPhoto.set(this.photoObjectUrl);
      },

      error: (error) => {
        if (requestId !== this.photoRequestId) {
          return;
        }

        console.error(
          'Erro ao carregar fotografia:',
          error
        );

        this.clearPhoto();
      }
    });
  }

  private clearPhoto(invalidateRequest = true): void {
    if (invalidateRequest) {
      this.photoRequestId++;
    }

    this.adminPhoto.set(null);

    if (this.photoObjectUrl) {
      URL.revokeObjectURL(this.photoObjectUrl);
      this.photoObjectUrl = null;
    }
  }

  private getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);

    if (!parts.length || !parts[0]) {
      return 'AD';
    }

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0][0] + parts[parts.length - 1][0]
    ).toUpperCase();
  }

  ngOnDestroy(): void {
    this.clearPhoto();
  }
}
