
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CompanyJob as CompanyJobModel
} from '../../models/company/company-job';

export interface JobFormRequest {
  title: string;
  description: string;
  responsibilities: string;
  benefits: string | null;
  area: string;
  mandatoryRequirements: string;
  preferredRequirements: string | null;
  eligibleCourses: string;
  minimumAcademicYear: number;
  province: string;
  municipality: string;
  location: string | null;
  workMode: string;
  scheduleType: string;
  positions: number;
  durationMonths: number;
  paid: boolean;
  expectedStartDate: string | null;
  applicationDeadline: string;
}

@Injectable({
  providedIn: 'root'
})
export class CompanyJob {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/companies/jobs';

  // =====================================
  // LISTAR MINHAS VAGAS
  // =====================================

  getMyJobs(): Observable<CompanyJobModel[]> {
    return this.http.get<CompanyJobModel[]>(
      this.apiUrl
    );
  }

  // =====================================
  // CONSULTAR UMA VAGA
  // =====================================

  getMyJob(id: number): Observable<CompanyJobModel> {
    return this.http.get<CompanyJobModel>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // CRIAR VAGA
  // =====================================

  createJob(
    request: JobFormRequest
  ): Observable<CompanyJobModel> {

    return this.http.post<CompanyJobModel>(
      this.apiUrl,
      request
    );
  }

  // =====================================
  // ACTUALIZAR VAGA
  // =====================================

  updateJob(
    id: number,
    request: JobFormRequest
  ): Observable<CompanyJobModel> {

    return this.http.put<CompanyJobModel>(
      `${this.apiUrl}/${id}`,
      request
    );
  }

  // =====================================
  // SUBMETER PARA VALIDAÇÃO
  // =====================================

  submitJob(id: number): Observable<CompanyJobModel> {
    return this.http.post<CompanyJobModel>(
      `${this.apiUrl}/${id}/submit`,
      {}
    );
  }
}
