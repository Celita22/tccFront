import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtensionManagement, managementError } from '../../../services/extension/extension-management';
import { applicationLabels } from '../../../models/extension/extension-management';
import { StudentApplication, ApplicationStatusHistory } from '../../../models/student/student-application';
@Component({ selector: 'app-applications', imports: [FormsModule, DatePipe, RouterLink], templateUrl: './applications.html', styleUrl: '../management.css' })
export class Applications implements OnInit {
  private readonly api = inject(ExtensionManagement);
  private readonly destroyRef = inject(DestroyRef);
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('detailsDialog');
  readonly applications = signal<StudentApplication[]>([]);
  readonly selected = signal<StudentApplication | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly history = signal<ApplicationStatusHistory[]>([]);
  readonly historyLoading = signal(false);
  readonly historyError = signal('');
  readonly search = signal('');
  readonly status = signal('');
  readonly labels = applicationLabels;
  readonly statuses = Object.entries(applicationLabels);
  readonly interviews = computed(() => this.applications().filter(a => a.status === 'INTERVIEW_SCHEDULED').length);
  readonly accepted = computed(() => this.applications().filter(a => a.status === 'ACCEPTED').length);
  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase();
    return this.applications().filter(a => (!this.status() || a.status === this.status()) &&
      `${a.studentName} ${a.companyName} ${a.jobTitle}`.toLocaleLowerCase().includes(term));
  });
  ngOnInit() { this.load(); }
  load(): void {
    if (this.loading()) return;
    this.loading.set(true); this.error.set('');
    this.api.getApplications().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: apps => { this.applications.set(apps); this.loading.set(false); },
      error: e => { this.error.set(managementError(e)); this.loading.set(false); }
    });
  }
  open(application: StudentApplication): void {
    this.selected.set(application); this.dialog().nativeElement.showModal(); this.loadHistory(application.id);
  }
  close(): void { this.dialog().nativeElement.close(); this.selected.set(null); }
  loadHistory(id: number): void {
    this.history.set([]); this.historyLoading.set(true); this.historyError.set('');
    this.api.getApplicationHistory(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: entries => { if (this.selected()?.id === id) { this.history.set(entries); this.historyLoading.set(false); } },
      error: e => { if (this.selected()?.id === id) { this.historyError.set(managementError(e)); this.historyLoading.set(false); } }
    });
  }
}
