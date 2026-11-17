import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
export interface AcademicEntry {
  id: number; name: string; code: string; active: boolean;
  departmentId: number | null; departmentName: string | null;
}
export interface AcademicInput { name: string; code: string; active: boolean; departmentId: number | null; }
@Injectable({providedIn: 'root'})
export class AcademicService {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8080/api';
  courses(all = false) { return this.http.get<AcademicEntry[]>(`${this.base}/${all ? 'admin/academic' : 'academic'}/courses`); }
  departments(all = false) { return this.http.get<AcademicEntry[]>(`${this.base}/${all ? 'admin/academic' : 'academic'}/departments`); }
  save(kind: 'courses' | 'departments', id: number | null, data: AcademicInput) {
    const url = `${this.base}/admin/academic/${kind}`;
    return id === null ? this.http.post<AcademicEntry>(url, data) : this.http.put<AcademicEntry>(`${url}/${id}`, data);
  }
}
