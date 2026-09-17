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
}
