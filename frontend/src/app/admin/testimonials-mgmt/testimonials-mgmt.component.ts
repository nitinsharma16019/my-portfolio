import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Testimonial } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-testimonials-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  template: `
    <div class="admin-page">
      <div class="page-header"><div><h2 class="page-title">Testimonials</h2><p class="page-subtitle">Manage client testimonials.</p></div>
        @if (!editing) { <button class="btn-primary-custom" (click)="openCreate()"><i class="bi bi-plus-lg"></i> Add Testimonial</button> }
      </div>
      @if (editing) {
        <div class="admin-card">
          <h5>{{ editingId ? 'Edit' : 'Add' }} Testimonial</h5>
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label">Client Name *</label><input class="form-control" formControlName="clientName" /></div>
              <div class="col-md-6"><label class="form-label">Client Title</label><input class="form-control" formControlName="clientTitle" placeholder="CEO at Company" /></div>
              <div class="col-12"><label class="form-label">Content *</label><textarea class="form-control" formControlName="content" rows="4"></textarea></div>
              <div class="col-md-4"><label class="form-label">Rating (1-5)</label><input class="form-control" type="number" formControlName="rating" min="1" max="5" /></div>
              <div class="col-md-4"><label class="form-label">Active</label><div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" formControlName="isActive" /></div></div>
              <div class="col-12 d-flex gap-2">
                <button type="button" class="btn-primary-custom" (click)="save()"><i class="bi bi-check-lg"></i> Save</button>
                <button type="button" class="btn-outline-custom" (click)="cancel()">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      }
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else if (!editing) {
        @for (t of items; track t._id) {
          <div class="admin-card mb-3">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="mb-1">@for (s of [1,2,3,4,5]; track s) { <i class="bi" [class.bi-star-fill]="s <= (t.rating || 0)" [class.bi-star]="s > (t.rating || 0)" style="color:#F59E0B;"></i> }</div>
                <p class="mb-1" style="font-style:italic;">"{{ t.content }}"</p>
                <strong>{{ t.clientName }}</strong> <span class="text-muted">{{ t.clientTitle ? '— ' + t.clientTitle : '' }}</span>
              </div>
              <div class="d-flex gap-1">
                <button class="btn btn-sm btn-outline-primary" (click)="openEdit(t)"><i class="bi bi-pencil-fill"></i></button>
                <button class="btn btn-sm btn-outline-danger" (click)="confirmDel(t._id!)"><i class="bi bi-trash-fill"></i></button>
              </div>
            </div>
          </div>
        }
        @if (items.length === 0) { <p class="text-muted text-center py-4">No testimonials yet. Add one to showcase client feedback!</p> }
      }
    </div>
    <app-confirm-dialog [show]="showDel" title="Delete Testimonial" message="Delete this testimonial?" (confirmed)="doDelete()" (cancelled)="showDel=false" />
  `,
  styles: [`@import 'variables'; @import 'mixins';
    .admin-page { padding-top: 0.5rem; }
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; margin-bottom:2rem; }
    .page-title { font-size:1.75rem; font-weight:800; margin-bottom:0.25rem; }
    .page-subtitle { color:var(--text-secondary); margin:0; }
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }`],
})
export class TestimonialsMgmtComponent implements OnInit {
  items: Testimonial[] = [];
  loading = true; editing = false; editingId: string | null = null;
  form!: FormGroup; showDel = false; delId: string | null = null;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void { this.initForm(); this.load(); }

  initForm(): void {
    this.form = this.fb.group({
      clientName: ['', Validators.required], clientTitle: [''],
      content: ['', Validators.required], rating: [5], isActive: [true],
    });
  }

  load(): void { this.admin.getTestimonials().subscribe({ next: (t) => { this.items = t || []; this.loading = false; }, error: () => { this.loading = false; } }); }

  openCreate(): void { this.editingId = null; this.form.reset({ rating: 5, isActive: true }); this.editing = true; }
  openEdit(t: Testimonial): void { this.editingId = t._id!; this.form.patchValue(t); this.editing = true; }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const obs$ = this.editingId ? this.admin.updateTestimonial(this.editingId, this.form.value) : this.admin.createTestimonial(this.form.value);
    obs$.subscribe({ next: () => { this.toast.success('Saved'); this.editing = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') });
  }

  cancel(): void { this.editing = false; }
  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void { if (!this.delId) return; this.admin.deleteTestimonial(this.delId).subscribe({ next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') }); }
}
