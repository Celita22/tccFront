import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ExtensionJob, JobValidationHistory } from '../../models/extension/extension-management';
import { StudentApplication, ApplicationStatusHistory } from '../../models/student/student-application';
@Injectable({ providedIn: 'root' })
export class ExtensionManagement {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8080/api/extension';
  getJobs() { return this.http.get<ExtensionJob[]>(`${this.base}/jobs`); }
  getJob(id: number) { return this.http.get<ExtensionJob>(`${this.base}/jobs/${id}`); }
  getJobHistory(id: number) { return this.http.get<JobValidationHistory[]>(`${this.base}/jobs/${id}/history`); }
  decideJob(id: number, action: 'approve' | 'reject' | 'corrections', reason: string) {
    return this.http.patch<ExtensionJob>(`${this.base}/jobs/${id}/${action}`, action === 'approve' ? {} : { reason });
  }
  getApplications() { return this.http.get<StudentApplication[]>(`${this.base}/applications`); }
  getApplicationHistory(id: number) { return this.http.get<ApplicationStatusHistory[]>(`${this.base}/applications/${id}/history`); }
}
export function managementError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Não foi possível ligar ao servidor. Tenta novamente.';
    if (error.status === 401) return 'A sessão expirou. Inicia sessão novamente.';
    if (error.status === 403) return 'Não tens permissão para realizar esta operação.';
    return error.error?.detail ?? error.error?.message ?? 'Não foi possível concluir a operação. Tenta novamente.';
  }
  return 'Ocorreu um erro inesperado.';
}
