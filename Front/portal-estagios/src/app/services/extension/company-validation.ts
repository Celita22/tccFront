import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CompanyProfileStatus,
  CompanyValidationResponse,
  CompanyValidationHistoryResponse,
  CompanyValidationDecisionRequest,
  CompanyDocumentType
} from '../../models/extension/company-validation';

@Injectable({
  providedIn: 'root'
})
export class CompanyValidation {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/extension/validation/companies';

  // =====================================
  // LISTAR EMPRESAS
  // =====================================

  getCompanies(
    status?: CompanyProfileStatus
  ): Observable<CompanyValidationResponse[]> {

    const params = status
      ? new HttpParams().set('status', status)
      : undefined;

    return this.http.get<CompanyValidationResponse[]>(
      this.apiUrl,
      { params }
    );
  }

  // =====================================
  // CONSULTAR EMPRESA
  // =====================================

  getCompany(
    id: number
  ): Observable<CompanyValidationResponse> {

    return this.http.get<CompanyValidationResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // APROVAR EMPRESA
  // =====================================

  approveCompany(
    id: number
  ): Observable<CompanyValidationResponse> {

    return this.http.patch<CompanyValidationResponse>(
      `${this.apiUrl}/${id}/approve`,
      {}
    );
  }

  // =====================================
  // REJEITAR EMPRESA
  // =====================================

  rejectCompany(
    id: number,
    request: CompanyValidationDecisionRequest
  ): Observable<CompanyValidationResponse> {

    return this.http.patch<CompanyValidationResponse>(
      `${this.apiUrl}/${id}/reject`,
      request
    );
  }

  // =====================================
  // SOLICITAR CORRECÇÕES
  // =====================================

  requestCorrections(
    id: number,
    request: CompanyValidationDecisionRequest
  ): Observable<CompanyValidationResponse> {

    return this.http.patch<CompanyValidationResponse>(
      `${this.apiUrl}/${id}/corrections`,
      request
    );
  }

  // =====================================
  // HISTÓRICO DE VALIDAÇÃO
  // =====================================

  getCompanyHistory(
    id: number
  ): Observable<CompanyValidationHistoryResponse[]> {

    return this.http.get<CompanyValidationHistoryResponse[]>(
      `${this.apiUrl}/${id}/history`
    );
  }

  // =====================================
  // CONSULTAR DOCUMENTOS
  // =====================================

  getCompanyFile(
    id: number,
    type: CompanyDocumentType
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${id}/files/${type}`,
      { responseType: 'blob' }
    );
  }
}
