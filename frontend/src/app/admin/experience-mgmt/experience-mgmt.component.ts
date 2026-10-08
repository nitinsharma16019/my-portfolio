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
  templateUrl: './experience-mgmt.component.html',
  styleUrl: './experience-mgmt.component.scss',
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
