import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Experience } from '../../../../core/models';

@Component({
  selector: 'app-experience-timeline',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './experience-timeline.component.html',
  styleUrl: './experience-timeline.component.scss',
})
export class ExperienceTimelineComponent implements OnInit {
  experiences: Experience[] = [];
  loading = true;
  active = 0;
  /** Changes on every switch so the panel entrance animation replays. */
  renderKey = 0;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getExperience().subscribe({
      next: (e) => {
        this.experiences = e || [];
        // Open on the current role if there is one
        const cur = this.experiences.findIndex((x) => x.isCurrent);
        this.active = cur > -1 ? cur : 0;
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
  }

  get current(): Experience | null {
    return this.experiences[this.active] || null;
  }

  get companyCount(): number {
    return new Set(this.experiences.map((e) => (e.company || '').trim().toLowerCase())).size;
  }

  get totalYears(): number {
    if (!this.experiences.length) return 0;
    const earliest = Math.min(...this.experiences.map((e) => new Date(e.startDate).getTime()).filter((t) => !isNaN(t)));
    return Math.max(1, Math.floor((Date.now() - earliest) / (365.25 * 24 * 3600 * 1000)));
  }

  select(index: number): void {
    if (index === this.active) return;
    this.active = index;
    this.renderKey++;
  }

  onRailKey(event: KeyboardEvent): void {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key) || !this.experiences.length) return;
    event.preventDefault();
    const last = this.experiences.length - 1;
    let next = this.active;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = this.active === last ? 0 : this.active + 1;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = this.active === 0 ? last : this.active - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    this.select(next);
    setTimeout(() => document.getElementById('xp-tab-' + next)?.focus());
  }

  initials(company: string): string {
    const words = (company || '?').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/)
      .filter((w) => w && !/^(pvt|ltd|inc|llc|private|limited|technologies|consulting|labs?)$/i.test(w));
    return ((words[0]?.[0] || company?.[0] || '?') + (words[1]?.[0] || '')).toUpperCase();
  }

  year(date: string | null): string {
    if (!date) return 'Now';
    const d = new Date(date);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  duration(exp: Experience): string {
    const start = new Date(exp.startDate);
    const end = exp.isCurrent || !exp.endDate ? new Date() : new Date(exp.endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '';
    let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
    months = Math.max(1, months);
    const y = Math.floor(months / 12);
    const m = months % 12;
    const parts: string[] = [];
    if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
    if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
    return parts.join(' ');
  }

  formatDate(date: string | null): string {
    if (!date) return 'Present';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
}
