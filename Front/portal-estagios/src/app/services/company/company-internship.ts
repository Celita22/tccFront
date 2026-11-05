
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CompanyInternship as InternshipModel,
  CreateInternshipRequest,
  UpdateInternshipDetailsRequest,
  InternshipDecisionRequest
} from '../../models/company/company-internship';

// Dados necessários para seleccionar
// uma candidatura aceite.
export interface AcceptedApplication {
  id: number;
  studentName: string;
  jobTitle: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class CompanyInternship {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/companies/internships';

  private readonly applicationsUrl =
    'http://localhost:8080/api/companies/applications';

  // =====================================
  // CONSULTAR CANDIDATURAS
  // =====================================

  getApplications(): Observable<AcceptedApplication[]> {
    return this.http.get<AcceptedApplication[]>(
      this.applicationsUrl
    );
  }

  // =====================================
  // LISTAR ESTÁGIOS DA EMPRESA
  // =====================================

  getMyInternships(): Observable<InternshipModel[]> {

    return this.http.get<InternshipModel[]>(
      this.apiUrl
    );
  }

  // =====================================
  // CONSULTAR DETALHES
  // =====================================

  getMyInternship(
    id: number
  ): Observable<InternshipModel> {

    return this.http.get<InternshipModel>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // REGISTAR ESTÁGIO
  // =====================================

  createInternship(
    applicationId: number,
    request: CreateInternshipRequest
  ): Observable<InternshipModel> {

    return this.http.post<InternshipModel>(
      `${this.apiUrl}/applications/${applicationId}`,
      request
    );
  }

  // =====================================
  // ACTUALIZAR CONDIÇÕES
  // =====================================

  updateDetails(
    id: number,
    request: UpdateInternshipDetailsRequest
  ): Observable<InternshipModel> {

    return this.http.put<InternshipModel>(
      `${this.apiUrl}/${id}/details`,
      request
    );
  }

  // =====================================
  // INICIAR ESTÁGIO
  // =====================================

  start(
    id: number,
    request: InternshipDecisionRequest
  ): Observable<InternshipModel> {

    return this.http.patch<InternshipModel>(
      `${this.apiUrl}/${id}/start`,
      request
    );
  }

  // =====================================
  // CONCLUIR ESTÁGIO
  // =====================================

  complete(
    id: number,
    request: InternshipDecisionRequest
  ): Observable<InternshipModel> {

    return this.http.patch<InternshipModel>(
      `${this.apiUrl}/${id}/complete`,
      request
    );
  }
}
