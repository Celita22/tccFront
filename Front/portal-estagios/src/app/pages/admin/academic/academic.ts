import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AcademicService, AcademicEntry, AcademicInput } from '../../../services/academic';
@Component({selector: 'app-academic', standalone: true, imports: [FormsModule], templateUrl: './academic.html', styleUrl: './academic.css'})
export class Academic implements OnInit {
  private readonly api = inject(AcademicService);
  readonly courses = signal<AcademicEntry[]>([]);
  readonly departments = signal<AcademicEntry[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly search = signal('');
  readonly filtered = computed(() => this.courses().filter(c => `${c.name} ${c.code} ${c.departmentName}`.toLocaleLowerCase().includes(this.search().toLocaleLowerCase())));
  kind: 'courses' | 'departments' = 'courses';
  editing = false;
  id: number | null = null;
  draft: AcademicInput = this.empty();
  private empty(): AcademicInput { return {name: '', code: '', active: true, departmentId: null}; }
  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true); this.error.set('');
    this.api.departments(true).subscribe({next: rows => this.departments.set(rows), error: () => this.error.set('Não foi possível carregar os departamentos. Tenta novamente.')});
    this.api.courses(true).subscribe({next: rows => { this.courses.set(rows); this.loading.set(false); }, error: () => {this.loading.set(false); this.error.set('Não foi possível carregar os cursos. Tenta novamente.');}});
  }
  open(kind: 'courses' | 'departments', entry?: AcademicEntry) {
    this.kind = kind; this.id = entry?.id ?? null; this.draft = entry ? {name: entry.name, code: entry.code, active: entry.active, departmentId: entry.departmentId} : this.empty();
    this.editing = true; this.error.set(''); this.message.set('');
  }
  save() {
    if (this.saving()) return;
    this.saving.set(true); this.error.set('');
    this.api.save(this.kind, this.id, this.draft).subscribe({next: () => {this.saving.set(false); this.editing = false; this.load(); this.message.set('Registo guardado.');}, error: e => {this.saving.set(false); this.error.set(e.error?.detail ?? e.error?.message ?? 'Não foi possível guardar. Verifica o nome, código e departamento.');}});
  }
}
