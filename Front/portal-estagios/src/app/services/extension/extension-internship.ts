
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CompanyInternship as InternshipModel,
  InternshipStatus,
  InternshipDecisionRequest
} from '../../models/company/company-internship';

@Injectable({
  providedIn: 'root'
})
export class ExtensionInternship {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/extension/internships';

  // =====================================
  // LISTAR ESTÁGIOS
  // =====================================

  getAll(
    status?: InternshipStatus
  ): Observable<InternshipModel[]> {

    let params = new HttpParams();

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<InternshipModel[]>(
      this.apiUrl,
      { params }
    );
  }

  // =====================================
  // CONSULTAR DETALHES
  // =====================================

  getById(id: number): Observable<InternshipModel> {

    return this.http.get<InternshipModel>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // CONFIRMAR FORMALIZAÇÃO
  // =====================================

  confirmFormalization(
    id: number
  ): Observable<InternshipModel> {

    return this.http.patch<InternshipModel>(
      `${this.apiUrl}/${id}/confirm-formalization`,
      {}
    );
  }

  // =====================================
  // CANCELAR ESTÁGIO
  // =====================================

  cancel(
    id: number,
    reason: string
  ): Observable<InternshipModel> {

    const request: InternshipDecisionRequest = {
      date: null,
      reason: reason.trim()
    };

    return this.http.patch<InternshipModel>(
      `${this.apiUrl}/${id}/cancel`,
      request
    );
  }
}
