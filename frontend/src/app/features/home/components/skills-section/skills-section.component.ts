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
  active = 0;
  /** Changes on every tab switch so the tile entrance animation replays. */
  renderKey = 0;

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getSkills().subscribe({
      next: (s) => { this.skills = s || []; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  get current(): SkillCategory | null {
    return this.skills[this.active] || null;
  }

  get totalSkills(): number {
    return this.skills.reduce((n, c) => n + (c.skills?.length || 0), 0);
  }

  /** Preview of the other categories, shown under the active panel. */
  get others(): { index: number; name: string; icon: string; preview: string; more: number }[] {
    return this.skills
      .map((c, index) => ({ c, index }))
      .filter(({ index }) => index !== this.active)
      .map(({ c, index }) => {
        const names = (c.skills || []).map((s) => s.name);
        return { index, name: c.name, icon: c.icon, preview: names.slice(0, 2).join(', ') || c.name, more: Math.max(0, names.length - 2) };
      });
  }

  select(index: number): void {
    if (index === this.active) return;
    this.active = index;
    this.renderKey++;
  }

  /** Arrow-key navigation between tabs (WAI-ARIA tabs pattern). */
  onRailKey(event: KeyboardEvent): void {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key) || !this.skills.length) return;
    event.preventDefault();
    const last = this.skills.length - 1;
    let next = this.active;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = this.active === last ? 0 : this.active + 1;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = this.active === 0 ? last : this.active - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    this.select(next);
    setTimeout(() => document.getElementById('skill-tab-' + next)?.focus());
  }

  /** Two-letter mark for a skill, e.g. "Node.js" → "No", "REST APIs" → "RA". */
  abbr(name: string): string {
    const words = (name || '').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
    const w = words[0] || '?';
    return w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w[1].toLowerCase();
  }

  /** Stable hue per skill so each tile gets its own accent colour. */
  hue(name: string): number {
    let h = 0;
    for (const ch of name || '') h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
  }
}
