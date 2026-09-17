import { Component, OnInit } from '@angular/core';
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
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  loading = true;
  error = false;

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
            this.seo.setProjectPage(p.title, p.shortDescription || p.fullDescription || '');
          }
        },
        error: () => {
          this.loading = false;
          this.error = true;
        },
      });
    }
  }
}
