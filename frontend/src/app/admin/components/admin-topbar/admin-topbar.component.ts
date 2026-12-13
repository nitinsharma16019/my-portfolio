import { Component, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService, ThemeOption } from '../../../core/services/theme.service';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  profile: 'Profile',
  hero: 'Hero Section',
  about: 'About',
  services: 'Services',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education & Achievements',
  testimonials: 'Testimonials',
  contact: 'Contact Info',
  inquiries: 'Inquiries',
};

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-topbar.component.html',
  styleUrl: './admin-topbar.component.scss',
})
export class AdminTopbarComponent implements OnDestroy {
  @Input() collapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  adminName = '';
  adminInitial = '';
  adminEmail = '';
  adminRole = 'Administrator';
  currentThemeOption!: ThemeOption;
  isDark = true;
  pageTitle = 'Dashboard';
  menuOpen = false;
  private subs = new Subscription();

  constructor(
    private authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {
    const admin = this.authService.getAdmin();
    this.adminName = admin?.name || 'Admin';
    this.adminEmail = admin?.email || '';
    if (admin?.role) this.adminRole = String(admin.role).replace(/_/g, ' ');
    this.adminInitial = this.adminName.charAt(0).toUpperCase();
    this.currentThemeOption = this.themeService.getThemeOption(this.themeService.currentTheme);
    this.subs.add(this.themeService.theme$.subscribe((t) => {
      this.currentThemeOption = this.themeService.getThemeOption(t);
      this.isDark = this.themeService.isDarkTheme(t);
    }));

    this.setTitle(this.router.url);
    this.subs.add(
      this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
        .subscribe((e) => { this.setTitle(e.urlAfterRedirects); this.menuOpen = false; })
    );
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: Event): void {
    if (this.menuOpen && !(event.target as HTMLElement).closest('.user-menu')) this.menuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void { this.menuOpen = false; }

  toggleTheme(): void {
    this.themeService.toggleLightDark();
  }

  logout(): void {
    this.menuOpen = false;
    this.authService.logout();
  }

  private setTitle(url: string): void {
    const segment = url.split('?')[0].split('#')[0].split('/').filter(Boolean)[1] || 'dashboard';
    this.pageTitle = PAGE_TITLES[segment] || 'Dashboard';
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }
}
