import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
export interface ExtensionAccount {
  id: number; name: string; email: string; role: string; accountStatus: string; emailVerified: boolean;
}
@Injectable({ providedIn: 'root' })
export class ExtensionProfile {
  private readonly http = inject(HttpClient);
  private readonly url = 'http://localhost:8080/api/users/me';
  readonly current = signal<ExtensionAccount | null>(null);
  getProfile() { return this.http.get<ExtensionAccount>(this.url); }
  updateProfile(name: string) { return this.http.put<ExtensionAccount>(this.url, { name }); }
  apply(profile: ExtensionAccount): void {
    this.current.set(profile);
    const saved = sessionStorage.getItem('nzoji_user');
    if (saved) {
      try {
        const user = JSON.parse(saved);
        sessionStorage.setItem('nzoji_user', JSON.stringify({ ...user, name: profile.name }));
      } catch { /* Os dados da API continuam disponíveis mesmo sem cache local válido. */ }
    }
  }
}
