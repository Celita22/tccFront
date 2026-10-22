
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface LoggedUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-header.html',
  styleUrl: './admin-header.css',
})
export class AdminHeader {

  adminName = 'Administrador';
  adminInitials = 'AD';

  constructor() {
    const storedUser = sessionStorage.getItem('nzoji_user');

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as LoggedUser;

        if (user.role === 'ADMIN' && user.name?.trim()) {
          this.adminName = user.name;
          this.adminInitials = this.getInitials(user.name);
        }
      } catch {
        // Mantém os valores padrão se os dados não forem válidos.
      }
    }
  }

  private getInitials(name: string): string {
    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0][0] + parts[parts.length - 1][0]
    ).toUpperCase();
  }
}
