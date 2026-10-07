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
      <p class="page-subtitle">Update your about me content & profile image.</p>
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        <div class="admin-card mt-4">
          <form [formGroup]="form" novalidate>
            <div class="row g-3">

              <!-- Profile Image Upload -->
              <div class="col-12">
  <label class="form-label fw-bold">Profile Image</label>

  <div class="d-flex align-items-start gap-4">

    <!-- Preview -->
    <div class="profile-preview">
      @if (imagePreview) {
        <img [src]="imagePreview" alt="Profile" />
      } @else {
        <div class="profile-placeholder">
          <i class="bi bi-person-fill"></i>
        </div>
      }
    </div>

    <!-- Upload Controls -->
    <div class="d-flex flex-column gap-2">

      <!-- Upload Button -->
      <button
        type="button"
        class="upload-btn"
        (click)="photoInput.click()"
        [disabled]="uploading"
      >
        <i class="bi bi-cloud-upload"></i>
        {{ imagePreview ? 'Change Photo' : 'Upload Photo' }}
      </button>

      <!-- Actual file input -->
      <input
        #photoInput
        type="file"
        accept="image/*"
        hidden
        (change)="onImageSelect($event)"
      />

      @if (imagePreview) {
        <button
          type="button"
          class="btn btn-sm btn-outline-danger"
          (click)="removeImage()"
        >
          <i class="bi bi-trash"></i>
          Remove
        </button>
      }

      @if (uploading) {
        <span class="text-muted small">
          <i class="bi bi-arrow-repeat spin"></i>
          Uploading...
        </span>
      }

      <small class="text-muted">
        Recommended: 500×500px, JPG/PNG
      </small>

    </div>
  </div>
</div>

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
    .page-subtitle { color: var(--text-secondary); }

    .profile-preview {
      width: 140px; height: 140px; border-radius: 16px; overflow: hidden;
      border: 3px solid var(--border-color); flex-shrink: 0;
      background: var(--bg-secondary);
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .profile-placeholder {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      i { font-size: 3.5rem; color: var(--text-muted); }
    }

    .upload-btn {
      display: inline-flex; align-items: center; gap: 0.5rem;
      padding: 0.5rem 1rem; border: 2px dashed var(--border-color);
      border-radius: 8px; cursor: pointer; color: var(--text-secondary);
      transition: all 0.2s ease; font-size: 0.9rem;
      &:hover { border-color: #6C3CE1; color: #6C3CE1; }
    }

    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { 100% { transform: rotate(360deg); } }
  `],
})
export class AboutMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;
  uploading = false;

  imagePreview: string = '';
  imageData: { url: string; publicId: string } | null = null;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({ title: [''], description: [''] });
    this.admin.getAbout().subscribe({
      next: (a: any) => {
        if (a) {
          this.form.patchValue(a);
          if (a.profileImage?.url) {
            this.imagePreview = a.profileImage.url;
            this.imageData = { url: a.profileImage.url, publicId: a.profileImage.publicId || '' };
          }
        }
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    console.log('Selected file:', file);

    this.uploading = true;

    this.admin.uploadMedia(file, 'portfolio/about').subscribe({
      next: (res) => {
        this.imagePreview = res.data.url;

        this.imageData = {
          url: res.data.url,
          publicId: res.data.publicId || ''
        };

        this.uploading = false;

        this.toast.success('Image uploaded');
      },

      error: (error) => {
        console.error('Upload failed:', error);

        this.uploading = false;
        this.toast.error('Upload failed');
      }
    });
  }

  removeImage(): void {
    this.imagePreview = '';
    this.imageData = null;
  }

  save(): void {
    this.saving = true;
    const data: any = { ...this.form.value };
    data.profileImage = this.imageData || { url: '', publicId: '' };
    this.admin.updateAbout(data).subscribe({
      next: () => { this.toast.success('About updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
