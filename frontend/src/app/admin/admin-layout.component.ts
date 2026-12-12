import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from './components/admin-sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from './components/admin-topbar/admin-topbar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, AdminSidebarComponent, AdminTopbarComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent {
  sidebarOpen = false;
  collapsed = this.readCollapsed();

  // Must not return `false`: Angular calls preventDefault() on a handler that
  // evaluates to false, which was cancelling file-picker clicks inside <main>.
  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleCollapse(): void {
    this.collapsed = !this.collapsed;
    try { localStorage.setItem('admin_sidebar_collapsed', this.collapsed ? '1' : '0'); } catch { /* ignore */ }
  }

  private readCollapsed(): boolean {
    try { return localStorage.getItem('admin_sidebar_collapsed') === '1'; } catch { return false; }
  }
}
