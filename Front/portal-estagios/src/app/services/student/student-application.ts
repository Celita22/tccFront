import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  StudentApplication,
  ApplicationStatusHistory
} from '../../models/student/student-application';

@Injectable({
  providedIn: 'root'
})
export class StudentApplicationService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/students/applications';

  // =====================================
  // MINHAS CANDIDATURAS
  // =====================================

  getMyApplications(): Observable<StudentApplication[]> {
    return this.http.get<StudentApplication[]>(
      this.apiUrl
    );
  }

  // =====================================
  // CONSULTAR UMA CANDIDATURA
  // =====================================

  getMyApplication(
    id: number
  ): Observable<StudentApplication> {

    return this.http.get<StudentApplication>(
      `${this.apiUrl}/${id}`
    );
  }

  // =====================================
  // HISTÓRICO DA CANDIDATURA
  // =====================================

  getMyHistory(
    id: number
  ): Observable<ApplicationStatusHistory[]> {

    return this.http.get<ApplicationStatusHistory[]>(
      `${this.apiUrl}/${id}/history`
    );
  }

  // =====================================
  // RETIRAR CANDIDATURA
  // =====================================

  withdrawApplication(
    id: number
  ): Observable<StudentApplication> {

    return this.http.patch<StudentApplication>(
      `${this.apiUrl}/${id}/withdraw`,
      {}
    );
  }
}
