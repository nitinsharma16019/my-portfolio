import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-contact-mgmt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoaderComponent],
  templateUrl: './contact-mgmt.component.html',
  styleUrl: './contact-mgmt.component.scss',
})
export class ContactMgmtComponent implements OnInit {
  form!: FormGroup;
  loading = true;
  saving = false;

  constructor(private admin: AdminService, private toast: ToastService, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.form = this.fb.group({ email: [''], phone: [''], location: [''], availabilityStatus: [''] });
    this.admin.getContactInfo().subscribe({
      next: (c) => { if (c) this.form.patchValue(c); this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  save(): void {
    this.saving = true;
    this.admin.updateContactInfo(this.form.value).subscribe({
      next: () => { this.toast.success('Contact info updated'); this.saving = false; },
      error: (e) => { this.toast.error(e.error?.message || 'Failed'); this.saving = false; },
    });
  }
}
