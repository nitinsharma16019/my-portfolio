import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Hero } from '../../../../core/models';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent implements OnInit {
  hero: Hero | null = null;
  loading = true;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getHero().subscribe({
      next: (h) => { this.hero = h; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  scrollTo(href: string, event: Event): void {
    event.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}
