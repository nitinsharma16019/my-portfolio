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

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getExperience().subscribe({
      next: (e) => { this.experiences = e || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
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
