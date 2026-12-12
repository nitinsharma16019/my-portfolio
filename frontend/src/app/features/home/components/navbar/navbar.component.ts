import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService, Theme, ThemeOption } from '../../../../core/services/theme.service';
import { PortfolioService } from '../../services/portfolio.service';
import { Profile } from '../../../../core/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  profile: Profile | null = null;
  isScrolled = false;
  mobileMenuOpen = false;
  themePickerOpen = false;
  currentTheme: Theme = 'dark';
  currentThemeOption!: ThemeOption;
  themes: ThemeOption[] = [];
  activeSection = '#home';
  scrollProgress = 0;

  navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'Projects', href: '#projects' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  constructor(
    private themeService: ThemeService,
    private portfolioService: PortfolioService,
    private elRef: ElementRef
  ) {}

  get initials(): string {
    const name = (this.profile?.name || 'Nitin Sharma').trim();
    const parts = name.split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] || 'N') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  ngOnInit(): void {
    this.themes = this.themeService.themes;
    this.currentThemeOption = this.themeService.getThemeOption(this.themeService.currentTheme);
    this.portfolioService.getProfile().subscribe({ next: (p) => (this.profile = p), error: () => {} });
    this.themeService.theme$.subscribe((t) => {
      this.currentTheme = t;
      this.currentThemeOption = this.themeService.getThemeOption(t);
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    this.isScrolled = y > 24;

    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.scrollProgress = max > 0 ? Math.min(1, y / max) : 0;

    // Scroll-spy: the last section whose top has passed the navbar
    const offset = 140;
    let current = this.navLinks[0].href;
    for (const link of this.navLinks) {
      const el = document.querySelector(link.href) as HTMLElement | null;
      if (el && el.getBoundingClientRect().top - offset <= 0) current = link.href;
    }
    this.activeSection = current;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (this.themePickerOpen && !target.closest('.theme-picker-wrapper')) {
      this.themePickerOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.themePickerOpen = false;
    this.mobileMenuOpen = false;
  }

  toggleThemePicker(): void {
    this.themePickerOpen = !this.themePickerOpen;
  }

  selectTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
    this.themePickerOpen = false;
  }

  toggleMobile(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobile(): void {
    this.mobileMenuOpen = false;
  }

  scrollTo(href: string, event: Event): void {
    event.preventDefault();
    this.closeMobile();
    const el = document.querySelector(href) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      if (href === '#main-content') el.focus({ preventScroll: true });
    }
  }
}
