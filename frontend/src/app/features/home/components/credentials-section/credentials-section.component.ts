import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Credential } from '../../../../core/models';

/** Education, certifications and achievements — hidden until there's at least one active entry. */
@Component({
  selector: 'app-credentials-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './credentials-section.component.html',
  styleUrl: './credentials-section.component.scss',
})
export class CredentialsSectionComponent implements OnInit {
  education: Credential[] = [];
  others: Credential[] = [];

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getCredentials().subscribe({
      next: (items) => {
        const list = (items || []).filter((i) => i.isActive !== false);
        this.education = list.filter((i) => i.type === 'education');
        this.others = list.filter((i) => i.type !== 'education');
      },
      error: () => {},
    });
  }

  get hasAny(): boolean {
    return this.education.length + this.others.length > 0;
  }

  icon(item: Credential): string {
    return item.type === 'certification' ? 'bi-patch-check-fill' : item.type === 'achievement' ? 'bi-trophy-fill' : 'bi-mortarboard-fill';
  }

  year(d: string | null): string {
    if (!d) return '';
    const date = new Date(d);
    return isNaN(date.getTime()) ? '' : String(date.getFullYear());
  }

  period(item: Credential): string {
    const s = this.year(item.startDate);
    const e = this.year(item.endDate);
    if (s && e && s !== e) return `${s} — ${e}`;
    return e || s;
  }
}
