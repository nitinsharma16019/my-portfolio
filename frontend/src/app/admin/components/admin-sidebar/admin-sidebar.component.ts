import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AdminService } from '../../services/admin.service';

interface MenuItem { icon: string; label: string; route: string; exact?: boolean; badge?: string; }
interface MenuGroup { label: string; items: MenuItem[]; }

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.scss',
})
export class AdminSidebarComponent implements OnInit {
  @Input() isOpen = false;
  @Input() collapsed = false;
  @Output() close = new EventEmitter<void>();
  @Output() toggleCollapse = new EventEmitter<void>();

  brandInitial = 'N';

  menuItems: MenuItem[] = [
    { icon: 'bi bi-grid-1x2', label: 'Dashboard', route: '/admin/dashboard', exact: true },
    { icon: 'bi bi-inbox', label: 'Inquiries', route: '/admin/inquiries' },
    { icon: 'bi bi-person-badge', label: 'Profile', route: '/admin/profile' },
    { icon: 'bi bi-stars', label: 'Hero Section', route: '/admin/hero' },
    { icon: 'bi bi-info-circle', label: 'About', route: '/admin/about' },
    { icon: 'bi bi-gear', label: 'Services', route: '/admin/services' },
    { icon: 'bi bi-cpu', label: 'Skills', route: '/admin/skills' },
    { icon: 'bi bi-briefcase', label: 'Experience', route: '/admin/experience' },
    { icon: 'bi bi-folder2-open', label: 'Projects', route: '/admin/projects' },
    { icon: 'bi bi-mortarboard', label: 'Education', route: '/admin/education' },
    { icon: 'bi bi-chat-quote', label: 'Testimonials', route: '/admin/testimonials' },
    { icon: 'bi bi-telephone', label: 'Contact Info', route: '/admin/contact' },
  ];

  groups: MenuGroup[] = [];

  constructor(private authService: AuthService, private adminService: AdminService) {}

  ngOnInit(): void {
    const name: string = this.authService.getAdmin()?.name || 'N';
    this.brandInitial = name.charAt(0).toUpperCase();
    this.buildGroups();

    // Surface the number of unread inquiries next to the menu entry.
    this.adminService.getStats().subscribe({
      next: (s) => {
        const count = s?.inquiries?.new || 0;
        const inquiries = this.menuItems.find((m) => m.route === '/admin/inquiries');
        if (inquiries) inquiries.badge = count ? String(count) : undefined;
        this.buildGroups();
      },
      error: () => {},
    });
  }

  private buildGroups(): void {
    const pick = (...routes: string[]) => this.menuItems.filter((m) => routes.includes(m.route));
    this.groups = [
      { label: 'Overview', items: pick('/admin/dashboard', '/admin/inquiries') },
      { label: 'Content', items: pick('/admin/profile', '/admin/hero', '/admin/about', '/admin/services', '/admin/skills', '/admin/experience', '/admin/education', '/admin/projects', '/admin/testimonials') },
      { label: 'Settings', items: pick('/admin/contact') },
    ];
  }

  logout(): void {
    this.authService.logout();
  }
}
