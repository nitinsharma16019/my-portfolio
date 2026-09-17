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
        <div class="table-responsive"><table class="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead><tbody>
          @for (p of projects; track p._id) {
            <tr>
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
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }`],
})
export class ProjectsMgmtComponent implements OnInit {
  projects: Project[] = []; categories: ProjectCategory[] = [];
  loading = true; editing = false; editingId: string | null = null;
  form!: FormGroup; showDel = false; delId: string | null = null;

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

  openCreate(): void { this.editingId = null; this.form.reset({ isActive: true, isFeatured: false }); this.techArray.clear(); this.featArray.clear(); this.editing = true; }
  openEdit(p: Project): void {
    this.editingId = p._id!;
    this.form.patchValue({ ...p, category: (p.category as any)?._id || '' });
    this.techArray.clear(); this.featArray.clear();
    p.technologies?.forEach((t) => this.techArray.push(this.fb.control(t)));
    p.features?.forEach((f) => this.featArray.push(this.fb.control(f)));
    this.editing = true;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const data = { ...this.form.value, technologies: this.techArray.value, features: this.featArray.value };
    if (!data.category) delete data.category;
    const obs$ = this.editingId ? this.admin.updateProject(this.editingId, data) : this.admin.createProject(data);
    obs$.subscribe({ next: () => { this.toast.success('Saved'); this.editing = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') });
  }

  toggle(p: Project): void { this.admin.toggleProject(p._id!).subscribe({ next: () => { this.toast.success('Toggled'); this.load(); } }); }
  cancel(): void { this.editing = false; }
  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void { if (!this.delId) return; this.admin.deleteProject(this.delId).subscribe({ next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') }); }
}
