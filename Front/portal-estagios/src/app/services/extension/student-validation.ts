import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ProfileStatus,
  StudentValidationResponse,
  ValidationHistoryResponse,
  ValidationDecisionRequest
} from '../../models/extension/student-validation';

@Injectable({
  providedIn: 'root'
})
export class StudentValidation {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/extension/validation/students';

  // LISTAR ESTUDANTES
  getStudents(
    status?: ProfileStatus
  ): Observable<StudentValidationResponse[]> {

    let params = new HttpParams();

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<StudentValidationResponse[]>(
      this.apiUrl,
      { params }
    );
  }

  // CONSULTAR DETALHES
  getStudent(
    id: number
  ): Observable<StudentValidationResponse> {

    return this.http.get<StudentValidationResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  // APROVAR
  approveStudent(
    id: number
  ): Observable<StudentValidationResponse> {

    return this.http.patch<StudentValidationResponse>(
      `${this.apiUrl}/${id}/approve`,
      {}
    );
  }

  // SOLICITAR CORRECÇÕES
  requestCorrections(
    id: number,
    request: ValidationDecisionRequest
  ): Observable<StudentValidationResponse> {

    return this.http.patch<StudentValidationResponse>(
      `${this.apiUrl}/${id}/corrections`,
      request
    );
  }

  // REJEITAR
  rejectStudent(
    id: number,
    request: ValidationDecisionRequest
  ): Observable<StudentValidationResponse> {

    return this.http.patch<StudentValidationResponse>(
      `${this.apiUrl}/${id}/reject`,
      request
    );
  }

  // HISTÓRICO
  getStudentHistory(
    id: number
  ): Observable<ValidationHistoryResponse[]> {

    return this.http.get<ValidationHistoryResponse[]>(
      `${this.apiUrl}/${id}/history`
    );
  }


  // =====================================
  // CONSULTAR FOTOGRAFIA
  // =====================================

  getStudentImage(id: number): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${id}/files/image`,
      { responseType: 'blob' }
    );
  }

  // =====================================
  // CONSULTAR CURRICULUM VITAE
  // =====================================

  getStudentCv(id: number): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${id}/files/cv`,
      { responseType: 'blob' }
    );
  }

  // =====================================
  // CONSULTAR COMPROVATIVO ACADÉMICO
  // =====================================

  getStudentEnrollmentProof(
    id: number
  ): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${id}/files/enrollment-proof`,
      { responseType: 'blob' }
    );
  }

}
