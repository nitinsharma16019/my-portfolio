import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Project, ProjectCategory } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-projects-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  template: `
    <div class="admin-page">
      <div class="page-header"><div><h2 class="page-title">Projects</h2><p class="page-subtitle">Manage your portfolio projects.</p></div>
        @if (!editing) { <button class="btn-primary-custom" (click)="openCreate()"><i class="bi bi-plus-lg"></i> Add Project</button> }
      </div>
      @if (editing) {
        <div class="admin-card">
          <h5>{{ editingId ? 'Edit' : 'Create' }} Project</h5>
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-md-8"><label class="form-label">Title *</label><input class="form-control" formControlName="title" /></div>
              <div class="col-md-4"><label class="form-label">Slug *</label><input class="form-control" formControlName="slug" /></div>
              <div class="col-12"><label class="form-label">Short Description</label><textarea class="form-control" formControlName="shortDescription" rows="2"></textarea></div>
              <div class="col-12"><label class="form-label">Full Description</label><textarea class="form-control" formControlName="fullDescription" rows="4"></textarea></div>
              <div class="col-md-6"><label class="form-label">Problem</label><textarea class="form-control" formControlName="problem" rows="3"></textarea></div>
              <div class="col-md-6"><label class="form-label">Solution</label><textarea class="form-control" formControlName="solution" rows="3"></textarea></div>
              <div class="col-12"><label class="form-label">My Contribution</label><textarea class="form-control" formControlName="myContribution" rows="2"></textarea></div>
              <div class="col-md-6"><label class="form-label">Category</label>
                <select class="form-select" formControlName="category"><option value="">None</option>
                  @for (c of categories; track c._id) { <option [value]="c._id">{{ c.name }}</option> }
                </select>
              </div>
              <div class="col-md-3"><label class="form-label">Featured</label><div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" formControlName="isFeatured" /></div></div>
              <div class="col-md-3"><label class="form-label">Active</label><div class="form-check form-switch mt-2"><input class="form-check-input" type="checkbox" formControlName="isActive" /></div></div>

              <!-- Thumbnail Upload -->
              <div class="col-12">
                <label class="form-label fw-bold">Thumbnail Image</label>
                <div class="d-flex align-items-center gap-3">
                  @if (thumbnailPreview) {
                    <div class="img-preview-box">
                      <img [src]="thumbnailPreview" alt="Thumbnail" />
                      <button type="button" class="btn-remove-img" (click)="removeThumbnail()"><i class="bi bi-x"></i></button>
                    </div>
                  }
                  <label class="upload-btn">
                    <i class="bi bi-cloud-upload"></i> {{ thumbnailPreview ? 'Change' : 'Upload' }}
                    <input type="file" accept="image/*" hidden (change)="onThumbnailSelect($event)" />
                  </label>
                  @if (uploadingThumbnail) { <span class="text-muted small">Uploading...</span> }
                </div>
              </div>

              <!-- Gallery Upload -->
              <div class="col-12">
                <label class="form-label fw-bold">Gallery Images</label>
                <div class="gallery-upload-area">
                  <div class="gallery-grid">
                    @for (img of galleryImages; track img.url; let i = $index) {
                      <div class="gallery-item">
                        <img [src]="img.url" [alt]="'Gallery ' + (i+1)" />
                        <input class="form-control form-control-sm mt-1" [value]="img.caption" placeholder="Caption (optional)" (input)="updateCaption(i, $event)" />
                        <button type="button" class="btn-remove-gallery" (click)="removeGalleryImage(i)"><i class="bi bi-trash"></i></button>
                      </div>
                    }
                    <label class="gallery-add-btn">
                      <i class="bi bi-plus-lg"></i>
                      <span>Add Images</span>
                      <input type="file" accept="image/*" multiple hidden (change)="onGallerySelect($event)" />
                    </label>
                  </div>
                  @if (uploadingGallery) { <div class="mt-2 text-muted small"><i class="bi bi-arrow-repeat spin"></i> Uploading {{ uploadingCount }} image(s)...</div> }
                </div>
              </div>

              <div class="col-12">
                <label class="form-label">Technologies</label>
                <div class="d-flex gap-2 mb-2"><input class="form-control" #techIn placeholder="Add tech" (keydown.enter)="$event.preventDefault(); addTech(techIn.value); techIn.value=''" /><button type="button" class="btn btn-sm btn-outline-primary" (click)="addTech(techIn.value); techIn.value=''">Add</button></div>
                <div class="d-flex flex-wrap gap-1">@for (t of techArray.controls; track $index; let i=$index) { <span class="badge bg-primary">{{ t.value }} <button type="button" class="btn-close btn-close-white ms-1" style="font-size:0.5rem" (click)="techArray.removeAt(i)"></button></span> }</div>
              </div>
              <div class="col-12">
                <label class="form-label">Features</label>
                @for (f of featArray.controls; track $index; let i=$index) {
                  <div class="d-flex gap-2 mb-2"><input class="form-control form-control-sm" [formControl]="$any(f)" /><button type="button" class="btn btn-sm btn-outline-danger" (click)="featArray.removeAt(i)"><i class="bi bi-x"></i></button></div>
                }
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="featArray.push(fb.control(''))"><i class="bi bi-plus"></i> Add Feature</button>
              </div>
              <div class="col-12 d-flex gap-2 mt-2">
                <button type="button" class="btn-primary-custom" (click)="save()"><i class="bi bi-check-lg"></i> Save</button>
                <button type="button" class="btn-outline-custom" (click)="cancel()">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      }
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else if (!editing) {
        <div class="table-responsive"><table class="admin-table"><thead><tr><th>Image</th><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead><tbody>
          @for (p of projects; track p._id) {
            <tr>
              <td>
                @if (p.thumbnail?.url) { <img [src]="p.thumbnail.url" class="table-thumb" /> }
                @else { <div class="table-thumb-placeholder"><i class="bi bi-image"></i></div> }
              </td>
              <td><strong>{{ p.title }}</strong></td>
              <td>{{ p.category?.name || '—' }}</td>
              <td><span class="admin-badge" [ngClass]="p.isActive ? 'active' : 'inactive'">{{ p.isActive ? 'Active' : 'Inactive' }}</span></td>
              <td>@if (p.isFeatured) { <i class="bi bi-star-fill text-warning"></i> }</td>
              <td class="d-flex gap-1">
                <button class="btn btn-sm btn-outline-primary" (click)="openEdit(p)"><i class="bi bi-pencil-fill"></i></button>
                <button class="btn btn-sm btn-outline-warning" (click)="toggle(p)"><i class="bi" [class.bi-eye-fill]="p.isActive" [class.bi-eye-slash-fill]="!p.isActive"></i></button>
                <button class="btn btn-sm btn-outline-danger" (click)="confirmDel(p._id!)"><i class="bi bi-trash-fill"></i></button>
              </td>
            </tr>
          }
        </tbody></table></div>
      }
    </div>
    <app-confirm-dialog [show]="showDel" title="Delete Project" message="Delete this project permanently?" (confirmed)="doDelete()" (cancelled)="showDel=false" />
  `,
  styles: [`@import 'variables'; @import 'mixins';
    .admin-page { padding-top: 0.5rem; }
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; margin-bottom:2rem; }
    .page-title { font-size:1.75rem; font-weight:800; margin-bottom:0.25rem; }
    .page-subtitle { color:var(--text-secondary); margin:0; }
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }

    .img-preview-box {
      position: relative; width: 120px; height: 80px; border-radius: 8px; overflow: hidden;
      border: 2px solid var(--border-color);
      img { width: 100%; height: 100%; object-fit: cover; }
    }
    .btn-remove-img {
      position: absolute; top: 2px; right: 2px;
      width: 22px; height: 22px; border-radius: 50%;
      background: rgba(220,53,69,0.9); color: #fff; border: none;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; cursor: pointer;
    }

    .upload-btn {
      display: inline-flex; align-items: center; gap: 0.5rem;
      padding: 0.5rem 1rem; border: 2px dashed var(--border-color);
      border-radius: 8px; cursor: pointer; color: var(--text-secondary);
      transition: all 0.2s ease; font-size: 0.9rem;
      &:hover { border-color: #6C3CE1; color: #6C3CE1; }
    }

    .gallery-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px;
    }
    .gallery-item {
      position: relative; border-radius: 8px; overflow: hidden;
      border: 2px solid var(--border-color); background: var(--bg-secondary);
      img { width: 100%; height: 90px; object-fit: cover; }
    }
    .btn-remove-gallery {
      position: absolute; top: 4px; right: 4px;
      width: 24px; height: 24px; border-radius: 50%;
      background: rgba(220,53,69,0.9); color: #fff; border: none;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.7rem; cursor: pointer;
    }
    .gallery-add-btn {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 120px; border: 2px dashed var(--border-color);
      border-radius: 8px; cursor: pointer; color: var(--text-muted);
      transition: all 0.2s ease; gap: 0.5rem;
      i { font-size: 1.5rem; }
      span { font-size: 0.8rem; }
      &:hover { border-color: #6C3CE1; color: #6C3CE1; }
    }

    .table-thumb { width: 60px; height: 40px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-color); }
    .table-thumb-placeholder { width: 60px; height: 40px; border-radius: 6px; background: var(--bg-secondary); display: flex; align-items: center; justify-content: center; color: var(--text-muted); }

    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { 100% { transform: rotate(360deg); } }
  `],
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

  constructor(private admin: AdminService, private toast: ToastService, public fb: FormBuilder) { }

  ngOnInit(): void { this.initForm(); this.load(); this.admin.getProjectCategories().subscribe((c) => (this.categories = c || [])); }

  initForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required], slug: ['', Validators.required],
      shortDescription: [''], fullDescription: [''], problem: [''], solution: [''], myContribution: [''],
      category: [''], isFeatured: [false], isActive: [true],
      technologies: this.fb.array([]), features: this.fb.array([]),
    });
  }

  get techArray(): FormArray { return this.form.get('technologies') as FormArray; }
  get featArray(): FormArray { return this.form.get('features') as FormArray; }

  addTech(v: string): void { if (v.trim()) this.techArray.push(this.fb.control(v.trim())); }

  load(): void { this.admin.getProjects().subscribe({ next: (p) => { this.projects = p || []; this.loading = false; }, error: () => { this.loading = false; } }); }

  openCreate(): void {
    this.editingId = null;
    this.form.reset({ isActive: true, isFeatured: false });
    this.techArray.clear(); this.featArray.clear();
    this.thumbnailPreview = ''; this.thumbnailData = null;
    this.galleryImages = [];
    this.editing = true;
  }

  openEdit(p: Project): void {
    this.editingId = p._id!;
    this.form.patchValue({ ...p, category: (p.category as any)?._id || '' });
    this.techArray.clear(); this.featArray.clear();
    p.technologies?.forEach((t) => this.techArray.push(this.fb.control(t)));
    p.features?.forEach((f) => this.featArray.push(this.fb.control(f)));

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
    const data: any = { ...this.form.value, technologies: this.techArray.value, features: this.featArray.value };
    if (!data.category) delete data.category;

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
