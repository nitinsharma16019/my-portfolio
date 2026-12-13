import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of, catchError } from 'rxjs';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';

interface Stat { icon: string; value: string; label: string; }

/**
 * Key numbers, derived only from live portfolio data.
 * Nothing is shown until the data arrives, and a stat whose source is
 * empty or unavailable is left out instead of falling back to a guess.
 */
@Component({
  selector: 'app-trust-stats',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './trust-stats.component.html',
  styleUrl: './trust-stats.component.scss',
})
export class TrustStatsComponent implements OnInit {
  stats: Stat[] = [];
  loading = true;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    forkJoin({
      experience: this.portfolioService.getExperience().pipe(catchError(() => of([]))),
      projects: this.portfolioService.getProjects().pipe(catchError(() => of([]))),
      skills: this.portfolioService.getSkills().pipe(catchError(() => of([]))),
    }).subscribe(({ experience, projects, skills }) => {
      const stats: Stat[] = [];

      const starts = (experience || []).map((e) => new Date(e.startDate).getTime()).filter((t) => !isNaN(t));
      if (starts.length) {
        const years = Math.floor((Date.now() - Math.min(...starts)) / (365.25 * 24 * 3600 * 1000));
        if (years > 0) stats.push({ icon: 'bi bi-calendar-check-fill', value: `${years}+`, label: 'Years Experience' });
      }
      if (projects?.length) {
        stats.push({ icon: 'bi bi-rocket-takeoff-fill', value: `${projects.length}`, label: 'Production Projects' });
      }
      const techCount = (skills || []).reduce((n, c) => n + (c.skills?.length || 0), 0);
      if (techCount) stats.push({ icon: 'bi bi-cpu-fill', value: `${techCount}`, label: 'Technologies' });
      const companies = new Set((experience || []).map((e) => (e.company || '').trim().toLowerCase()).filter(Boolean));
      if (companies.size) stats.push({ icon: 'bi bi-building-fill', value: `${companies.size}`, label: companies.size === 1 ? 'Company' : 'Companies' });

      this.stats = stats;
      this.loading = false;
    });
  }
}
