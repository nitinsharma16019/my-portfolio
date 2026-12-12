import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { DashboardStats } from '../../core/models';

interface StatCard { icon: string; label: string; key: string; color: string; route: string; }
interface Segment { key: string; label: string; value: number; color: string; dash: string; offset: number; }
interface TrendPoint { label: string; count: number; height: number; }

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
  loadError = false;
  greeting = '';
  adminName = '';
  today = new Date();

  statCards: StatCard[] = [
    { icon: 'bi bi-folder2-open', label: 'Projects', key: 'projects', color: '#7C5CFF', route: '/admin/projects' },
    { icon: 'bi bi-gear', label: 'Services', key: 'services', color: '#22D3EE', route: '/admin/services' },
    { icon: 'bi bi-cpu', label: 'Skill Categories', key: 'skills', color: '#22C55E', route: '/admin/skills' },
    { icon: 'bi bi-briefcase', label: 'Experience', key: 'experience', color: '#F59E0B', route: '/admin/experience' },
    { icon: 'bi bi-chat-quote', label: 'Testimonials', key: 'testimonials', color: '#EC4899', route: '/admin/testimonials' },
    { icon: 'bi bi-inbox', label: 'Total Inquiries', key: 'inquiriesTotal', color: '#38BDF8', route: '/admin/inquiries' },
  ];

  readonly statusMeta = [
    { key: 'new', label: 'New', color: '#38BDF8' },
    { key: 'contacted', label: 'Contacted', color: '#F59E0B' },
    { key: 'in_progress', label: 'In Progress', color: '#7C5CFF' },
    { key: 'completed', label: 'Completed', color: '#22C55E' },
    { key: 'archived', label: 'Archived', color: '#6B7285' },
  ];

  quickActions = [
    { icon: 'bi bi-plus-lg', label: 'Add project', route: '/admin/projects' },
    { icon: 'bi bi-inbox', label: 'Review inquiries', route: '/admin/inquiries' },
    { icon: 'bi bi-stars', label: 'Edit hero', route: '/admin/hero' },
    { icon: 'bi bi-person-badge', label: 'Update profile', route: '/admin/profile' },
  ];

  segments: Segment[] = [];
  trend: TrendPoint[] = [];
  trendTotal = 0;
  contentBars: { label: string; value: number; pct: number; color: string }[] = [];

  /** Donut geometry */
  readonly radius = 52;
  readonly circumference = 2 * Math.PI * 52;

  constructor(private adminService: AdminService, private authService: AuthService) {}

  ngOnInit(): void {
    const hour = new Date().getHours();
    this.greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    this.adminName = (this.authService.getAdmin()?.name || 'Admin').split(' ')[0];
    this.load();
  }

  load(): void {
    this.loading = true;
    this.loadError = false;
    this.adminService.getStats().subscribe({
      next: (s) => {
        this.stats = s;
        this.buildCharts();
        this.loading = false;
      },
      error: () => { this.loading = false; this.loadError = true; },
    });
  }

  getStatValue(key: string): number {
    if (!this.stats) return 0;
    if (key === 'inquiriesTotal') return this.stats.inquiries?.total || 0;
    return (this.stats as any)[key] || 0;
  }

  statusCount(key: string): number {
    return (this.stats?.inquiries as any)?.[key] || 0;
  }

  get inquiryTotal(): number { return this.stats?.inquiries?.total || 0; }

  get openInquiries(): number {
    return this.statusCount('new') + this.statusCount('contacted') + this.statusCount('in_progress');
  }

  get conversionRate(): number {
    const total = this.inquiryTotal;
    return total ? Math.round((this.statusCount('completed') / total) * 100) : 0;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  statusLabel(status: string): string {
    return this.statusMeta.find((s) => s.key === status)?.label || status;
  }

  initials(name: string): string {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  private buildCharts(): void {
    // Donut: inquiry pipeline by status
    const total = this.inquiryTotal;
    let offset = 0;
    this.segments = this.statusMeta.map((m) => {
      const value = this.statusCount(m.key);
      const len = total ? (value / total) * this.circumference : 0;
      const seg: Segment = { ...m, value, dash: `${len} ${this.circumference - len}`, offset: -offset };
      offset += len;
      return seg;
    });

    // Bars: inquiries per month (from the API, or derived from recent inquiries on older backends)
    const raw = this.stats?.inquiryTrend?.length ? this.stats.inquiryTrend : this.deriveTrend();
    const max = Math.max(1, ...raw.map((r) => r.count));
    this.trendTotal = raw.reduce((n, r) => n + r.count, 0);
    this.trend = raw.map((r) => {
      const [y, m] = r.month.split('-').map(Number);
      const label = new Date(y, (m || 1) - 1, 1).toLocaleDateString('en-US', { month: 'short' });
      return { label, count: r.count, height: Math.max(4, Math.round((r.count / max) * 100)) };
    });

    // Content overview bars
    const content = this.statCards.filter((c) => c.key !== 'inquiriesTotal');
    const cmax = Math.max(1, ...content.map((c) => this.getStatValue(c.key)));
    this.contentBars = content.map((c) => {
      const value = this.getStatValue(c.key);
      return { label: c.label, value, pct: Math.round((value / cmax) * 100), color: c.color };
    });
  }

  private deriveTrend(): { month: string; count: number }[] {
    const out: { month: string; count: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      out.push({ month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, count: 0 });
    }
    (this.stats?.recentInquiries || []).forEach((inq) => {
      const d = new Date(inq.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const hit = out.find((o) => o.month === key);
      if (hit) hit.count++;
    });
    return out;
  }
}
