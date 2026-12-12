import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'dark' | 'light' | 'midnight' | 'cyberpunk' | 'ocean' | 'sunset';

export interface ThemeOption {
  id: Theme;
  label: string;
  icon: string;
  accent: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'dark',      label: 'Dark',       icon: 'bi-moon-stars-fill', accent: '#7C5CFF' },
  { id: 'light',     label: 'Light',      icon: 'bi-sun-fill',        accent: '#6D4AFF' },
  { id: 'midnight',  label: 'Midnight',   icon: 'bi-stars',           accent: '#3B82F6' },
  { id: 'cyberpunk', label: 'Cyberpunk',  icon: 'bi-lightning-fill',  accent: '#06B6D4' },
  { id: 'ocean',     label: 'Ocean',      icon: 'bi-water',           accent: '#0D9488' },
  { id: 'sunset',    label: 'Sunset',     icon: 'bi-brightness-high', accent: '#EA580C' },
];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private renderer: Renderer2;
  private themeSubject = new BehaviorSubject<Theme>(this.getStoredTheme());
  theme$ = this.themeSubject.asObservable();

  readonly themes = THEME_OPTIONS;

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.applyTheme(this.getStoredTheme());
  }

  private getStoredTheme(): Theme {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem('portfolio_theme') as Theme;
        if (stored && THEME_OPTIONS.some(t => t.id === stored)) return stored;
      } catch { /* storage unavailable */ }
    }
    return 'dark';
  }

  setTheme(theme: Theme): void {
    this.applyTheme(theme);
  }

  toggleTheme(): void {
    const currentIndex = THEME_OPTIONS.findIndex(t => t.id === this.themeSubject.value);
    const nextIndex = (currentIndex + 1) % THEME_OPTIONS.length;
    this.applyTheme(THEME_OPTIONS[nextIndex].id);
  }

  private applyTheme(theme: Theme): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      try { localStorage.setItem('portfolio_theme', theme); } catch { /* storage unavailable */ }
    }
    this.themeSubject.next(theme);
  }

  /** Themes with a dark base palette */
  isDarkTheme(theme: Theme = this.themeSubject.value): boolean {
    return theme === 'dark' || theme === 'midnight' || theme === 'cyberpunk';
  }

  /** Quick switch between the dark and light base themes */
  toggleLightDark(): void {
    this.applyTheme(this.isDarkTheme() ? 'light' : 'dark');
  }

  get currentTheme(): Theme {
    return this.themeSubject.value;
  }

  getThemeOption(theme: Theme): ThemeOption {
    return THEME_OPTIONS.find(t => t.id === theme) || THEME_OPTIONS[0];
  }
}
