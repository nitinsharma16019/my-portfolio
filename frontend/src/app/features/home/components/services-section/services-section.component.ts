import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { ServiceItem } from '../../../../core/models';

@Component({
  selector: 'app-services-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './services-section.component.html',
  styleUrl: './services-section.component.scss',
})
export class ServicesSectionComponent implements OnInit {
  services: ServiceItem[] = [];
  loading = true;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getServices().subscribe({
      next: (s) => { this.services = s || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  /**
   * Width of the closing CTA tile (in a 3-column grid) so the last row is always full:
   * the lead card takes 2 cells, every other card 1.
   */
  get ctaSpan(): number {
    const used = this.services.length + 1;
    const rem = used % 3;
    return rem === 0 ? 3 : 3 - rem;
  }

  scrollTo(event: Event): void {
    event.preventDefault();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  }
}
