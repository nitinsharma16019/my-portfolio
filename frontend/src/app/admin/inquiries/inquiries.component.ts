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
  template: `
    <div class="admin-page">
      <h2 class="page-title">Inquiries</h2>
      <p class="page-subtitle">Manage incoming project inquiries.</p>

      <div class="d-flex gap-2 my-3 flex-wrap">
        @for (s of statuses; track s.value) {
          <button class="btn btn-sm" [class.btn-primary]="filterStatus === s.value" [class.btn-outline-secondary]="filterStatus !== s.value" (click)="filterStatus = s.value; load()">{{ s.label }}</button>
        }
      </div>

      @if (loading) { <app-loader [fullscreen]="true" /> }
      @else {
        @if (inquiries.length === 0) {
          <p class="text-muted text-center py-4">No inquiries found.</p>
        } @else {
          @for (inq of inquiries; track inq._id) {
            <div class="admin-card mb-3">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div style="flex:1; min-width:200px;">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <strong>{{ inq.name }}</strong>
                    <span class="admin-badge" [ngClass]="inq.status">{{ inq.status }}</span>
                  </div>
                  <p class="text-muted mb-1" style="font-size:0.85rem;">{{ inq.email }} · {{ formatDate(inq.createdAt) }}</p>
                  @if (inq.projectType) { <p class="mb-1" style="font-size:0.85rem;"><strong>Project:</strong> {{ inq.projectType }} @if (inq.budgetRange) { · <strong>Budget:</strong> {{ inq.budgetRange }} }</p> }
                  <p class="mb-0" style="font-size:0.9rem;">{{ inq.message }}</p>
                  @if (selectedId === inq._id) {
                    <div class="mt-2 p-2 rounded" style="background:var(--bg-primary);">
                      <label class="form-label" style="font-size:0.8rem;">Update Status</label>
                      <select class="form-select form-select-sm mb-2" [(ngModel)]="newStatus">
                        <option value="new">New</option><option value="contacted">Contacted</option>
                        <option value="in_progress">In Progress</option><option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                      <label class="form-label" style="font-size:0.8rem;">Admin Notes</label>
                      <textarea class="form-control form-control-sm mb-2" [(ngModel)]="adminNotes" rows="2"></textarea>
                      <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-primary" (click)="updateStatus(inq._id!)">Save</button>
                        <button class="btn btn-sm btn-outline-secondary" (click)="selectedId=null">Cancel</button>
                      </div>
                    </div>
                  }
                </div>
                <div class="d-flex gap-1">
                  <button class="btn btn-sm btn-outline-primary" (click)="toggleDetail(inq)" title="Edit status"><i class="bi bi-pencil-fill"></i></button>
                  <button class="btn btn-sm btn-outline-danger" (click)="confirmDel(inq._id!)" title="Delete"><i class="bi bi-trash-fill"></i></button>
                </div>
              </div>
            </div>
          }
          @if (totalPages > 1) {
            <div class="d-flex justify-content-center gap-2 mt-3">
              <button class="btn btn-sm btn-outline-secondary" [disabled]="page <= 1" (click)="page = page - 1; load()">Prev</button>
              <span class="align-self-center" style="font-size:0.85rem;">Page {{ page }} of {{ totalPages }}</span>
              <button class="btn btn-sm btn-outline-secondary" [disabled]="page >= totalPages" (click)="page = page + 1; load()">Next</button>
            </div>
          }
        }
      }
    </div>
    <app-confirm-dialog [show]="showDel" title="Delete Inquiry" message="Delete this inquiry permanently?" (confirmed)="doDelete()" (cancelled)="showDel=false" />
  `,
  styles: [`
    .admin-page { padding-top: 0.5rem; }
    .page-title { font-size: 1.75rem; font-weight: 800; margin-bottom: 0.25rem; }
    .page-subtitle { color: var(--text-secondary); margin-bottom: 0; }
  `],
})
export class InquiriesComponent implements OnInit {
  inquiries: Inquiry[] = [];
  loading = true;
  filterStatus = 'all';
  page = 1;
  totalPages = 1;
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
