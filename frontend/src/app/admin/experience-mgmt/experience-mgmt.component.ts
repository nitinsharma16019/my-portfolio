import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Experience } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-experience-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  template: `
    <div class="admin-page">
      <div class="page-header"><div><h2 class="page-title">Experience</h2><p class="page-subtitle">Manage your work experience.</p></div>
        @if (!editing) { <button class="btn-primary-custom" (click)="openCreate()"><i class="bi bi-plus-lg"></i> Add Experience</button> }
      </div>
      @if (editing) {
        <div class="admin-card">
          <h5>{{ editingId ? 'Edit' : 'Add' }} Experience</h5>
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label">Company *</label><input class="form-control" formControlName="company" /></div>
              <div class="col-md-6"><label class="form-label">Position *</label><input class="form-control" formControlName="position" /></div>
              <div class="col-md-4"><label class="form-label">Start Date *</label><input class="form-control" type="date" formControlName="startDate" /></div>
              <div class="col-md-4"><label class="form-label">End Date</label><input class="form-control" type="date" formControlName="endDate" [attr.disabled]="form.get('isCurrent')?.value ? '' : null" /></div>
              <div class="col-md-4"><label class="form-label">Current</label><div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" formControlName="isCurrent" /></div></div>
              <div class="col-12"><label class="form-label">Description</label><textarea class="form-control" formControlName="description" rows="3"></textarea></div>
              <div class="col-12">
                <label class="form-label">Responsibilities</label>
                @for (r of respArray.controls; track $index; let i = $index) {
                  <div class="d-flex gap-2 mb-2">
                    <input class="form-control form-control-sm" [formControl]="$any(r)" />
                    <button type="button" class="btn btn-sm btn-outline-danger" (click)="respArray.removeAt(i)"><i class="bi bi-x"></i></button>
                  </div>
                }
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="respArray.push(fb.control(''))"><i class="bi bi-plus"></i> Add</button>
              </div>
              <div class="col-12 d-flex gap-2 mt-2">
                <button type="button" class="btn-primary-custom" (click)="save()"><i class="bi bi-check-lg"></i> Save</button>
                <button type="button" class="btn-outline-custom" (click)="cancel()">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      }
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else if (!editing) {
        @for (exp of items; track exp._id) {
          <div class="admin-card mb-3">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h5 class="mb-1">{{ exp.position }}</h5>
                <p class="text-primary-light mb-1">{{ exp.company }}</p>
                <small class="text-muted">{{ formatDate(exp.startDate) }} — {{ exp.isCurrent ? 'Present' : formatDate(exp.endDate) }}</small>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-outline-primary" (click)="openEdit(exp)"><i class="bi bi-pencil-fill"></i></button>
                <button class="btn btn-sm btn-outline-danger" (click)="confirmDel(exp._id!)"><i class="bi bi-trash-fill"></i></button>
              </div>
            </div>
          </div>
        }
      }
    </div>
    <app-confirm-dialog [show]="showDel" title="Delete Experience" message="Delete this experience?" (confirmed)="doDelete()" (cancelled)="showDel=false" />
  `,
  styles: [`@import 'variables'; @import 'mixins';
    .admin-page { padding-top: 0.5rem; }
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; margin-bottom:2rem; }
    .page-title { font-size:1.75rem; font-weight:800; margin-bottom:0.25rem; }
    .page-subtitle { color:var(--text-secondary); margin:0; }
    .text-primary-light { color: #8B5CF6; }
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }`],
})
export class ExperienceMgmtComponent implements OnInit {
  items: Experience[] = [];
  loading = true; editing = false; editingId: string | null = null;
  form!: FormGroup; showDel = false; delId: string | null = null;

  constructor(private admin: AdminService, private toast: ToastService, public fb: FormBuilder) { }

  ngOnInit(): void { this.initForm(); this.load(); }

  initForm(): void {
    this.form = this.fb.group({
      company: ['', Validators.required], position: ['', Validators.required],
      startDate: ['', Validators.required], endDate: [''], isCurrent: [false],
      description: [''], responsibilities: this.fb.array([]),
    });
  }

  get respArray(): FormArray { return this.form.get('responsibilities') as FormArray; }

  load(): void { this.admin.getExperience().subscribe({ next: (e) => { this.items = e || []; this.loading = false; }, error: () => { this.loading = false; } }); }

  openCreate(): void { this.editingId = null; this.form.reset(); this.respArray.clear(); this.editing = true; }
  openEdit(exp: Experience): void {
    this.editingId = exp._id!;
    this.form.patchValue({ ...exp, startDate: exp.startDate?.substring(0, 10), endDate: exp.endDate?.substring(0, 10) });
    this.respArray.clear();
    exp.responsibilities?.forEach((r) => this.respArray.push(this.fb.control(r)));
    this.editing = true;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const obs$ = this.editingId ? this.admin.updateExperience(this.editingId, this.form.value) : this.admin.createExperience(this.form.value);
    obs$.subscribe({ next: () => { this.toast.success('Saved'); this.editing = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') });
  }

  cancel(): void { this.editing = false; }
  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void { if (!this.delId) return; this.admin.deleteExperience(this.delId).subscribe({ next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') }); }
  formatDate(d: string | null): string { return d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''; }
}
