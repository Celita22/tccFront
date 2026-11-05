
import { HttpClient } from '@angular/common/http';

import {
  Injectable,
  inject,
  signal
} from '@angular/core';

import { Observable, tap } from 'rxjs';

import type {
  CompanyProfileResponse,
  UpdateCompanyProfileRequest
} from '../../models/company/company-profile';

@Injectable({
  providedIn: 'root'
})
export class Company {

  private readonly http = inject(HttpClient);

  // =====================================
  // ENDPOINT BASE
  // =====================================

  private readonly apiUrl =
    'http://localhost:8080/api/companies';

  // =====================================
  // ACTUALIZAÇÃO DO PERFIL
  // =====================================

  readonly profileVersion = signal(0);

  // =====================================
  // CONSULTAR O MEU PERFIL
  // =====================================

  getMyProfile(): Observable<CompanyProfileResponse> {

    return this.http.get<CompanyProfileResponse>(
      `${this.apiUrl}/me`
    );
  }

  // =====================================
  // ACTUALIZAR O MEU PERFIL
  // =====================================

  updateMyProfile(
    request: UpdateCompanyProfileRequest
  ): Observable<CompanyProfileResponse> {

    return this.http.put<CompanyProfileResponse>(
      `${this.apiUrl}/me`,
      request
    ).pipe(
      tap(() => this.notifyProfileChanged())
    );
  }

  // =====================================
  // ENVIAR LOGÓTIPO
  // =====================================

  uploadLogo(
    file: File
  ): Observable<CompanyProfileResponse> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<CompanyProfileResponse>(
      `${this.apiUrl}/me/logo`,
      formData
    ).pipe(
      tap(() => this.notifyProfileChanged())
    );
  }

  // =====================================
  // ENVIAR CERTIDÃO COMERCIAL
  // =====================================

  uploadRegistrationDocument(
    file: File
  ): Observable<CompanyProfileResponse> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<CompanyProfileResponse>(
      `${this.apiUrl}/me/registration-document`,
      formData
    ).pipe(
      tap(() => this.notifyProfileChanged())
    );
  }

  // =====================================
  // ENVIAR DOCUMENTO DE NIF
  // =====================================

  uploadNifDocument(
    file: File
  ): Observable<CompanyProfileResponse> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<CompanyProfileResponse>(
      `${this.apiUrl}/me/nif-document`,
      formData
    ).pipe(
      tap(() => this.notifyProfileChanged())
    );
  }

  // =====================================
  // SUBMETER PERFIL À EXTENSÃO
  // =====================================

  submitForReview(): Observable<CompanyProfileResponse> {

    return this.http.post<CompanyProfileResponse>(
      `${this.apiUrl}/me/submit`,
      {}
    ).pipe(
      tap(() => this.notifyProfileChanged())
    );
  }

  // =====================================
  // CONSULTAR LOGÓTIPO
  // =====================================

  getMyLogo(): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/me/logo`,
      {
        responseType: 'blob'
      }
    );
  }

  // =====================================
  // CONSULTAR CERTIDÃO COMERCIAL
  // =====================================

  getMyRegistrationDocument(): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/me/registration-document`,
      {
        responseType: 'blob'
      }
    );
  }

  // =====================================
  // CONSULTAR DOCUMENTO DE NIF
  // =====================================

  getMyNifDocument(): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/me/nif-document`,
      {
        responseType: 'blob'
      }
    );
  }

  // =====================================
  // INFORMAR ALTERAÇÃO DO PERFIL
  // =====================================

  private notifyProfileChanged(): void {

    this.profileVersion.update(
      version => version + 1
    );
  }
}
