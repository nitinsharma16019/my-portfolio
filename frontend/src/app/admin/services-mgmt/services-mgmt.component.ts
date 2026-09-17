import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { ServiceItem } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-services-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  templateUrl: './services-mgmt.component.html',
  styleUrl: './services-mgmt.component.scss',
})
export class ServicesMgmtComponent implements OnInit {
  services: ServiceItem[] = [];
  loading = true;
  editing = false;
  form!: FormGroup;
  editingId: string | null = null;
  deleteTarget: string | null = null;
  showDeleteConfirm = false;

  constructor(private adminService: AdminService, private toast: ToastService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.loadServices();
  }

  initForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      icon: ['bi bi-gear-fill'],
      technologies: this.fb.array([]),
      isActive: [true],
    });
  }

  loadServices(): void {
    this.adminService.getServices().subscribe({
      next: (s) => { this.services = s || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  get techArray(): FormArray { return this.form.get('technologies') as FormArray; }

  addTech(value: string): void {
    if (value.trim()) {
      this.techArray.push(this.fb.control(value.trim()));
    }
  }

  removeTech(i: number): void { this.techArray.removeAt(i); }

  openCreate(): void {
    this.editingId = null;
    this.form.reset({ title: '', description: '', icon: 'bi bi-gear-fill', isActive: true });
    this.techArray.clear();
    this.editing = true;
  }

  openEdit(service: ServiceItem): void {
    this.editingId = service._id!;
    this.form.patchValue({ title: service.title, description: service.description, icon: service.icon, isActive: service.isActive });
    this.techArray.clear();
    service.technologies?.forEach((t) => this.techArray.push(this.fb.control(t)));
    this.editing = true;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const data = { ...this.form.value, technologies: this.techArray.value };

    const obs$ = this.editingId
      ? this.adminService.updateService(this.editingId, data)
      : this.adminService.createService(data);

    obs$.subscribe({
      next: () => {
        this.toast.success(this.editingId ? 'Service updated' : 'Service created');
        this.editing = false;
        this.loadServices();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save'),
    });
  }

  confirmDelete(id: string): void {
    this.deleteTarget = id;
    this.showDeleteConfirm = true;
  }

  deleteService(): void {
    if (!this.deleteTarget) return;
    this.adminService.deleteService(this.deleteTarget).subscribe({
      next: () => {
        this.toast.success('Service deleted');
        this.showDeleteConfirm = false;
        this.deleteTarget = null;
        this.loadServices();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to delete'),
    });
  }

  toggleActive(service: ServiceItem): void {
    this.adminService.toggleService(service._id!).subscribe({
      next: () => { this.toast.success('Service toggled'); this.loadServices(); },
      error: (err) => this.toast.error(err.error?.message || 'Failed to toggle'),
    });
  }

  cancel(): void { this.editing = false; }
}
