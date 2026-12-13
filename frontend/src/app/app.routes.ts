import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public portfolio
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'projects/:slug',
    loadComponent: () => import('./features/project-detail/project-detail.component').then((m) => m.ProjectDetailComponent),
  },

  // Admin login
  {
    path: 'admin/login',
    loadComponent: () => import('./admin/auth/login/login.component').then((m) => m.LoginComponent),
  },

  // Admin dashboard (protected)
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./admin/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'profile',
        loadComponent: () => import('./admin/profile-mgmt/profile-mgmt.component').then((m) => m.ProfileMgmtComponent),
      },
      {
        path: 'hero',
        loadComponent: () => import('./admin/hero-mgmt/hero-mgmt.component').then((m) => m.HeroMgmtComponent),
      },
      {
        path: 'about',
        loadComponent: () => import('./admin/about-mgmt/about-mgmt.component').then((m) => m.AboutMgmtComponent),
      },
      {
        path: 'services',
        loadComponent: () => import('./admin/services-mgmt/services-mgmt.component').then((m) => m.ServicesMgmtComponent),
      },
      {
        path: 'skills',
        loadComponent: () => import('./admin/skills-mgmt/skills-mgmt.component').then((m) => m.SkillsMgmtComponent),
      },
      {
        path: 'experience',
        loadComponent: () => import('./admin/experience-mgmt/experience-mgmt.component').then((m) => m.ExperienceMgmtComponent),
      },
      {
        path: 'projects',
        loadComponent: () => import('./admin/projects-mgmt/projects-mgmt.component').then((m) => m.ProjectsMgmtComponent),
      },
      {
        path: 'education',
        loadComponent: () => import('./admin/credentials-mgmt/credentials-mgmt.component').then((m) => m.CredentialsMgmtComponent),
      },
      {
        path: 'testimonials',
        loadComponent: () => import('./admin/testimonials-mgmt/testimonials-mgmt.component').then((m) => m.TestimonialsMgmtComponent),
      },
      {
        path: 'contact',
        loadComponent: () => import('./admin/contact-mgmt/contact-mgmt.component').then((m) => m.ContactMgmtComponent),
      },
      {
        path: 'inquiries',
        loadComponent: () => import('./admin/inquiries/inquiries.component').then((m) => m.InquiriesComponent),
      },
    ],
  },

  // Wildcard
  { path: '**', redirectTo: '', pathMatch: 'full' },
];
