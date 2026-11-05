import {
  Component,
  computed,
  effect,
  inject,
  OnDestroy,
  OnInit,
  signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { Company } from
  '../../../services/company/company';

import { NotificationApi } from
  '../../../services/notification/notification-api';

import type {
  CompanyProfileResponse
} from '../../../models/company/company-profile';

interface LoggedUser {
  name?: string;
  role?: string;
}

@Component({
  selector: 'app-company-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './company-header.html',
  styleUrl: './company-header.css'
})
export class CompanyHeader implements OnInit, OnDestroy {

  // =====================================
  // SERVIÇOS
  // =====================================

  private readonly notificationApi = inject(NotificationApi);
  private readonly companyService = inject(Company);

  // =====================================
  // ESTADO DO HEADER
  // =====================================

  readonly companyName = signal('Empresa');

  readonly logoUrl = signal<string | null>(null);

  readonly unreadCount = this.notificationApi.unreadCount;

  // Evitar aplicar respostas antigas
  private logoRequestVersion = 0;

  // =====================================
  // INICIAIS DA EMPRESA
  // =====================================

  readonly companyInitials = computed(() => {

    const name = this.companyName().trim();

    const parts = name.split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
      return 'EM';
    }

    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }

    return (
      parts[0][0] +
      parts[parts.length - 1][0]
    ).toUpperCase();
  });

  // =====================================
  // ACTUALIZAÇÃO AUTOMÁTICA
  // =====================================

  constructor() {

    effect(() => {

      // O sinal aumenta após alterar
      // o perfil ou carregar um novo logótipo.
      this.companyService.profileVersion();

      this.loadProfile();
    });
  }

  // =====================================
  // INICIALIZAÇÃO
  // =====================================

  ngOnInit(): void {

    this.loadCompanyFromSession();

    this.notificationApi.refreshUnreadCount();
  }

  // =====================================
  // DADOS DA SESSÃO
  // =====================================

  private loadCompanyFromSession(): void {

    const storedUser = sessionStorage.getItem(
      'nzoji_user'
    );

    if (!storedUser) {
      return;
    }

    try {

      const user = JSON.parse(
        storedUser
      ) as LoggedUser;

      if (
        user.role === 'COMPANY' &&
        user.name?.trim()
      ) {
        this.companyName.set(
          user.name.trim()
        );
      }

    } catch (error) {

      console.error(
        'Erro ao consultar dados da empresa:',
        error
      );
    }
  }

  // =====================================
  // CONSULTAR PERFIL DA EMPRESA
  // =====================================

  private loadProfile(): void {

    this.companyService.getMyProfile().subscribe({

      next: (company: CompanyProfileResponse) => {

        // Nome da conta, não nome comercial
        if (company.name?.trim()) {
          this.companyName.set(
            company.name.trim()
          );
        }

        if (company.logoPath) {

          this.loadLogo();

        } else {

          ++this.logoRequestVersion;
          this.clearLogo();
        }
      },

      error: (error) => {

        console.error(
          'Erro ao consultar perfil da empresa:',
          error
        );
      }
    });
  }

  // =====================================
  // CARREGAR LOGÓTIPO
  // =====================================

  private loadLogo(): void {

    const requestVersion = ++this.logoRequestVersion;

    this.companyService.getMyLogo().subscribe({

      next: (blob: Blob) => {

        if (requestVersion !== this.logoRequestVersion) {
          return;
        }

        if (!blob.type.startsWith('image/')) {
          return;
        }

        const url = URL.createObjectURL(blob);

        this.clearLogo();
        this.logoUrl.set(url);
      },

      error: (error) => {

        if (requestVersion !== this.logoRequestVersion) {
          return;
        }

        console.error(
          'Erro ao carregar logótipo:',
          error
        );

        this.clearLogo();
      }
    });
  }

  // =====================================
  // LIMPAR LOGÓTIPO ANTERIOR
  // =====================================

  private clearLogo(): void {

    const current = this.logoUrl();

    if (current) {
      URL.revokeObjectURL(current);
    }

    this.logoUrl.set(null);
  }

  // =====================================
  // LIMPEZA
  // =====================================

  ngOnDestroy(): void {

    ++this.logoRequestVersion;

    this.clearLogo();
  }
}
