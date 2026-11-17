import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtensionManagement, managementError } from '../../../services/extension/extension-management';
import { ExtensionJob, JobValidationHistory, jobLabels } from '../../../models/extension/extension-management';
@Component({ selector: 'app-jobs', imports: [FormsModule, DatePipe], templateUrl: './jobs.html', styleUrl: '../management.css' })
export class Jobs implements OnInit {
  private readonly api = inject(ExtensionManagement);
  private readonly destroyRef = inject(DestroyRef);
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('detailsDialog');
  readonly jobs = signal<ExtensionJob[]>([]);
  readonly selected = signal<ExtensionJob | null>(null);
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly detailLoading = signal(false);
  readonly error = signal('');
  readonly detailError = signal('');
  readonly success = signal('');
  readonly history = signal<JobValidationHistory[]>([]);
  readonly historyLoading = signal(false);
  readonly historyError = signal('');
  readonly search = signal('');
  readonly status = signal('PENDING_REVIEW');
  readonly labels = jobLabels;
  readonly statuses = Object.entries(jobLabels);
  action: 'approve' | 'reject' | 'corrections' = 'approve';
  reason = '';
  readonly pending = computed(() => this.jobs().filter(j => j.status === 'PENDING_REVIEW').length);
  readonly published = computed(() => this.jobs().filter(j => j.status === 'PUBLISHED').length);
  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase();
    return this.jobs().filter(job => (!this.status() || job.status === this.status()) &&
      `${job.title} ${job.companyName ?? ''} ${job.area ?? ''}`.toLocaleLowerCase().includes(term));
  });
  ngOnInit() { this.load(); }
  load(): void {
    if (this.loading()) return;
    this.loading.set(true); this.error.set('');
    this.api.getJobs().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: jobs => { this.jobs.set(jobs); this.loading.set(false); },
      error: e => { this.error.set(managementError(e)); this.loading.set(false); }
    });
  }
  open(job: ExtensionJob): void {
    this.selected.set(job); this.detailLoading.set(true); this.detailError.set(''); this.action = 'approve'; this.reason = '';
    this.dialog().nativeElement.showModal();
    this.api.getJob(job.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: fresh => { if (this.selected()?.id === job.id) { this.selected.set(fresh); this.detailLoading.set(false); } },
      error: e => { if (this.selected()?.id === job.id) { this.detailError.set(managementError(e)); this.detailLoading.set(false); } }
    });
    this.loadHistory(job.id);
  }
  loadHistory(id: number): void {
    this.history.set([]); this.historyLoading.set(true); this.historyError.set('');
    this.api.getJobHistory(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: entries => { if (this.selected()?.id === id) { this.history.set(entries); this.historyLoading.set(false); } },
      error: e => { if (this.selected()?.id === id) { this.historyError.set(managementError(e)); this.historyLoading.set(false); } }
    });
  }
  close(): void { if (!this.busy()) { this.dialog().nativeElement.close(); this.selected.set(null); } }
  cancel(event: Event): void { event.preventDefault(); this.close(); }
  decide(): void {
    const job = this.selected();
    if (!job || this.busy() || this.detailLoading() || job.status !== 'PENDING_REVIEW') return;
    this.detailError.set('');
    if (this.action !== 'approve' && (!this.reason.trim() || this.reason.trim().length > 1000)) {
      this.detailError.set('Indica um motivo com até 1000 caracteres.'); return;
    }
    const action = this.action;
    this.busy.set(true); this.success.set('');
    this.api.decideJob(job.id, action, this.reason.trim()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: updated => {
        this.jobs.update(jobs => jobs.map(j => j.id === updated.id ? updated : j));
        this.selected.set(updated); this.busy.set(false);
        this.success.set(action === 'approve' ? 'Vaga aprovada e publicada.' : action === 'reject' ? 'Vaga rejeitada.' : 'Pedido de correções enviado.');
        this.loadHistory(updated.id);
      },
      error: e => { this.busy.set(false); this.detailError.set(managementError(e)); }
    });
  }
}
