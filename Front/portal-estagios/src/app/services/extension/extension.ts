import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { catchError, forkJoin, map, Observable, of } from 'rxjs';

import {
  ExtensionDashboardSummary
} from '../../models/extension/extension-dashboard';

// =====================================
// RESULTADO INTERNO DA CONSULTA
// =====================================

interface CountResult {
  count: number | null;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class Extension {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    'http://localhost:8080/api/extension';

  // =====================================
  // INDICADORES DO DASHBOARD
  // =====================================

  getSummary(): Observable<ExtensionDashboardSummary> {

    const params = new HttpParams()
      .set('status', 'PENDING_REVIEW');

    return forkJoin({

      students: this.countPending(
        `${this.apiUrl}/validation/students`,
        'Estudantes',
        params
      ),

      companies: this.countPending(
        `${this.apiUrl}/validation/companies`,
        'Empresas',
        params
      ),

      jobs: this.countPending(
        `${this.apiUrl}/jobs`,
        'Vagas',
        params
      )

    }).pipe(

      map(({ students, companies, jobs }): ExtensionDashboardSummary => {

        const errors: string[] = [];

        if (students.error !== null) {
          errors.push(students.error);
        }

        if (companies.error !== null) {
          errors.push(companies.error);
        }

        if (jobs.error !== null) {
          errors.push(jobs.error);
        }

        return {
          pendingStudents: students.count,
          pendingCompanies: companies.count,
          pendingJobs: jobs.count,
          errors
        };
      })

    );
  }

  // =====================================
  // CONSULTAR REGISTOS PENDENTES
  // =====================================

  private countPending(
    url: string,
    label: string,
    params: HttpParams
  ): Observable<CountResult> {

    return this.http.get<unknown>(
      url,
      { params }
    ).pipe(

      map((response: unknown): CountResult => {

        if (!Array.isArray(response)) {
          throw new Error(
            'A API não devolveu uma lista de registos.'
          );
        }

        return {
          count: response.length,
          error: null
        };

      }),

      catchError((error: unknown): Observable<CountResult> => {

        const message = this.getErrorMessage(error);

        console.error(
          `Erro ao consultar ${label}:`,
          error
        );

        return of({
          count: null,
          error: `${label}: ${message}`
        });

      })

    );
  }

  // =====================================
  // TRATAR ERROS
  // =====================================

  private getErrorMessage(
    error: unknown
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Sem ligação ao servidor.';

        case 400:
          return 'Parâmetros inválidos.';

        case 401:
          return 'Sessão expirada. Inicia sessão novamente.';

        case 403:
          return 'Não tens permissão para consultar estes dados.';

        case 404:
          return 'Endpoint não encontrado.';

        case 500:
          return 'Erro interno do backend.';

        default:
          return `Erro HTTP ${error.status}.`;
      }
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Não foi possível concluir a operação.';
  }
}