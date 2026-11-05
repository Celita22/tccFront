import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  StudentProfile as StudentProfileModel,
  UpdateStudentProfileRequest
} from '../../models/student/student-profile';

@Injectable({
  providedIn: 'root'
})
export class StudentProfile {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/students/me';

  // =====================================
  // CONSULTAR PERFIL
  // =====================================

  getProfile(): Observable<StudentProfileModel> {
    return this.http.get<StudentProfileModel>(
      this.apiUrl
    );
  }

  // =====================================
  // ACTUALIZAR PERFIL
  // =====================================

  updateProfile(
    request: UpdateStudentProfileRequest
  ): Observable<StudentProfileModel> {

    return this.http.put<StudentProfileModel>(
      this.apiUrl,
      request
    );
  }

  // =====================================
  // CARREGAR FOTOGRAFIA
  // =====================================

  uploadImage(
    file: File
  ): Observable<StudentProfileModel> {

    return this.uploadFile('/image', file);
  }

  // =====================================
  // CARREGAR CURRICULUM VITAE
  // =====================================

  uploadCv(
    file: File
  ): Observable<StudentProfileModel> {

    return this.uploadFile('/cv', file);
  }

  // =====================================
  // CARREGAR COMPROVATIVO ACADÉMICO
  // =====================================

  uploadEnrollmentProof(
    file: File
  ): Observable<StudentProfileModel> {

    return this.uploadFile(
      '/enrollment-proof',
      file
    );
  }

  // =====================================
  // SUBMETER PERFIL À EXTENSÃO
  // =====================================

  submitForReview(): Observable<StudentProfileModel> {

    return this.http.post<StudentProfileModel>(
      `${this.apiUrl}/submit`,
      {}
    );
  }

  // =====================================
  // UPLOAD GENÉRICO
  // =====================================

  private uploadFile(
    endpoint: string,
    file: File
  ): Observable<StudentProfileModel> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<StudentProfileModel>(
      `${this.apiUrl}${endpoint}`,
      formData
    );
  }

  getMyPhoto(): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/photo`,
      { responseType: 'blob' }
    );
  }


  // Consultar fotografia do estudante
  getProfileImage(): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/image`,
      { responseType: 'blob' }
    );
  }

  // Consultar currículo
  getCv(): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/cv`,
      { responseType: 'blob' }
    );
  }

  // Consultar comprovativo académico
  getEnrollmentProof(): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/enrollment-proof`,
      { responseType: 'blob' }
    );
  }

}
