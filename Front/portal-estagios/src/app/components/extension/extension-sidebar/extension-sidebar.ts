import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-extension-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './extension-sidebar.html',
  styleUrl: './extension-sidebar.css',
})
export class ExtensionSidebar {

  private readonly router = inject(Router);

  logout(): void {
    sessionStorage.removeItem('nzoji_access_token');
    sessionStorage.removeItem('nzoji_user');
    sessionStorage.removeItem('nzoji_role');
    this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
