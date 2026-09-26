import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-hero-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  template: `
    <div class="admin-page">
      <h2 class="page-title">Hero Section</h2>
      <p class="page-subtitle">Customize the hero area visitors see first.</p>
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        <div class="admin-card mt-4">
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <!-- Hero Image -->
              <div class="col-12">
                <label class="form-label fw-bold">Hero Image</label>
                <div class="d-flex align-items-start gap-4">
                  <div class="hero-preview">
                    @if (imagePreview) {
                      <img [src]="imagePreview" alt="Hero" />
                    } @else {
                      <div class="hero-placeholder"><i class="bi bi-image"></i></div>
                    }
                  </div>
                  <div class="d-flex flex-column gap-2">
                    <label class="upload-btn">
                      <i class="bi bi-cloud-upload"></i> {{ imagePreview ? 'Change Image' : 'Upload Image' }}
                      <input type="file" accept="image/*" hidden (change)="onImageSelect($event)" />
                    </label>
                    @if (imagePreview) {
                      <button type="button" class="btn btn-sm btn-outline-danger" (click)="removeImage()">
                        <i class="bi bi-trash"></i> Remove
                      </button>
                    }
                    @if (uploading) { <span class="text-muted small"><i class="bi bi-arrow-repeat spin"></i> Uploading...</span> }
                    <small class="text-muted">Recommended: 600×600px or higher</small>
                  </div>
                </div>
              </div>

              <div class="col-12"><label class="form-label">Heading *</label><input class="form-control" formControlName="heading" /></div>
              <div class="col-md-6"><label class="form-label">Subheading</label><input class="form-control" formControlName="subheading" /></div>
              <div class="col-md-6">
                <label class="form-label">Active</label>
                <div class="form-check form-switch mt-2">
                  <input class="form-check-input" type="checkbox" formControlName="isActive" />
                </div>
              </div>
              <div class="col-12"><label class="form-label">Description</label><textarea class="form-control" formControlName="description" rows="4"></textarea></div>
              <div class="col-md-6"><label class="form-label">Primary CTA Text</label><input class="form-control" formControlName="primaryCtaText" /></div>
              <div class="col-md-6"><label class="form-label">Primary CTA Link</label><input class="form-control" formControlName="primaryCtaLink" /></div>
              <div class="col-md-6"><label class="form-label">Secondary CTA Text</label><input class="form-control" formControlName="secondaryCtaText" /></div>
              <div class="col-md-6"><label class="form-label">Secondary CTA Link</label><input class="form-control" formControlName="secondaryCtaLink" /></div>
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
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }

    .hero-preview {
      width: 160px; height: 120px; border-radius: 12px; overflow: hidden;
      border: 3px solid var(--border-color); flex-shrink: 0;
      background: var(--bg-secondary);
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .hero-placeholder {
      width: 100%; height: 100%;
      display: flex; align-items: center; justify-content: center;
      i { font-size: 2.5rem; color: var(--text-muted); }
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
export class HeroMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;
  uploading = false;
  imagePreview = '';
  imageData: { url: string; publicId: string } | null = null;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      heading: ['', Validators.required], subheading: [''], description: [''], isActive: [true],
      primaryCtaText: [''], primaryCtaLink: [''], secondaryCtaText: [''], secondaryCtaLink: [''],
    });
    this.admin.getHero().subscribe({
      next: (h: any) => {
        if (h) {
          this.form.patchValue({
            heading: h.heading, subheading: h.subheading, description: h.description, isActive: h.isActive,
            primaryCtaText: h.primaryCta?.text, primaryCtaLink: h.primaryCta?.link,
            secondaryCtaText: h.secondaryCta?.text, secondaryCtaLink: h.secondaryCta?.link,
          });
          if (h.heroImage?.url) {
            this.imagePreview = h.heroImage.url;
            this.imageData = { url: h.heroImage.url, publicId: h.heroImage.publicId || '' };
          }
        }
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  onImageSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploading = true;
    this.admin.uploadMedia(file, 'portfolio/hero').subscribe({
      next: (res) => {
        this.imagePreview = res.data.url;
        this.imageData = { url: res.data.url, publicId: res.data.publicId || '' };
        this.uploading = false;
        this.toast.success('Image uploaded');
      },
      error: () => { this.uploading = false; this.toast.error('Upload failed'); }
    });
  }

  removeImage(): void { this.imagePreview = ''; this.imageData = null; }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.value;
    const data: any = {
      heading: v.heading, subheading: v.subheading, description: v.description, isActive: v.isActive,
      primaryCta: { text: v.primaryCtaText, link: v.primaryCtaLink },
      secondaryCta: { text: v.secondaryCtaText, link: v.secondaryCtaLink },
      heroImage: this.imageData || { url: '', publicId: '' },
    };
    this.admin.updateHero(data).subscribe({
      next: () => { this.toast.success('Hero updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
