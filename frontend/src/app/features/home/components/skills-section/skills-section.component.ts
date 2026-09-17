import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';
import { PortfolioService } from '../../services/portfolio.service';
import { SkillCategory } from '../../../../core/models';

@Component({
  selector: 'app-skills-section',
  standalone: true,
  imports: [CommonModule, ScrollAnimateDirective],
  template: `
    <section class="section-alt" id="skills">
      <div class="container">
        <div class="text-center mb-5" appScrollAnimate>
          <h2 class="section-title">Technical <span class="gradient-text">Skills</span></h2>
          <p class="section-subtitle mx-auto">A comprehensive toolkit built through years of real-world project experience.</p>
        </div>
        <div class="row g-4">
          @for (cat of skills; track cat._id; let i = $index) {
            <div class="col-md-6 col-lg-4" appScrollAnimate>
              <div class="skill-card">
                <div class="skill-header">
                  <div class="skill-icon"><i [class]="cat.icon"></i></div>
                  <h4>{{ cat.name }}</h4>
                </div>
                <div class="skill-items">
                  @for (skill of cat.skills; track skill.name) {
                    <span class="skill-badge">{{ skill.name }}</span>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styleUrl: './skills-section.component.scss',
})
export class SkillsSectionComponent implements OnInit {
  skills: SkillCategory[] = [];

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getSkills().subscribe((s) => (this.skills = s || []));
  }
}
