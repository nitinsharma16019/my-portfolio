import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Project, ProjectCategory } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-projects-mgmt',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  templateUrl: './projects-mgmt.component.html',
  styleUrl: './projects-mgmt.component.scss',
})
export class ProjectsMgmtComponent implements OnInit {
  projects: Project[] = []; categories: ProjectCategory[] = [];
  loading = true; editing = false; editingId: string | null = null;
  form!: FormGroup; showDel = false; delId: string | null = null;

  // Image management
  thumbnailPreview: string = '';
  thumbnailData: { url: string; publicId: string } | null = null;
  galleryImages: { url: string; publicId: string; caption: string }[] = [];
  uploadingThumbnail = false;
  uploadingGallery = false;
  uploadingCount = 0;
  search = '';

  get filteredProjects(): Project[] {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.projects;
    return this.projects.filter((p) =>
      [p.title, p.slug, p.category?.name, ...(p.technologies || [])].some((v) => (v || '').toLowerCase().includes(q))
    );
  }

  constructor(private admin: AdminService, private toast: ToastService, public fb: FormBuilder) { }

  ngOnInit(): void { this.initForm(); this.load(); this.admin.getProjectCategories().subscribe((c) => (this.categories = c || [])); }

  initForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required], slug: ['', Validators.required],
      shortDescription: [''], fullDescription: [''], problem: [''], solution: [''], myContribution: [''],
      role: [''],
      liveUrl: ['', Validators.pattern(/^$|^https?:\/\/.+/i)],
      githubUrl: ['', Validators.pattern(/^$|^https?:\/\/.+/i)],
      category: [''], isFeatured: [false], isActive: [true],
      technologies: this.fb.array([]), features: this.fb.array([]), challenges: this.fb.array([]),
    });
  }

  get techArray(): FormArray { return this.form.get('technologies') as FormArray; }
  get featArray(): FormArray { return this.form.get('features') as FormArray; }
  get challengeArray(): FormArray { return this.form.get('challenges') as FormArray; }

  addChallenge(title = '', solution = ''): void {
    this.challengeArray.push(this.fb.group({ title: [title], solution: [solution] }));
  }

  addTech(v: string): void { if (v.trim()) this.techArray.push(this.fb.control(v.trim())); }

  load(): void { this.admin.getProjects().subscribe({ next: (p) => { this.projects = p || []; this.loading = false; }, error: () => { this.loading = false; } }); }

  openCreate(): void {
    this.editingId = null;
    this.form.reset({ isActive: true, isFeatured: false, role: '', liveUrl: '', githubUrl: '' });
    this.techArray.clear(); this.featArray.clear(); this.challengeArray.clear();
    this.thumbnailPreview = ''; this.thumbnailData = null;
    this.galleryImages = [];
    this.editing = true;
  }

  openEdit(p: Project): void {
    this.editingId = p._id!;
    this.form.patchValue({ ...p, category: (p.category as any)?._id || '' });
    this.techArray.clear(); this.featArray.clear(); this.challengeArray.clear();
    p.technologies?.forEach((t) => this.techArray.push(this.fb.control(t)));
    p.features?.forEach((f) => this.featArray.push(this.fb.control(f)));
    p.challenges?.forEach((c) => this.addChallenge(c.title || '', c.solution || ''));

    // Load existing images
    const proj = p as any;
    if (proj.thumbnail?.url) {
      this.thumbnailPreview = proj.thumbnail.url;
      this.thumbnailData = { url: proj.thumbnail.url, publicId: proj.thumbnail.publicId || '' };
    } else {
      this.thumbnailPreview = ''; this.thumbnailData = null;
    }
    this.galleryImages = (proj.gallery || []).map((g: any) => ({
      url: g.url, publicId: g.publicId || '', caption: g.caption || ''
    }));
    this.editing = true;
  }

  // Thumbnail upload
  onThumbnailSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingThumbnail = true;
    this.admin.uploadMedia(file, 'portfolio/projects').subscribe({
      next: (res) => {
        this.thumbnailPreview = res.data.url;
        this.thumbnailData = { url: res.data.url, publicId: res.data.publicId || '' };
        this.uploadingThumbnail = false;
        this.toast.success('Thumbnail uploaded');
      },
      error: () => { this.uploadingThumbnail = false; this.toast.error('Upload failed'); }
    });
  }

  removeThumbnail(): void {
    this.thumbnailPreview = '';
    this.thumbnailData = null;
  }

  // Gallery upload (multiple)
  onGallerySelect(event: Event): void {
    const files = (event.target as HTMLInputElement).files;
    if (!files || files.length === 0) return;
    this.uploadingGallery = true;
    this.uploadingCount = files.length;
    let completed = 0;

    Array.from(files).forEach((file) => {
      this.admin.uploadMedia(file, 'portfolio/projects').subscribe({
        next: (res) => {
          this.galleryImages.push({ url: res.data.url, publicId: res.data.publicId || '', caption: '' });
          completed++;
          if (completed >= files.length) { this.uploadingGallery = false; this.toast.success(`${files.length} image(s) uploaded`); }
        },
        error: () => { completed++; if (completed >= files.length) this.uploadingGallery = false; }
      });
    });
    // Reset input
    (event.target as HTMLInputElement).value = '';
  }

  removeGalleryImage(index: number): void {
    this.galleryImages.splice(index, 1);
  }

  updateCaption(index: number, event: Event): void {
    this.galleryImages[index].caption = (event.target as HTMLInputElement).value;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const data: any = {
      ...this.form.value,
      technologies: this.techArray.value,
      features: (this.featArray.value as string[]).map((f) => (f || '').trim()).filter(Boolean),
      challenges: (this.challengeArray.value as { title: string; solution: string }[])
        .map((c) => ({ title: (c.title || '').trim(), solution: (c.solution || '').trim() }))
        .filter((c) => c.title || c.solution),
    };
    // "None" must clear an existing category on edit (previously it was silently kept)
    if (!data.category) data.category = null;

    // Attach images
    data.thumbnail = this.thumbnailData || { url: '', publicId: '' };
    data.gallery = this.galleryImages;

    const obs$ = this.editingId ? this.admin.updateProject(this.editingId, data) : this.admin.createProject(data);
    obs$.subscribe({ next: () => { this.toast.success('Saved'); this.editing = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') });
  }

  toggle(p: Project): void { this.admin.toggleProject(p._id!).subscribe({ next: () => { this.toast.success('Toggled'); this.load(); } }); }
  cancel(): void { this.editing = false; }
  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void { if (!this.delId) return; this.admin.deleteProject(this.delId).subscribe({ next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') }); }
}
