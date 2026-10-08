import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-about-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './about-mgmt.component.html',
  styleUrl: './about-mgmt.component.scss',
})
export class AboutMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;
  uploading = false;

  imagePreview: string = '';
  imageData: { url: string; publicId: string } | null = null;
  imageDirty = false;

  private readonly MAX_SIZE = 10 * 1024 * 1024; // matches backend limit
  private readonly ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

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

  openFilePicker(): void {
    this.fileInput?.nativeElement.click();
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Reset so selecting the same file again still fires (change)
    input.value = '';
    if (!file) return;

    if (!this.ALLOWED.includes(file.type)) {
      this.toast.error('Please choose a JPG, PNG, WEBP or GIF image.');
      return;
    }
    if (file.size > this.MAX_SIZE) {
      this.toast.error('Image is larger than 10 MB. Please choose a smaller one.');
      return;
    }

    // Instant local preview while the upload runs
    const previousPreview = this.imagePreview;
    const localUrl = URL.createObjectURL(file);
    this.imagePreview = localUrl;
    this.uploading = true;

    this.admin.uploadMedia(file, 'portfolio/about').subscribe({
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
        this.toast.error(
          err?.status === 0
            ? 'Server unreachable (it may be waking up). Please try again in a minute.'
            : err?.error?.message || 'Upload failed'
        );
      },
    });
  }

  removeImage(): void {
    this.imagePreview = '';
    this.imageData = null;
    this.imageDirty = true;
  }

  save(): void {
    this.saving = true;
    const data: any = { ...this.form.value };
    data.profileImage = this.imageData || { url: '', publicId: '' };
    this.admin.updateAbout(data).subscribe({
      next: () => { this.toast.success('About updated'); this.saving = false; this.imageDirty = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
