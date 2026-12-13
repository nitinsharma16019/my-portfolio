import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Credential, CredentialType } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

interface TypeMeta { value: CredentialType; label: string; icon: string; institutionLabel: string; scoreLabel: string; }

@Component({
  selector: 'app-credentials-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  templateUrl: './credentials-mgmt.component.html',
  styleUrl: './credentials-mgmt.component.scss',
})
export class CredentialsMgmtComponent implements OnInit {
  items: Credential[] = [];
  loading = true;
  editing = false;
  editingId: string | null = null;
  saving = false;
  form!: FormGroup;
  showDel = false;
  delId: string | null = null;
  filter: CredentialType | 'all' = 'all';

  readonly types: TypeMeta[] = [
    { value: 'education', label: 'Education', icon: 'bi-mortarboard', institutionLabel: 'Institution', scoreLabel: 'Grade / CGPA' },
    { value: 'certification', label: 'Certification', icon: 'bi-patch-check', institutionLabel: 'Issued by', scoreLabel: 'Credential ID / score' },
    { value: 'achievement', label: 'Achievement', icon: 'bi-trophy', institutionLabel: 'Awarded by', scoreLabel: 'Rank / result' },
  ];

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      type: ['education' as CredentialType, Validators.required],
      title: ['', [Validators.required, Validators.maxLength(200)]],
      institution: [''],
      location: [''],
      startDate: [''],
      endDate: [''],
      score: [''],
      description: ['', Validators.maxLength(1000)],
      credentialUrl: ['', Validators.pattern(/^$|^https?:\/\/.+/i)],
      isActive: [true],
    });
    this.load();
  }

  get meta(): TypeMeta {
    return this.typeMeta(this.form.get('type')?.value);
  }

  typeMeta(type: string): TypeMeta {
    return this.types.find((t) => t.value === type) || this.types[0];
  }

  get filtered(): Credential[] {
    return this.filter === 'all' ? this.items : this.items.filter((i) => i.type === this.filter);
  }

  count(type: CredentialType): number {
    return this.items.filter((i) => i.type === type).length;
  }

  load(): void {
    this.loading = true;
    this.admin.getCredentials().subscribe({
      next: (items) => { this.items = items || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  openCreate(type: CredentialType = 'education'): void {
    this.editingId = null;
    this.form.reset({ type, title: '', institution: '', location: '', startDate: '', endDate: '', score: '', description: '', credentialUrl: '', isActive: true });
    this.editing = true;
  }

  openEdit(item: Credential): void {
    this.editingId = item._id!;
    this.form.reset({
      ...item,
      startDate: this.toInputDate(item.startDate),
      endDate: this.toInputDate(item.endDate),
    });
    this.editing = true;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;
    const data: Partial<Credential> = {
      ...v,
      startDate: v.startDate || null,
      endDate: v.endDate || null,
      icon: this.meta.icon,
    };
    this.saving = true;
    const obs$ = this.editingId ? this.admin.updateCredential(this.editingId, data) : this.admin.createCredential(data);
    obs$.subscribe({
      next: () => { this.toast.success('Saved'); this.saving = false; this.editing = false; this.load(); },
      error: (e) => { this.saving = false; this.toast.error(e.error?.errors?.[0]?.message || e.error?.message || 'Failed to save'); },
    });
  }

  toggle(item: Credential): void {
    this.admin.toggleCredential(item._id!).subscribe({
      next: () => { item.isActive = !item.isActive; this.toast.success(item.isActive ? 'Now visible' : 'Hidden from site'); },
      error: (e) => this.toast.error(e.error?.message || 'Failed'),
    });
  }

  cancel(): void { this.editing = false; }

  confirmDel(id: string): void { this.delId = id; this.showDel = true; }

  doDelete(): void {
    if (!this.delId) return;
    this.admin.deleteCredential(this.delId).subscribe({
      next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); },
      error: (e) => this.toast.error(e.error?.message || 'Failed'),
    });
  }

  period(item: Credential): string {
    const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');
    const s = fmt(item.startDate);
    const e = fmt(item.endDate);
    return s && e ? `${s} — ${e}` : e || s;
  }

  private toInputDate(d: string | null): string {
    if (!d) return '';
    const date = new Date(d);
    return isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
}
