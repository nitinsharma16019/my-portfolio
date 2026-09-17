import { Component } from '@angular/core';
import { ScrollAnimateDirective } from '../../../../shared/directives/scroll-animate.directive';

@Component({
  selector: 'app-cta-section',
  standalone: true,
  imports: [ScrollAnimateDirective],
  template: `
    <section class="cta-section">
      <div class="container">
        <div class="cta-wrapper" appScrollAnimate>
          <div class="cta-content text-center">
            <h2 class="cta-title">Have a Project in <span class="gradient-text">Mind?</span></h2>
            <p class="cta-desc">Whether you need a modern web application, business dashboard, CRM, API, or custom software solution — let's discuss your project and bring your vision to life.</p>
            <a href="#contact" class="btn-cta" (click)="scrollTo($event)">
              <i class="bi bi-rocket-takeoff-fill"></i> Start a Conversation
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrl: './cta-section.component.scss',
})
export class CtaSectionComponent {
  scrollTo(event: Event): void {
    event.preventDefault();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  }
}
