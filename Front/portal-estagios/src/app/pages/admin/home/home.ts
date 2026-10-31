import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AdminService } from '../../../services/admin/admin';
import { User } from '../../../models/user/user.model';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  private readonly adminService = inject(AdminService);

  loading = signal(true);
  errorMessage = signal('');

  users = signal<User[]>([]);

  totalUsers = computed(() => this.users().length);

  totalStudents = computed(() =>
    this.users().filter(
      user => user.role === 'STUDENT'
    ).length
  );

  totalCompanies = computed(() =>
    this.users().filter(
      user => user.role === 'COMPANY'
    ).length
  );

  totalBlocked = computed(() =>
    this.users().filter(
      user => user.accountStatus === 'SUSPENDED'
    ).length
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.adminService.getUsers().subscribe({

      next: (users: User[]) => {

        this.users.set(users);
        this.loading.set(false);

      },

      error: (error: HttpErrorResponse) => {

        this.loading.set(false);

        if (error.status === 401) {
          this.errorMessage.set(
            'Não foi possível autenticar a sessão. Inicia sessão novamente.'
          );

        } else if (error.status === 403) {
          this.errorMessage.set(
            'Não tens permissão para consultar estes dados.'
          );

        } else {
          this.errorMessage.set(
            'Não foi possível carregar os dados do Dashboard.'
          );
        }
      }
    });
  }
}