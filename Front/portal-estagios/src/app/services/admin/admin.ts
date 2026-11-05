
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { User } from '../../models/user/user.model';
import { UpdateUserRequest } from '../../models/user/update-user-request.model';
import { CreateInternalUserRequest } from '../../models/admin/create-internal-user-request.model';

import {
  AdminUser,
  UpdateAdminProfileRequest
} from '../../models/admin/admin-user';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private readonly http = inject(HttpClient);

  // =====================================
  // ENDPOINTS
  // =====================================

  private readonly apiUrl =
    'http://localhost:8080/api/users';

  private readonly adminUrl =
    'http://localhost:8080/api/admin/users';

  // =====================================
  // AUTENTICAÇÃO
  // =====================================

  private getHeaders(): HttpHeaders {

    const token = sessionStorage.getItem('nzoji_access_token');

    return new HttpHeaders({
      Authorization: `Bearer ${token ?? ''}`
    });
  }

  // =====================================
  // GESTÃO DE UTILIZADORES
  // =====================================

  getUsers(): Observable<User[]> {

    return this.http.get<User[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  getUserById(id: number): Observable<User> {

    return this.http.get<User>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  updateUser(
    id: number,
    data: UpdateUserRequest
  ): Observable<User> {

    return this.http.put<User>(
      `${this.apiUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteUser(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  changeUserStatus(
    id: number,
    status: 'ACTIVE' | 'SUSPENDED'
  ): Observable<User> {

    return this.http.patch<User>(
      `${this.apiUrl}/${id}/status`,
      { status },
      { headers: this.getHeaders() }
    );
  }

  // =====================================
  // CRIAÇÃO DE CONTAS INTERNAS
  // =====================================

  createInternalUser(
    data: CreateInternalUserRequest
  ): Observable<User> {

    const endpoint = data.role === 'ADMIN'
      ? `${this.adminUrl}/admins`
      : `${this.adminUrl}/extensions`;

    return this.http.post<User>(
      endpoint,
      {
        name: data.name,
        email: data.email
      },
      { headers: this.getHeaders() }
    );
  }

  // =====================================
  // CONSULTAR O MEU PERFIL
  // =====================================

  getMyProfile(): Observable<AdminUser> {

    return this.http.get<AdminUser>(
      `${this.adminUrl}/me`,
      { headers: this.getHeaders() }
    );
  }

  // =====================================
  // ACTUALIZAR O MEU PERFIL
  // =====================================

  updateMyProfile(
    request: UpdateAdminProfileRequest
  ): Observable<AdminUser> {

    return this.http.put<AdminUser>(
      `${this.adminUrl}/me`,
      request,
      { headers: this.getHeaders() }
    );
  }

  // =====================================
  // CARREGAR OU SUBSTITUIR FOTOGRAFIA
  // =====================================

  uploadMyPhoto(file: File): Observable<AdminUser> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<AdminUser>(
      `${this.adminUrl}/me/photo`,
      formData,
      { headers: this.getHeaders() }
    );
  }

  // =====================================
  // REMOVER FOTOGRAFIA
  // =====================================

  deleteMyPhoto(): Observable<AdminUser> {

    return this.http.delete<AdminUser>(
      `${this.adminUrl}/me/photo`,
      { headers: this.getHeaders() }
    );
  }

  readonly profileVersion = signal(0);

notifyProfileChanged(): void {
  this.profileVersion.update(version => version + 1);
}

getMyPhoto(): Observable<Blob> {
  return this.http.get(
    `${this.adminUrl}/me/photo`,
    {
      headers: this.getHeaders(),
      responseType: 'blob'
    }
  );
}

  
}
