import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { SkillCategory } from '../../../../core/models';

@Component({
  selector: 'app-skills-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  templateUrl: './skills-section.component.html',
  styleUrl: './skills-section.component.scss',
})
export class SkillsSectionComponent implements OnInit {
  skills: SkillCategory[] = [];
  loading = true;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getSkills().subscribe({
      next: (s) => { this.skills = s || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }
}
