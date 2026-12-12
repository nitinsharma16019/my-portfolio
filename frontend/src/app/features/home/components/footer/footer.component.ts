import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioService } from '../../services/portfolio.service';
import { Profile } from '../../../../core/models';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent implements OnInit {
  profile: Profile | null = null;
  currentYear = new Date().getFullYear();

  links = [
    { label: 'Services', href: '#services' },
    { label: 'Projects', href: '#projects' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  get initials(): string {
    const parts = (this.profile?.name || 'Nitin Sharma').trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] || 'N') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  constructor(private portfolioService: PortfolioService) {}

  ngOnInit(): void {
    this.portfolioService.getProfile().subscribe({ next: (p) => (this.profile = p), error: () => {} });
  }

  scrollTo(href: string, event: Event): void {
    event.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }
}
