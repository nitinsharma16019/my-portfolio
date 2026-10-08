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
  templateUrl: './testimonials-mgmt.component.html',
  styleUrl: './testimonials-mgmt.component.scss',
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
