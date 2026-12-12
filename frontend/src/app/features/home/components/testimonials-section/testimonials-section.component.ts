import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Testimonial } from '../../../../core/models';

/** Client testimonials — renders only when the API returns active testimonials. */
@Component({
  selector: 'app-testimonials-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './testimonials-section.component.html',
  styleUrl: './testimonials-section.component.scss',
})
export class TestimonialsSectionComponent implements OnInit {
  testimonials: Testimonial[] = [];
  readonly stars = [1, 2, 3, 4, 5];

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getTestimonials().subscribe({
      next: (t) => (this.testimonials = (t || []).filter((x) => x.isActive !== false)),
      error: () => {},
    });
  }

  initials(name: string): string {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }
}
