import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { About, Profile } from '../../../../core/models';

@Component({
  selector: 'app-about-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './about-section.component.html',
  styleUrl: './about-section.component.scss',
})
export class AboutSectionComponent implements OnInit {
  about: About | null = null;
  profile: Profile | null = null;
  paragraphs: string[] = [];
  titleLead = 'About';
  titleAccent = 'Me';

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getAbout().subscribe({
      next: (a) => {
        this.about = a;
        this.splitTitle(a?.title || '');
        this.paragraphs = (a?.description || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
      },
      error: () => {},
    });
    this.portfolioService.getProfile().subscribe({ next: (p) => (this.profile = p), error: () => {} });
  }

  /** "About Me" -> "About" + accented "Me"; a single word gets " Me" appended as before. */
  private splitTitle(title: string): void {
    const words = title.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      this.titleAccent = words.pop()!;
      this.titleLead = words.join(' ');
    } else {
      this.titleLead = words[0] || 'About';
      this.titleAccent = 'Me';
    }
  }

  scrollTo(href: string, event: Event): void {
    event.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }
}
