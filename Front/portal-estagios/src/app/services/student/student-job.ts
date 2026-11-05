import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  inject,
  Injectable
} from '@angular/core';

import { Observable } from 'rxjs';

import type {
  StudentJob,
  StudentJobFilters,
  CreateApplicationRequest
} from '../../models/student/student-job';

import type {
  StudentApplication
} from '../../models/student/student-application';

@Injectable({
  providedIn: 'root'
})
export class StudentJobService {

  private readonly http = inject(HttpClient);

  // =====================================
  // ENDPOINTS
  // =====================================

  private readonly jobsUrl =
    'http://localhost:8080/api/students/jobs';

  private readonly applicationsUrl =
    'http://localhost:8080/api/students/applications';

  // =====================================
  // LISTAR, PESQUISAR E FILTRAR VAGAS
  // =====================================

  getAvailableJobs(
    filters: StudentJobFilters = {}
  ): Observable<StudentJob[]> {

    let params = new HttpParams();

    if (filters.search?.trim()) {

      params = params.set(
        'search',
        filters.search.trim()
      );
    }

    if (filters.province?.trim()) {

      params = params.set(
        'province',
        filters.province.trim()
      );
    }

    if (filters.workMode?.trim()) {

      params = params.set(
        'workMode',
        filters.workMode.trim()
      );
    }

    if (filters.paid !== undefined) {

      params = params.set(
        'paid',
        String(filters.paid)
      );
    }

    if (filters.eligibleOnly !== undefined) {

      params = params.set(
        'eligibleOnly',
        String(filters.eligibleOnly)
      );
    }

    return this.http.get<StudentJob[]>(
      this.jobsUrl,
      { params }
    );
  }

  // =====================================
  // CONSULTAR DETALHES DA VAGA
  // =====================================

  getJobDetails(
    id: number
  ): Observable<StudentJob> {

    return this.http.get<StudentJob>(
      `${this.jobsUrl}/${id}`
    );
  }

  // =====================================
  // SUBMETER CANDIDATURA
  // =====================================

  apply(
    jobId: number,
    request: CreateApplicationRequest
  ): Observable<StudentApplication> {

    return this.http.post<StudentApplication>(
      `${this.applicationsUrl}/jobs/${jobId}`,
      request
    );
  }
}
