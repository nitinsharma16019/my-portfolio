import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-trust-stats',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './trust-stats.component.html',
  styleUrl: './trust-stats.component.scss',
})
export class TrustStatsComponent implements OnInit {
  stats = [
    { icon: 'bi bi-calendar-check-fill', value: '4+', label: 'Years Experience' },
    { icon: 'bi bi-code-slash', value: '8+', label: 'Projects Delivered' },
    { icon: 'bi bi-cpu-fill', value: '20+', label: 'Technologies' },
    { icon: 'bi bi-building-fill', value: '3', label: 'Companies' },
  ];

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    // Derive stats from live data; keep the static defaults if the API is unavailable
    this.portfolioService.getProjects().subscribe({
      next: (projects) => {
        if (projects?.length) this.setStat('Projects Delivered', `${projects.length}`);
      },
      error: () => {},
    });

    this.portfolioService.getExperience().subscribe({
      next: (items) => {
        if (!items?.length) return;
        const companies = new Set(items.map((e) => e.company.trim().toLowerCase()));
        this.setStat('Companies', `${companies.size}`);

        const earliest = Math.min(...items.map((e) => new Date(e.startDate).getTime()));
        const years = Math.floor((Date.now() - earliest) / (365.25 * 24 * 3600 * 1000));
        if (years > 0) this.setStat('Years Experience', `${years}+`);
      },
      error: () => {},
    });

    this.portfolioService.getSkills().subscribe({
      next: (cats) => {
        const total = (cats || []).reduce((n, c) => n + (c.skills?.length || 0), 0);
        if (total) this.setStat('Technologies', `${total}`);
      },
      error: () => {},
    });
  }

  private setStat(label: string, value: string): void {
    this.stats = this.stats.map((s) => (s.label === label ? { ...s, value } : s));
  }
}
