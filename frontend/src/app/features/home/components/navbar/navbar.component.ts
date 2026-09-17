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

  ngOnInit(): void {
    this.themes = this.themeService.themes;
    this.portfolioService.getProfile().subscribe((p) => (this.profile = p));
    this.themeService.theme$.subscribe((t) => {
      this.currentTheme = t;
      this.currentThemeOption = this.themeService.getThemeOption(t);
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 50;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (this.themePickerOpen && !target.closest('.theme-picker-wrapper')) {
      this.themePickerOpen = false;
    }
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
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}
