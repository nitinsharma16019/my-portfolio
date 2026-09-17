import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-about-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  template: `
    <div class="admin-page">
      <h2 class="page-title">About Section</h2>
      <p class="page-subtitle">Update your about me content.</p>
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        <div class="admin-card mt-4">
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-12"><label class="form-label">Title</label><input class="form-control" formControlName="title" /></div>
              <div class="col-12"><label class="form-label">Description</label><textarea class="form-control" formControlName="description" rows="8" placeholder="Your bio / about me text..."></textarea></div>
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
export class AboutMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({ title: [''], description: [''] });
    this.admin.getAbout().subscribe({
      next: (a) => { if (a) this.form.patchValue(a); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  save(): void {
    this.saving = true;
    this.admin.updateAbout(this.form.value).subscribe({
      next: () => { this.toast.success('About updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
