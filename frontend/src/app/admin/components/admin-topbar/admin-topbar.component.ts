import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService, ThemeOption } from '../../../core/services/theme.service';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="topbar">
      <button class="topbar-toggle d-lg-none" (click)="toggleSidebar.emit()">
        <i class="bi bi-list"></i>
      </button>
      <div class="topbar-spacer"></div>
      <div class="topbar-actions">
        <button class="topbar-btn" (click)="themeService.toggleTheme()" [attr.aria-label]="'Theme: ' + currentThemeOption.label">
          <i class="bi" [ngClass]="currentThemeOption.icon"></i>
        </button>
        <a href="/" target="_blank" class="topbar-btn" aria-label="View site">
          <i class="bi bi-box-arrow-up-right"></i>
        </a>
        <div class="topbar-user">
          <span class="user-avatar">{{ adminInitial }}</span>
          <span class="user-name d-none d-md-inline">{{ adminName }}</span>
        </div>
      </div>
    </header>
  `,
  styleUrl: './admin-topbar.component.scss',
})
export class AdminTopbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  adminName = '';
  adminInitial = '';
  currentThemeOption!: ThemeOption;

  constructor(
    private authService: AuthService,
    public themeService: ThemeService
  ) {
    const admin = this.authService.getAdmin();
    this.adminName = admin?.name || 'Admin';
    this.adminInitial = this.adminName.charAt(0).toUpperCase();
    this.currentThemeOption = this.themeService.getThemeOption(this.themeService.currentTheme);
    this.themeService.theme$.subscribe((t) => {
      this.currentThemeOption = this.themeService.getThemeOption(t);
    });
  }
}
