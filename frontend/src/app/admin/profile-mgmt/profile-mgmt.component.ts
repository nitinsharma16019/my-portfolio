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
      <p class="page-subtitle">Manage your personal information, photo & resume.</p>
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        <div class="admin-card mt-4">
          <form [formGroup]="form" novalidate>
            <div class="row g-3">

              <!-- Profile Image -->
              <div class="col-12">
                <label class="form-label fw-bold">Profile Photo</label>
                <div class="d-flex align-items-start gap-4">
                  <div class="avatar-preview">
                    @if (avatarPreview) {
                      <img [src]="avatarPreview" alt="Profile" />
                    } @else {
                      <div class="avatar-placeholder"><i class="bi bi-person-fill"></i></div>
                    }
                  </div>
                  <div class="d-flex flex-column gap-2">
                    <label class="upload-btn">
                      <i class="bi bi-cloud-upload"></i> {{ avatarPreview ? 'Change Photo' : 'Upload Photo' }}
                      <input type="file" accept="image/*" hidden (change)="onAvatarSelect($event)" />
                    </label>
                    @if (avatarPreview) {
                      <button type="button" class="btn btn-sm btn-outline-danger" (click)="removeAvatar()"><i class="bi bi-trash"></i> Remove</button>
                    }
                    @if (uploadingAvatar) { <span class="text-muted small"><i class="bi bi-arrow-repeat spin"></i> Uploading...</span> }
                  </div>
                </div>
              </div>

              <!-- Resume Upload -->
              <div class="col-12">
                <label class="form-label fw-bold">Resume / CV</label>
                <div class="d-flex align-items-center gap-3">
                  @if (resumeFileName) {
                    <div class="resume-info">
                      <i class="bi bi-file-earmark-pdf-fill text-danger"></i>
                      <span>{{ resumeFileName }}</span>
                      <button type="button" class="btn btn-sm btn-outline-danger ms-2" (click)="removeResume()"><i class="bi bi-x"></i></button>
                    </div>
                  }
                  <label class="upload-btn">
                    <i class="bi bi-cloud-upload"></i> {{ resumeFileName ? 'Replace' : 'Upload Resume' }}
                    <input type="file" accept=".pdf,.doc,.docx" hidden (change)="onResumeSelect($event)" />
                  </label>
                  @if (uploadingResume) { <span class="text-muted small"><i class="bi bi-arrow-repeat spin"></i> Uploading...</span> }
                </div>
              </div>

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
    .page-subtitle { color: var(--text-secondary); }

    .avatar-preview {
      width: 120px; height: 120px; border-radius: 50%; overflow: hidden;
      border: 3px solid var(--border-color); flex-shrink: 0;
      background: var(--bg-secondary);
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .avatar-placeholder {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      i { font-size: 3rem; color: var(--text-muted); }
    }
    .upload-btn {
      display: inline-flex; align-items: center; gap: 0.5rem;
      padding: 0.5rem 1rem; border: 2px dashed var(--border-color);
      border-radius: 8px; cursor: pointer; color: var(--text-secondary);
      transition: all 0.2s ease; font-size: 0.9rem;
      &:hover { border-color: #6C3CE1; color: #6C3CE1; }
    }
    .resume-info {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.5rem 1rem; border-radius: 8px;
      background: var(--bg-secondary); border: 1px solid var(--border-color);
      font-size: 0.9rem;
    }
    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { 100% { transform: rotate(360deg); } }
  `],
})
export class ProfileMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;

  // Avatar
  avatarPreview = '';
  avatarData: { url: string; publicId: string; fileName: string } | null = null;
  uploadingAvatar = false;

  // Resume
  resumeFileName = '';
  resumeData: { url: string; publicId: string; fileName: string } | null = null;
  uploadingResume = false;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required], title: ['', Validators.required],
      shortIntro: [''], email: [''], phone: [''], location: [''],
    });
    this.admin.getProfile().subscribe({
      next: (p: any) => {
        if (p) {
          this.form.patchValue(p);
          if (p.profileImage?.url) {
            this.avatarPreview = p.profileImage.url;
            this.avatarData = { url: p.profileImage.url, publicId: p.profileImage.publicId || '', fileName: p.profileImage.fileName || '' };
          }
          if (p.resumeFile?.url) {
            this.resumeFileName = p.resumeFile.fileName || 'Resume.pdf';
            this.resumeData = { url: p.resumeFile.url, publicId: p.resumeFile.publicId || '', fileName: p.resumeFile.fileName || '' };
          }
        }
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  onAvatarSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingAvatar = true;
    this.admin.uploadMedia(file, 'portfolio/profile').subscribe({
      next: (res) => {
        this.avatarPreview = res.data.url;
        this.avatarData = { url: res.data.url, publicId: res.data.publicId || '', fileName: file.name };
        this.uploadingAvatar = false;
        this.toast.success('Photo uploaded');
      },
      error: () => { this.uploadingAvatar = false; this.toast.error('Upload failed'); }
    });
  }

  removeAvatar(): void { this.avatarPreview = ''; this.avatarData = null; }

  onResumeSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingResume = true;
    this.admin.uploadMedia(file, 'portfolio/resume').subscribe({
      next: (res) => {
        this.resumeFileName = file.name;
        this.resumeData = { url: res.data.url, publicId: res.data.publicId || '', fileName: file.name };
        this.uploadingResume = false;
        this.toast.success('Resume uploaded');
      },
      error: () => { this.uploadingResume = false; this.toast.error('Upload failed'); }
    });
  }

  removeResume(): void { this.resumeFileName = ''; this.resumeData = null; }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const data: any = { ...this.form.value };
    data.profileImage = this.avatarData || { url: '', publicId: '', fileName: '' };
    data.resumeFile = this.resumeData || { url: '', publicId: '', fileName: '' };
    this.admin.updateProfile(data).subscribe({
      next: () => { this.toast.success('Profile updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
