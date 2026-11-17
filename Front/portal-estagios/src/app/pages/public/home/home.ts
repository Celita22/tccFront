import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

interface PublicCompany { id: number; name: string; logoUrl: string | null; }

@Component({selector: 'app-public-home', standalone: true, imports: [RouterLink], templateUrl: './home.html', styleUrl: './home.css'})
export class PublicHome implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  readonly companies = signal<PublicCompany[]>([]);
  readonly failedLogos = signal<Set<number>>(new Set());
  readonly currentYear = new Date().getFullYear();
  readonly apiOrigin = 'http://localhost:8080';

  ngOnInit(): void {
    this.http.get<PublicCompany[]>(`${this.apiOrigin}/api/public/companies`)
      .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: companies => this.companies.set(companies),
        error: () => this.companies.set([])
      });
  }

  hideLogo(id: number): void {
    this.failedLogos.update(ids => new Set([...ids, id]));
  }
}
