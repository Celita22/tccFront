import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';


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
  styleUrl: './header.css',
})
export class Header {

  studentName = 'Estudante';
  studentInitials = 'ES';

  constructor() {
    this.loadStudent();
  }

  private loadStudent(): void {

    const storedUser = sessionStorage.getItem('nzoji_user');

    if (!storedUser) {
      return;
    }

    try {
      const user = JSON.parse(storedUser) as LoggedUser;

      if (user.role === 'STUDENT' && user.name?.trim()) {
        this.studentName = user.name;
        this.studentInitials = this.getInitials(user.name);
      }

    } catch {
      // Mantém os valores padrão.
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
