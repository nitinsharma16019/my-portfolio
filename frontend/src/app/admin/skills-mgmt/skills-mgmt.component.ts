import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { SkillCategory } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-skills-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogComponent, LoaderComponent],
  template: `
    <div class="admin-page">
      <div class="page-header"><div><h2 class="page-title">Skills</h2><p class="page-subtitle">Manage skill categories.</p></div>
        @if (!editing) { <button class="btn-primary-custom" (click)="openCreate()"><i class="bi bi-plus-lg"></i> Add Category</button> }
      </div>
      @if (editing) {
        <div class="admin-card">
          <h5>{{ editingId ? 'Edit' : 'Create' }} Skill Category</h5>
          <form [formGroup]="form" novalidate>
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label">Category Name *</label><input class="form-control" formControlName="name" /></div>
              <div class="col-md-6"><label class="form-label">Icon</label><input class="form-control" formControlName="icon" /></div>
              <div class="col-12">
                <label class="form-label">Skills</label>
                <div class="tech-input-row">
                  <input class="form-control" #skillInput placeholder="Add skill and press Enter" (keydown.enter)="$event.preventDefault(); addSkill(skillInput.value); skillInput.value=''" />
                  <button type="button" class="btn btn-sm btn-outline-primary" (click)="addSkill(skillInput.value); skillInput.value=''">Add</button>
                </div>
                <div class="tech-tags">
                  @for (s of skillsArray.controls; track $index; let i = $index) {
                    <span class="tech-tag">{{ s.get('name')?.value }} <button type="button" (click)="removeSkill(i)">&times;</button></span>
                  }
                </div>
              </div>
              <div class="col-12 d-flex gap-2">
                <button type="button" class="btn-primary-custom" (click)="save()"><i class="bi bi-check-lg"></i> Save</button>
                <button type="button" class="btn-outline-custom" (click)="cancel()">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      }
      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else if (!editing) {
        <div class="row g-4">
          @for (cat of categories; track cat._id) {
            <div class="col-md-6">
              <div class="item-card">
                <div class="item-header"><h5 class="m-0"><i [class]="cat.icon" class="me-2"></i>{{ cat.name }}</h5>
                  <div class="item-actions">
                    <button class="btn btn-sm btn-outline-primary" (click)="openEdit(cat)"><i class="bi bi-pencil-fill"></i></button>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDel(cat._id!)"><i class="bi bi-trash-fill"></i></button>
                  </div>
                </div>
                <div class="tech-tags mt-2">@for (s of cat.skills; track s.name) { <span class="tech-badge">{{ s.name }}</span> }</div>
              </div>
            </div>
          }
        </div>
      }
    </div>
    <app-confirm-dialog [show]="showDel" title="Delete Category" message="Delete this skill category?" (confirmed)="doDelete()" (cancelled)="showDel=false" />
  `,
  styles: [`@import 'variables'; @import 'mixins';
    .admin-page { padding-top: 0.5rem; }
    .page-header { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:1rem; margin-bottom:2rem; }
    .page-title { font-size:1.75rem; font-weight:800; margin-bottom:0.25rem; }
    .page-subtitle { color:var(--text-secondary); margin:0; }
    .item-card { background:var(--card-bg); border:1px solid var(--border-color); border-radius:12px; padding:1.5rem; }
    .item-header { display:flex; justify-content:space-between; align-items:center; }
    .item-actions { display:flex; gap:0.5rem; }
    .tech-input-row { display:flex; gap:0.5rem; margin-bottom:0.75rem; }
    .tech-tags { display:flex; flex-wrap:wrap; gap:0.375rem; }
    .tech-tag { display:inline-flex; align-items:center; gap:0.375rem; padding:0.25rem 0.75rem; background:rgba(108,60,225,0.1); color:#8B5CF6; border:1px solid rgba(108,60,225,0.2); border-radius:20px; font-size:0.8rem; font-weight:500;
      button { background:none; border:none; color:#EF4444; cursor:pointer; font-size:1rem; padding:0; } }`],
})
export class SkillsMgmtComponent implements OnInit {
  categories: SkillCategory[] = [];
  loading = true; editing = false; editingId: string | null = null;
  form!: FormGroup; showDel = false; delId: string | null = null;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void { this.initForm(); this.load(); }

  initForm(): void {
    this.form = this.fb.group({ name: ['', Validators.required], icon: ['bi bi-cpu-fill'], skills: this.fb.array([]) });
  }

  get skillsArray(): FormArray { return this.form.get('skills') as FormArray; }

  load(): void { this.admin.getSkills().subscribe({ next: (s) => { this.categories = s || []; this.loading = false; }, error: () => { this.loading = false; } }); }

  addSkill(name: string): void { if (name.trim()) this.skillsArray.push(this.fb.group({ name: name.trim() })); }
  removeSkill(i: number): void { this.skillsArray.removeAt(i); }

  openCreate(): void { this.editingId = null; this.form.reset({ name: '', icon: 'bi bi-cpu-fill' }); this.skillsArray.clear(); this.editing = true; }
  openEdit(cat: SkillCategory): void {
    this.editingId = cat._id!; this.form.patchValue({ name: cat.name, icon: cat.icon }); this.skillsArray.clear();
    cat.skills?.forEach((s) => this.skillsArray.push(this.fb.group({ name: s.name }))); this.editing = true;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const obs$ = this.editingId ? this.admin.updateSkill(this.editingId, this.form.value) : this.admin.createSkill(this.form.value);
    obs$.subscribe({ next: () => { this.toast.success('Saved'); this.editing = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') });
  }

  cancel(): void { this.editing = false; }
  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void { if (!this.delId) return; this.admin.deleteSkill(this.delId).subscribe({ next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); }, error: (e) => this.toast.error(e.error?.message || 'Failed') }); }
}
