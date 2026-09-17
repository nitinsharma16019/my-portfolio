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
    .form-check-input:checked { background-color: #6C3CE1; border-color: #6C3CE1; }`],
})
export class HeroMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      heading: ['', Validators.required], subheading: [''], description: [''], isActive: [true],
      primaryCtaText: [''], primaryCtaLink: [''], secondaryCtaText: [''], secondaryCtaLink: [''],
    });
    this.admin.getHero().subscribe({
      next: (h) => {
        if (h) {
          this.form.patchValue({
            heading: h.heading, subheading: h.subheading, description: h.description, isActive: h.isActive,
            primaryCtaText: h.primaryCta?.text, primaryCtaLink: h.primaryCta?.link,
            secondaryCtaText: h.secondaryCta?.text, secondaryCtaLink: h.secondaryCta?.link,
          });
        }
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.value;
    const data = {
      heading: v.heading, subheading: v.subheading, description: v.description, isActive: v.isActive,
      primaryCta: { text: v.primaryCtaText, link: v.primaryCtaLink },
      secondaryCta: { text: v.secondaryCtaText, link: v.secondaryCtaLink },
    };
    this.admin.updateHero(data).subscribe({
      next: () => { this.toast.success('Hero updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
