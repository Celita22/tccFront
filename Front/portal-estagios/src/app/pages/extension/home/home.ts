import { Component, inject, OnInit, signal } from '@angular/core';

import { RouterLink } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { Extension } from '../../../services/extension/extension';

import {
  ExtensionDashboardSummary
} from '../../../models/extension/extension-dashboard';

import {
  Notification
} from '../../../services/notification/notification';

@Component({
  selector: 'app-extension-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  // =====================================
  // SERVIÇOS
  // =====================================

  private readonly extensionService = inject(Extension);

  private readonly notificationService = inject(Notification);

  // =====================================
  // ESTADOS DO DASHBOARD
  // =====================================

  readonly loading = signal(false);

  readonly summary = signal<ExtensionDashboardSummary | null>(
    null
  );

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {
    this.loadDashboard();
  }

  // =====================================
  // CONSULTAR INDICADORES
  // =====================================

  loadDashboard(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);

    this.extensionService.getSummary().subscribe({

      next: (data: ExtensionDashboardSummary) => {

        this.summary.set(data);

        this.loading.set(false);

        // Apresentar no console os indicadores
        // que não puderam ser consultados.
        if (data.errors.length > 0) {

          console.warn(
            'Alguns indicadores da Extensão estão indisponíveis:',
            data.errors
          );

        }
      },

      error: (error: unknown) => {

        this.loading.set(false);

        console.error(
          'Erro ao carregar o dashboard da Extensão:',
          error
        );

        this.notificationService.error(
          'Erro ao carregar o painel',
          this.getErrorMessage(error)
        );
      }
    });
  }

  // =====================================
  // VERIFICAR SE EXISTEM ERROS
  // =====================================

  hasErrors(): boolean {

    const data = this.summary();

    return data !== null && data.errors.length > 0;
  }

  // =====================================
  // VERIFICAR SE TODOS OS INDICADORES
  // FORAM CARREGADOS
  // =====================================

  allIndicatorsAvailable(): boolean {

    const data = this.summary();

    if (!data) {
      return false;
    }

    return (
      data.pendingStudents !== null &&
      data.pendingCompanies !== null &&
      data.pendingJobs !== null
    );
  }

  // =====================================
  // TOTAL DE PROCESSOS PENDENTES
  // =====================================

  getTotalPending(): number | null {

    const data = this.summary();

    if (!data || !this.allIndicatorsAvailable()) {
      return null;
    }

    return (
      (data.pendingStudents ?? 0) +
      (data.pendingCompanies ?? 0) +
      (data.pendingJobs ?? 0)
    );
  }

  // =====================================
  // TRATAMENTO DE ERROS
  // =====================================

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Não foi possível comunicar com o servidor.';

        case 401:
          return 'A tua sessão expirou. Inicia sessão novamente.';

        case 403:
          return 'Não tens permissão para consultar o painel da Extensão.';

        case 404:
          return 'O recurso solicitado não foi encontrado.';

        case 500:
          return 'Ocorreu um erro interno no backend.';

        default:
          return `Não foi possível concluir a operação (HTTP ${error.status}).`;
      }
    }

    return 'Não foi possível consultar os indicadores da Extensão.';
  }
}