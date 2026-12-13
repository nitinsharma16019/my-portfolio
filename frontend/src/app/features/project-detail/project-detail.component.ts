import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PortfolioService } from '../home/services/portfolio.service';
import { SeoService } from '../../core/services/seo.service';
import { Project } from '../../core/models';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, LoaderComponent],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss',
})
export class ProjectDetailComponent implements OnInit, OnDestroy {
  project: Project | null = null;
  loading = true;
  error = false;

  // Gallery carousel
  allImages: { url: string; caption: string }[] = [];
  activeImageIndex = 0;
  private carouselTimer: any;

  constructor(
    private route: ActivatedRoute,
    private portfolioService: PortfolioService,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.portfolioService.getProjectBySlug(slug).subscribe({
        next: (p) => {
          this.project = p;
          this.loading = false;
          if (p) {
            this.seo.setProjectPage(p.title, p.shortDescription || p.fullDescription || '', p.thumbnail?.url || undefined);
          this.seo.setProjectData(p);
            this.buildImageList(p);
            if (this.allImages.length > 1) this.startAutoplay();
          }
        },
        error: () => {
          this.loading = false;
          this.error = true;
        },
      });
    }
  }

  /** Text before an em/en dash, e.g. "AstroPill — Real-Time…" → "AstroPill". */
  get shortTitle(): string {
    return (this.project?.title || '').split(/\s+[—–-]\s+/)[0];
  }

  get monogram(): string {
    const words = this.shortTitle.split(/[\s&-]+/).filter((w) => /[A-Za-z]/.test(w));
    return ((words[0]?.[0] || '') + (words[1]?.[0] || '')).toUpperCase() || 'P';
  }

  ngOnDestroy(): void {
    this.seo.clearJsonLd('project');
    if (this.carouselTimer) clearInterval(this.carouselTimer);
  }

  private buildImageList(p: Project): void {
    this.allImages = [];
    const proj = p as any;
    if (proj.thumbnail?.url) {
      this.allImages.push({ url: proj.thumbnail.url, caption: p.title || '' });
    }
    if (proj.gallery?.length) {
      proj.gallery.forEach((g: any) => {
        if (g.url) this.allImages.push({ url: g.url, caption: g.caption || p.title || '' });
      });
    }
  }

  goToImage(index: number): void {
    this.activeImageIndex = index;
    this.restartAutoplay();
  }

  prevImage(): void {
    this.activeImageIndex = this.activeImageIndex > 0
      ? this.activeImageIndex - 1
      : this.allImages.length - 1;
    this.restartAutoplay();
  }

  nextImage(): void {
    this.activeImageIndex = (this.activeImageIndex + 1) % this.allImages.length;
    this.restartAutoplay();
  }

  /** Manual navigation resets the timer so the slide doesn't jump right away. */
  private restartAutoplay(): void {
    if (!this.carouselTimer) return;
    clearInterval(this.carouselTimer);
    this.carouselTimer = null;
    this.startAutoplay();
  }

  private startAutoplay(): void {
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    this.carouselTimer = setInterval(() => {
      this.activeImageIndex = (this.activeImageIndex + 1) % this.allImages.length;
    }, 4000);
  }
}
