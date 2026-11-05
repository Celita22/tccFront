import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-student-sidebar',
  imports: [RouterLink,RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  
private readonly router = inject(Router);

  logout(): void {
    sessionStorage.removeItem('nzoji_access_token');

    // Limpa outros dados da sessão do Nzoji,
    // caso tenham sido guardados.
    sessionStorage.removeItem('nzoji_user');
    sessionStorage.removeItem('nzoji_role');

    this.router.navigateByUrl('/login', {
      replaceUrl: true
    });
  }
}
