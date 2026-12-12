import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { IMAGE_TYPES, validateUpload, uploadErrorMessage } from '../../core/utils/upload.util';

@Component({
  selector: 'app-hero-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './hero-mgmt.component.html',
  styleUrl: './hero-mgmt.component.scss',
})
export class HeroMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;
  uploading = false;
  imagePreview = '';
  imageData: { url: string; publicId: string } | null = null;
  imageDirty = false;

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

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
          this.techHighlights = Array.isArray(h.techHighlights) ? [...h.techHighlights] : [];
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

  openFilePicker(): void {
    this.fileInput?.nativeElement.click();
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // allow re-selecting the same file
    if (!file) return;

    const problem = validateUpload(file, IMAGE_TYPES, 'image (JPG, PNG, WEBP or GIF)');
    if (problem) { this.toast.error(problem); return; }

    const previousPreview = this.imagePreview;
    const localUrl = URL.createObjectURL(file);
    this.imagePreview = localUrl;
    this.uploading = true;

    this.admin.uploadMedia(file, 'portfolio/hero').subscribe({
      next: (res) => {
        URL.revokeObjectURL(localUrl);
        this.imagePreview = res.data.url;
        this.imageData = { url: res.data.url, publicId: res.data.publicId || '' };
        this.imageDirty = true;
        this.uploading = false;
        this.toast.success('Image uploaded. Click "Save Changes" to apply it.');
      },
      error: (err) => {
        URL.revokeObjectURL(localUrl);
        this.imagePreview = previousPreview;
        this.uploading = false;
        this.toast.error(uploadErrorMessage(err));
      },
    });
  }

  removeImage(): void { this.imagePreview = ''; this.imageData = null; this.imageDirty = true; }

  // ---- Tech highlights (first item = "Core stack" chip on the site) ----
  techHighlights: string[] = [];

  addHighlight(value: string): void {
    const v = (value || '').trim();
    if (v && !this.techHighlights.some((t) => t.toLowerCase() === v.toLowerCase())) this.techHighlights.push(v);
  }

  removeHighlight(i: number): void {
    this.techHighlights.splice(i, 1);
  }

  makePrimary(i: number): void {
    if (i <= 0) return;
    const [item] = this.techHighlights.splice(i, 1);
    this.techHighlights.unshift(item);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.value;
    const data: any = {
      heading: v.heading, subheading: v.subheading, description: v.description, isActive: v.isActive,
      primaryCta: { text: v.primaryCtaText, link: v.primaryCtaLink },
      secondaryCta: { text: v.secondaryCtaText, link: v.secondaryCtaLink },
      heroImage: this.imageData || { url: '', publicId: '' },
      techHighlights: this.techHighlights,
    };
    this.admin.updateHero(data).subscribe({
      next: () => { this.toast.success('Hero updated'); this.saving = false; this.imageDirty = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
