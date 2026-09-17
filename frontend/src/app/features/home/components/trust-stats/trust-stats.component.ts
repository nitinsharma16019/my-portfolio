import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-trust-stats',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  template: `
    <section class="trust-stats" id="stats">
      <div class="container">
        <div class="row g-4">
          @for (stat of stats; track stat.label; let i = $index) {
            <div class="col-6 col-md-3" appScrollAnimate>
              <div class="stat-card" [class]="'animate-delay-' + (i + 1)">
                <div class="stat-icon"><i [class]="stat.icon"></i></div>
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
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
    // Stats are derived from resume data — already accurate
  }
}
