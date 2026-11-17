import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink,RouterLinkActive],
  templateUrl: './admin-sidebar.html',
  styleUrl: './admin-sidebar.css',
})
export class AdminSidebar {

  private readonly router = inject(Router);

  usersMenuOpen = false;

  toggleUsersMenu(): void {
    this.usersMenuOpen = !this.usersMenuOpen;
  }

  logout(): void {
    sessionStorage.removeItem('nzoji_access_token');
    sessionStorage.removeItem('nzoji_user');
    sessionStorage.removeItem('nzoji_role');

    this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
