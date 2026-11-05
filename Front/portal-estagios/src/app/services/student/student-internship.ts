import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  CompanyInternship as InternshipModel
} from '../../models/company/company-internship';

@Injectable({
  providedIn: 'root'
})
export class StudentInternship {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/students/internships';

  getMyInternships(): Observable<InternshipModel[]> {
    return this.http.get<InternshipModel[]>(this.apiUrl);
  }

  getMyInternship(id: number): Observable<InternshipModel> {
    return this.http.get<InternshipModel>(
      `${this.apiUrl}/${id}`
    );
  }
}