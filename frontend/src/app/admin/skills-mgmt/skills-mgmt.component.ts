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
  templateUrl: './skills-mgmt.component.html',
  styleUrl: './skills-mgmt.component.scss',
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
