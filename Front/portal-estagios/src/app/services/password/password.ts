import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ForgotPasswordRequest } from '../../models/password/forgot-password-request';
import { ResetPasswordRequest } from '../../models/password/reset-password-request';
import { ChangePasswordRequest } from '../../models/password/change-password-request';

@Injectable({
  providedIn: 'root'
})
export class PasswordService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/auth';

  forgotPassword(
    request: ForgotPasswordRequest
  ): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/forgot-password`,
      request
    );
  }

  resetPassword(
    request: ResetPasswordRequest
  ): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/reset-password`,
      request
    );
  }

  changePassword(
    request: ChangePasswordRequest
  ): Observable<void> {

    const token = sessionStorage.getItem('nzoji_access_token');

    if (!token) {
      throw new Error('Não existe uma sessão autenticada.');
    }

    return this.http.post<void>(
      `${this.apiUrl}/change-password`,
      request,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
  }

  
}