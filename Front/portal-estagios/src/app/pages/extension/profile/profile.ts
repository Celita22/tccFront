import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ExtensionProfile, ExtensionAccount } from '../../../services/extension/extension-profile';
import { managementError } from '../../../services/extension/extension-management';
@Component({ selector: 'app-extension-profile', imports: [ReactiveFormsModule, RouterLink], templateUrl: './profile.html', styleUrl: './profile.css' })
export class Profile implements OnInit {
  private readonly api = inject(ExtensionProfile);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly profile = signal<ExtensionAccount | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly initials = computed(() => this.profile()?.name.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase() || 'EX');
  readonly statusLabel = computed(() => ({ ACTIVE: 'Ativa', SUSPENDED: 'Suspensa', DISABLED: 'Desativada' }[this.profile()?.accountStatus ?? ''] || '—'));
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(150)]] });
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.getProfile().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: p => { this.apply(p); this.loading.set(false); },
      error: e => { this.error.set(managementError(e)); this.loading.set(false); }
    });
  }
  private apply(p: ExtensionAccount): void {
    this.profile.set(p); this.api.apply(p);
    this.form.reset({ name: p.name });
  }
  save(): void {
    if (this.loading() || this.saving() || !this.profile()) return;
    const name = this.form.getRawValue().name.trim();
    if (!name) this.form.controls.name.setErrors({ required: true });
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true); this.error.set(''); this.success.set('');
    this.api.updateProfile(name).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: p => { this.apply(p); this.saving.set(false); this.success.set('O teu perfil foi atualizado com sucesso.'); },
      error: e => { this.error.set(managementError(e)); this.saving.set(false); }
    });
  }
}
