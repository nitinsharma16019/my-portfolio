import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { Project } from '../../../../core/models';

@Component({
  selector: 'app-featured-projects',
  standalone: true,
  imports: [CommonModule, RouterModule, ScrollAnimateDirective],
  templateUrl: './featured-projects.component.html',
  styleUrl: './featured-projects.component.scss',
})
export class FeaturedProjectsComponent implements OnInit, OnDestroy {
  projects: Project[] = [];
  loading = true;
  carouselIndexes: Record<string, number> = {};
  categories: { name: string; count: number }[] = [];
  activeCategory = 'all';
  private carouselTimer: any;
  private imageCache = new Map<string, string[]>();

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getProjects().subscribe({
      next: (p) => {
        this.projects = p || [];
        this.buildCategories();
        this.loading = false;
        this.startAutoplay();
      },
      error: () => { this.loading = false; },
    });
  }

  ngOnDestroy(): void {
    if (this.carouselTimer) clearInterval(this.carouselTimer);
  }

  get filteredProjects(): Project[] {
    const list = this.activeCategory === 'all'
      ? this.projects
      : this.projects.filter((p) => p.category?.name === this.activeCategory);
    // Featured work first, keeping the API's display order within each group.
    return [...list.filter((p) => p.isFeatured), ...list.filter((p) => !p.isFeatured)];
  }

  /** The first featured project gets a wide "spotlight" card when the rest form tidy rows. */
  isSpotlight(index: number): boolean {
    const list = this.filteredProjects;
    return index === 0 && list.length > 2 && !!list[0].isFeatured && (list.length - 1) % 2 === 0;
  }

  colClass(index: number): string {
    if (this.isSpotlight(index)) return 'col-12';
    const list = this.filteredProjects;
    const rest = this.isSpotlight(0) ? list.length - 1 : list.length;
    return rest % 3 === 0 ? 'col-md-6 col-lg-4' : 'col-md-6';
  }

  getProjectImages(project: Project): string[] {
    const key = project._id || project.slug;
    const hit = this.imageCache.get(key);
    if (hit) return hit;

    const images: string[] = [];
    if (project.thumbnail?.url) images.push(project.thumbnail.url);
    (project.gallery || []).forEach((g) => {
      if (g?.url && !images.includes(g.url)) images.push(g.url);
    });
    this.imageCache.set(key, images);
    return images;
  }

  /** Hostname for the browser-frame address bar (falls back to the slug). */
  displayUrl(project: Project): string {
    if (project.liveUrl) {
      try { return new URL(project.liveUrl).hostname.replace(/^www\./, ''); } catch { /* not a full URL */ }
    }
    return `${project.slug}.app`;
  }

  /** Text before an em/en dash, e.g. "AstroPill — Real-Time…" → "AstroPill". */
  shortTitle(title: string): string {
    return (title || '').split(/\s+[—–-]\s+/)[0];
  }

  monogram(title: string): string {
    const words = this.shortTitle(title).split(/[\s&-]+/).filter((w) => /[A-Za-z]/.test(w));
    return ((words[0]?.[0] || '') + (words[1]?.[0] || '')).toUpperCase() || 'P';
  }

  setCarouselIndex(projectId: string, index: number): void {
    this.carouselIndexes[projectId] = index;
  }

  private buildCategories(): void {
    const counts = new Map<string, number>();
    this.projects.forEach((p) => {
      if (p.category?.name) counts.set(p.category.name, (counts.get(p.category.name) || 0) + 1);
    });
    this.categories = Array.from(counts, ([name, count]) => ({ name, count }));
  }

  private startAutoplay(): void {
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    this.carouselTimer = setInterval(() => {
      this.projects.forEach((p) => {
        const images = this.getProjectImages(p);
        if (images.length > 1) {
          const current = this.carouselIndexes[p._id!] || 0;
          this.carouselIndexes[p._id!] = (current + 1) % images.length;
        }
      });
    }, 3500);
  }
}
