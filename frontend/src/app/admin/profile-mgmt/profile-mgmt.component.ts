import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-profile-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  template: `
    <div class="admin-page">
      <h2 class="page-title">Profile</h2>
      <p class="page-subtitle">Manage your personal information.</p>
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        <div class="admin-card mt-4">
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label">Full Name *</label><input class="form-control" formControlName="name" /></div>
              <div class="col-md-6"><label class="form-label">Professional Title *</label><input class="form-control" formControlName="title" /></div>
              <div class="col-12"><label class="form-label">Short Introduction</label><textarea class="form-control" formControlName="shortIntro" rows="3"></textarea></div>
              <div class="col-md-6"><label class="form-label">Email</label><input class="form-control" formControlName="email" type="email" /></div>
              <div class="col-md-6"><label class="form-label">Phone</label><input class="form-control" formControlName="phone" /></div>
              <div class="col-12"><label class="form-label">Location</label><input class="form-control" formControlName="location" /></div>
              <div class="col-12"><button type="button" class="btn-primary-custom" [disabled]="saving" (click)="save()"><i class="bi bi-check-lg"></i> {{ saving ? 'Saving...' : 'Save Changes' }}</button></div>
            </div>
          </form>
        </div>
      }
    </div>
  `,
  styles: [`@import 'variables'; @import 'mixins';
    .admin-page { padding-top: 0.5rem; }
    .page-title { font-size: 1.75rem; font-weight: 800; margin-bottom: 0.25rem; }
    .page-subtitle { color: var(--text-secondary); }`],
})
export class ProfileMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required], title: ['', Validators.required],
      shortIntro: [''], email: [''], phone: [''], location: [''],
    });
    this.admin.getProfile().subscribe({
      next: (p) => { if (p) this.form.patchValue(p); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    console.log("saveee", this.form.value);
    this.admin.updateProfile(this.form.value).subscribe({
      next: () => { this.toast.success('Profile updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
