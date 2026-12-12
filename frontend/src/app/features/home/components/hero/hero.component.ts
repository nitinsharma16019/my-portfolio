import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { ContactInfo, Hero, Profile } from '../../../../core/models';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent implements OnInit {
  hero: Hero | null = null;
  profile: Profile | null = null;
  contactInfo: ContactInfo | null = null;
  loading = true;
  yearsExperience = 0;

  /** Heading split so the last words can carry the accent gradient. */
  headingLead = '';
  headingAccent = '';

  constructor(private portfolioService: PortfolioService) {}

  get marqueeItems(): string[] {
    const items = this.hero?.techHighlights || [];
    // Duplicated so the CSS marquee can loop seamlessly.
    return items.length ? [...items, ...items] : [];
  }

  get codeStack(): string {
    const items = (this.hero?.techHighlights || []).slice(0, 3);
    return items.map((t) => `"${t}"`).join(', ');
  }

  ngOnInit(): void {
    this.portfolioService.getHero().subscribe({
      next: (h) => {
        this.hero = h;
        this.splitHeading(h?.heading || '');
        this.loading = false;
      },
      error: () => { this.loading = false; },
    });
    this.portfolioService.getProfile().subscribe({ next: (p) => (this.profile = p), error: () => {} });
    this.portfolioService.getContactInfo().subscribe({ next: (c) => (this.contactInfo = c), error: () => {} });
    this.portfolioService.getExperience().subscribe({
      next: (items) => {
        if (!items?.length) return;
        const earliest = Math.min(...items.map((e) => new Date(e.startDate).getTime()));
        const years = Math.floor((Date.now() - earliest) / (365.25 * 24 * 3600 * 1000));
        this.yearsExperience = years > 0 ? years : 0;
      },
      error: () => {},
    });
  }

  private splitHeading(heading: string): void {
    const words = heading.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 3) {
      this.headingLead = '';
      this.headingAccent = words.join(' ');
      return;
    }
    const accentCount = words.length > 6 ? 3 : 2;
    this.headingLead = words.slice(0, -accentCount).join(' ');
    this.headingAccent = words.slice(-accentCount).join(' ');
  }

  scrollTo(href: string, event: Event): void {
    if (!href?.startsWith('#')) return; // external links navigate normally
    event.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}
