import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../services/admin.service';
import { DashboardStats } from '../../core/models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;

  statCards = [
    { icon: 'bi bi-folder-fill', label: 'Projects', key: 'projects', color: '#6C3CE1' },
    { icon: 'bi bi-gear-fill', label: 'Services', key: 'services', color: '#0EA5E9' },
    { icon: 'bi bi-cpu-fill', label: 'Skills', key: 'skills', color: '#10B981' },
    { icon: 'bi bi-briefcase-fill', label: 'Experience', key: 'experience', color: '#F59E0B' },
    { icon: 'bi bi-chat-quote-fill', label: 'Testimonials', key: 'testimonials', color: '#EC4899' },
    { icon: 'bi bi-inbox-fill', label: 'Total Inquiries', key: 'inquiriesTotal', color: '#8B5CF6' },
  ];

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getStats().subscribe({
      next: (s) => { this.stats = s; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  getStatValue(key: string): number {
    if (!this.stats) return 0;
    if (key === 'inquiriesTotal') return this.stats.inquiries?.total || 0;
    return (this.stats as any)[key] || 0;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}
