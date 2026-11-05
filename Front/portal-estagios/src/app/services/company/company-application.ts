
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CompanyApplication as CompanyApplicationModel
} from '../../models/company/company-application';

// =====================================
// ESTADOS DAS CANDIDATURAS
// =====================================

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CANCELLED';

// =====================================
// REQUEST: ACTUALIZAR ESTADO
// =====================================

export interface UpdateApplicationStatusRequest {

  status: ApplicationStatus;

  feedback: string | null;

  interviewScheduledAt: string | null;

  interviewMode: string | null;

  interviewLocation: string | null;

  interviewInstructions: string | null;
}

// =====================================
// HISTÓRICO DA CANDIDATURA
// =====================================

export interface ApplicationHistory {

  id: number;

  applicationId: number;

  previousStatus: ApplicationStatus | null;

  newStatus: ApplicationStatus;

  observation: string | null;

  createdAt: string;
}

// =====================================
// SERVIÇO DAS CANDIDATURAS DA EMPRESA
// =====================================

@Injectable({
  providedIn: 'root'
})
export class CompanyApplication {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/companies/applications';

  // =====================================
  // LISTAR TODAS AS CANDIDATURAS
  // =====================================

  getApplications(): Observable<CompanyApplicationModel[]> {

    return this.http.get<CompanyApplicationModel[]>(
      this.apiUrl
    );
  }

  // =====================================
  // LISTAR CANDIDATURAS DE UMA VAGA
  // =====================================

  getJobApplications(
    jobId: number
  ): Observable<CompanyApplicationModel[]> {

    return this.http.get<CompanyApplicationModel[]>(
      `${this.apiUrl}/jobs/${jobId}`
    );
  }

  // =====================================
  // CONSULTAR UMA CANDIDATURA
  // =====================================

  getApplication(
    id: number
  ): Observable<CompanyApplicationModel> {

    return this.http.get<CompanyApplicationModel>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // ACTUALIZAR ESTADO DA CANDIDATURA
  // =====================================

  updateStatus(
    id: number,
    request: UpdateApplicationStatusRequest
  ): Observable<CompanyApplicationModel> {

    return this.http.patch<CompanyApplicationModel>(
      `${this.apiUrl}/${id}/status`,
      request
    );
  }

  // =====================================
  // CONSULTAR HISTÓRICO DA CANDIDATURA
  // =====================================

  getHistory(
    id: number
  ): Observable<ApplicationHistory[]> {

    return this.http.get<ApplicationHistory[]>(
      `${this.apiUrl}/${id}/history`
    );
  }
}
