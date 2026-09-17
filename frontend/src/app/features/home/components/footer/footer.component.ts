import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioService } from '../../services/portfolio.service';
import { Profile } from '../../../../core/models';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="row g-4 align-items-center">
          <div class="col-md-4">
            <div class="footer-brand">
              <span class="brand-icon">N</span>
              <div>
                <strong>{{ profile?.name || 'Nitin Sharma' }}</strong>
                <span>Fullstack Developer & Software Consultant</span>
              </div>
            </div>
          </div>
          <div class="col-md-4 text-center">
            <div class="footer-links">
              <a href="#home" (click)="scrollTo('#home', $event)">Home</a>
              <a href="#services" (click)="scrollTo('#services', $event)">Services</a>
              <a href="#projects" (click)="scrollTo('#projects', $event)">Projects</a>
              <a href="#contact" (click)="scrollTo('#contact', $event)">Contact</a>
            </div>
          </div>
          <div class="col-md-4 text-md-end">
            @if (profile?.socialLinks?.length) {
              <div class="footer-socials">
                @for (link of profile!.socialLinks; track link.platform) {
                  @if (link.url) {
                    <a [href]="link.url" target="_blank" rel="noopener" [attr.aria-label]="link.platform"><i [class]="link.icon"></i></a>
                  }
                }
              </div>
            }
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; {{ currentYear }} {{ profile?.name || 'Nitin Sharma' }}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styleUrl: './footer.component.scss',
})
export class FooterComponent implements OnInit {
  profile: Profile | null = null;
  currentYear = new Date().getFullYear();

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getProfile().subscribe((p) => (this.profile = p));
  }

  scrollTo(href: string, event: Event): void {
    event.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }
}
