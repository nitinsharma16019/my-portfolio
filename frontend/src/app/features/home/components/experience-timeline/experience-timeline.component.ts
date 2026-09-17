import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Experience } from '../../../../core/models';

@Component({
  selector: 'app-experience-timeline',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective, DatePipe],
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

  formatDate(date: string | null): string {
    if (!date) return 'Present';
    return new Date(date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
}
