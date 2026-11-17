import { Component, inject, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-company-sidebar',
  imports: [RouterLink,RouterLinkActive],
  templateUrl: './company-sidebar.html',
  styleUrl: './company-sidebar.css',
})
export class CompanySidebar {

  readonly navigate = output<void>();
   private readonly router = inject(Router);

  onNavigate(): void {
    this.navigate.emit();
  }

  logout(): void {
    sessionStorage.removeItem('nzoji_access_token');
    sessionStorage.removeItem('nzoji_user');
    sessionStorage.removeItem('nzoji_role');

    this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
