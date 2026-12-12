import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../../core/services/toast.service';
import { Inquiry } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-inquiries',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent, LoaderComponent],
  templateUrl: './inquiries.component.html',
  styleUrl: './inquiries.component.scss',
})
export class InquiriesComponent implements OnInit {
  inquiries: Inquiry[] = [];
  loading = true;
  filterStatus = 'all';
  page = 1;
  totalPages = 1;
  total = 0;
  selectedId: string | null = null;
  newStatus = 'new';
  adminNotes = '';
  showDel = false;
  delId: string | null = null;

  statuses = [
    { value: 'all', label: 'All' },
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'archived', label: 'Archived' },
  ];

  constructor(private admin: AdminService, private toast: ToastService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    const params: any = { page: this.page, limit: 20 };
    if (this.filterStatus !== 'all') params.status = this.filterStatus;
    this.admin.getInquiries(params).subscribe({
      next: (r) => {
        this.inquiries = r?.inquiries || [];
        this.totalPages = r?.pagination?.pages || 1;
        this.total = r?.pagination?.total ?? this.inquiries.length;
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  toggleDetail(inq: Inquiry): void {
    if (this.selectedId === inq._id) { this.selectedId = null; return; }
    this.selectedId = inq._id!;
    this.newStatus = inq.status;
    this.adminNotes = inq.adminNotes || '';
  }

  updateStatus(id: string): void {
    this.admin.updateInquiry(id, { status: this.newStatus, adminNotes: this.adminNotes }).subscribe({
      next: () => { this.toast.success('Updated'); this.selectedId = null; this.load(); },
      error: (e) => this.toast.error(e.error?.message || 'Failed'),
    });
  }

  setFilter(value: string): void {
    this.filterStatus = value;
    this.page = 1;
    this.load();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.page = page;
    this.load();
  }

  statusLabel(status: string): string {
    return this.statuses.find((s) => s.value === status)?.label || status;
  }

  initials(name: string): string {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  replyLink(inq: Inquiry): string {
    const subject = encodeURIComponent(`Re: your ${inq.projectType || 'project'} inquiry`);
    return `mailto:${inq.email}?subject=${subject}`;
  }

  confirmDel(id: string): void { this.delId = id; this.showDel = true; }
  doDelete(): void {
    if (!this.delId) return;
    this.admin.deleteInquiry(this.delId).subscribe({
      next: () => { this.toast.success('Deleted'); this.showDel = false; this.load(); },
      error: (e) => this.toast.error(e.error?.message || 'Failed'),
    });
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}
