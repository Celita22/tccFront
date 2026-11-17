import { Component, OnInit, computed, inject, signal, DestroyRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentProfile as ProfileService } from '../../../services/student/student-profile';
import { StudentJobService } from '../../../services/student/student-job';
import { StudentApplicationService } from '../../../services/student/student-application';
import { StudentProfile } from '../../../models/student/student-profile';
import { StudentJob } from '../../../models/student/student-job';
import { StudentApplication } from '../../../models/student/student-application';
@Component({selector:'app-student-home', standalone: true, imports:[RouterLink, DatePipe], templateUrl:'./home.html', styleUrl:'./home.css'})
export class Home implements OnInit {
  private readonly profileService = inject(ProfileService);
  private readonly jobService = inject(StudentJobService);
  private readonly applicationService = inject(StudentApplicationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly profile = signal<StudentProfile | null>(null);
  readonly jobs = signal<StudentJob[]>([]);
  readonly applications = signal<StudentApplication[]>([]);
  readonly profileLoading = signal(true);
  readonly jobsLoading = signal(true);
  readonly applicationsLoading = signal(true);
  readonly profileError = signal(false);
  readonly jobsError = signal(false);
  readonly applicationsError = signal(false);
  readonly firstName = computed(() => this.profile()?.name?.trim().split(/\s+/)[0] || 'estudante');
  readonly eligibleJobs = computed(() => this.jobs().filter(job => job.eligible && !job.alreadyApplied).length);
  readonly interviews = computed(() => this.applications().filter(a => a.status === 'INTERVIEW_SCHEDULED').length);
  readonly recentApplications = computed(() => [...this.applications()].sort((a,b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)).slice(0, 4));
  readonly featuredJobs = computed(() => this.jobs()
    .filter(job => job.eligible && !job.alreadyApplied)
    .sort((a, b) => (b.compatibilityScore ?? 0) - (a.compatibilityScore ?? 0))
    .slice(0, 3));
  readonly profileMessage = computed(() => {
    switch(this.profile()?.status) {
      case 'APPROVED': return 'Perfil aprovado. Explora as vagas e verifica os requisitos de cada oportunidade.';
      case 'PENDING_REVIEW': return 'O teu perfil está em análise pela Extensão. Podes acompanhar o estado no teu perfil.';
      case 'CORRECTION_REQUIRED': return 'A Extensão pediu correções. Consulta as observações e atualiza o teu perfil.';
      case 'REJECTED': return 'Consulta a decisão da Extensão e as orientações disponíveis no teu perfil.';
      default: return 'Completa os dados e documentos do teu perfil e submete-o para validação.';
    }
  });
  ngOnInit(): void { this.loadProfile(); this.loadJobs(); this.loadApplications(); }
  loadProfile(): void {
    this.profileLoading.set(true); this.profileError.set(false);
    this.profileService.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: p => { this.profile.set(p); this.profileLoading.set(false); },
      error: () => { this.profileError.set(true); this.profileLoading.set(false); }
    });
  }
  loadJobs(): void {
    this.jobsLoading.set(true); this.jobsError.set(false);
    this.jobService.getAvailableJobs().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: jobs => { this.jobs.set(jobs); this.jobsLoading.set(false); },
      error: () => { this.jobsError.set(true); this.jobsLoading.set(false); }
    });
  }
  loadApplications(): void {
    this.applicationsLoading.set(true); this.applicationsError.set(false);
    this.applicationService.getMyApplications().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: apps => { this.applications.set(apps); this.applicationsLoading.set(false); },
      error: () => { this.applicationsError.set(true); this.applicationsLoading.set(false); }
    });
  }
  statusLabel(status: string): string {
    const labels: Record<string,string> = { SUBMITTED:'Enviada', UNDER_REVIEW:'Em análise', SHORTLISTED:'Pré-selecionada', INTERVIEW_SCHEDULED:'Entrevista agendada', INTERVIEW_COMPLETED:'Entrevista realizada', ACCEPTED:'Aceite', REJECTED:'Não selecionada', WITHDRAWN:'Retirada', CANCELLED:'Cancelada' };
    return labels[status] || status;
  }
}
