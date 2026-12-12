import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ContactInfo, Profile } from '../../../../core/models';

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ScrollAnimateDirective],
  templateUrl: './contact-section.component.html',
  styleUrl: './contact-section.component.scss',
})
export class ContactSectionComponent implements OnInit {
  contactForm!: FormGroup;
  contactInfo: ContactInfo | null = null;
  profile: Profile | null = null;
  submitting = false;
  submitted = false;

  projectTypes = ['Web Application', 'Mobile App', 'CRM', 'Admin Dashboard', 'API Development', 'E-Commerce', 'Real-Time App', 'Other'];
  budgetRanges = ['Under $1,000', '$1,000 - $5,000', '$5,000 - $10,000', '$10,000 - $25,000', '$25,000+', 'Not Sure'];

  constructor(
    private fb: FormBuilder,
    private portfolioService: PortfolioService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      projectType: [''],
      budgetRange: [''],
      message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    });

    this.portfolioService.getContactInfo().subscribe((c) => (this.contactInfo = c));
    this.portfolioService.getProfile().subscribe((p) => (this.profile = p));
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.portfolioService.submitInquiry(this.contactForm.value).subscribe({
      next: () => {
        this.toast.success('Thank you! Your message has been sent successfully.');
        this.submitted = true;
        this.submitting = false;
        this.contactForm.reset();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Failed to send message. Please try again.');
        this.submitting = false;
      },
    });
  }

  /** Chip selector for optional fields — clicking the selected chip clears it. */
  pick(control: 'projectType' | 'budgetRange', value: string): void {
    const c = this.contactForm.get(control);
    c?.setValue(c.value === value ? '' : value);
    c?.markAsDirty();
  }

  get f() { return this.contactForm.controls; }
}
