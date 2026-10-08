import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService, ThemeOption } from '../../../core/services/theme.service';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-topbar.component.html',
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
