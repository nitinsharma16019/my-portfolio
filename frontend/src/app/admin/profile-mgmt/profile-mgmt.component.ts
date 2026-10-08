import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { IMAGE_TYPES, DOC_TYPES, validateUpload, uploadErrorMessage } from '../../core/utils/upload.util';

@Component({
  selector: 'app-profile-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './profile-mgmt.component.html',
  styleUrl: './profile-mgmt.component.scss',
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
  unsaved = false;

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
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // allow re-selecting the same file
    if (!file) return;

    const problem = validateUpload(file, IMAGE_TYPES, 'image (JPG, PNG, WEBP or GIF)');
    if (problem) { this.toast.error(problem); return; }

    const previousPreview = this.avatarPreview;
    const localUrl = URL.createObjectURL(file);
    this.avatarPreview = localUrl;
    this.uploadingAvatar = true;

    this.admin.uploadMedia(file, 'portfolio/profile').subscribe({
      next: (res) => {
        URL.revokeObjectURL(localUrl);
        this.avatarPreview = res.data.url;
        this.avatarData = { url: res.data.url, publicId: res.data.publicId || '', fileName: file.name };
        this.unsaved = true;
        this.uploadingAvatar = false;
        this.toast.success('Photo uploaded. Click "Save Changes" to apply it.');
      },
      error: (err) => {
        URL.revokeObjectURL(localUrl);
        this.avatarPreview = previousPreview;
        this.uploadingAvatar = false;
        this.toast.error(uploadErrorMessage(err));
      },
    });
  }

  removeAvatar(): void { this.avatarPreview = ''; this.avatarData = null; this.unsaved = true; }

  onResumeSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const problem = validateUpload(file, DOC_TYPES, 'resume (PDF, DOC or DOCX)');
    if (problem) { this.toast.error(problem); return; }

    this.uploadingResume = true;
    this.admin.uploadMedia(file, 'portfolio/resume').subscribe({
      next: (res) => {
        this.resumeFileName = file.name;
        this.resumeData = { url: res.data.url, publicId: res.data.publicId || '', fileName: file.name };
        this.unsaved = true;
        this.uploadingResume = false;
        this.toast.success('Resume uploaded. Click "Save Changes" to apply it.');
      },
      error: (err) => {
        this.uploadingResume = false;
        this.toast.error(uploadErrorMessage(err));
      },
    });
  }

  removeResume(): void { this.resumeFileName = ''; this.resumeData = null; this.unsaved = true; }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const data: any = { ...this.form.value };
    data.profileImage = this.avatarData || { url: '', publicId: '', fileName: '' };
    data.resumeFile = this.resumeData || { url: '', publicId: '', fileName: '' };
    this.admin.updateProfile(data).subscribe({
      next: () => { this.toast.success('Profile updated'); this.saving = false; this.unsaved = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
