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
  private carouselTimer: any;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getProjects().subscribe({
      next: (p) => {
        this.projects = p || [];
        this.loading = false;
        this.startAutoplay();
      },
      error: () => { this.loading = false; },
    });
  }

  ngOnDestroy(): void {
    if (this.carouselTimer) clearInterval(this.carouselTimer);
  }

  getProjectImages(project: Project): string[] {
    const images: string[] = [];
    if ((project as any).thumbnail?.url) {
      images.push((project as any).thumbnail.url);
    }
    if ((project as any).gallery?.length) {
      (project as any).gallery.forEach((g: any) => {
        if (g.url && !images.includes(g.url)) images.push(g.url);
      });
    }
    return images;
  }

  setCarouselIndex(projectId: string, index: number): void {
    this.carouselIndexes[projectId] = index;
  }

  private startAutoplay(): void {
    this.carouselTimer = setInterval(() => {
      this.projects.forEach((p) => {
        const images = this.getProjectImages(p);
        if (images.length > 1) {
          const current = this.carouselIndexes[p._id!] || 0;
          this.carouselIndexes[p._id!] = (current + 1) % images.length;
        }
      });
    }, 3000);
  }
}
