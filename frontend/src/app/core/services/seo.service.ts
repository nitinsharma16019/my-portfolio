import { Injectable } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(private title: Title, private meta: Meta) {}

  updateTitle(pageTitle: string): void {
    this.title.setTitle(`${pageTitle} | Nitin Sharma — Fullstack Developer`);
  }

  updateMeta(description: string, keywords?: string): void {
    this.meta.updateTag({ name: 'description', content: description });
    if (keywords) {
      this.meta.updateTag({ name: 'keywords', content: keywords });
    }
  }

  updateOgTags(title: string, description: string, url?: string, image?: string): void {
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    if (url) this.meta.updateTag({ property: 'og:url', content: url });
    if (image) this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
  }

  setHomePage(): void {
    this.updateTitle('Fullstack Developer & Software Consultant');
    this.updateMeta(
      'Nitin Sharma — Fullstack Developer with 4+ years of experience building scalable web applications, real-time platforms, CRMs, and business solutions.',
      'Angular developer, fullstack developer, freelance developer, web development, CRM development, real-time applications'
    );
    this.updateOgTags(
      'Nitin Sharma — Fullstack Developer & Software Consultant',
      'I build scalable web applications, real-time platforms & business solutions for startups and businesses.'
    );
  }

  setProjectPage(title: string, description: string, image?: string): void {
    this.updateTitle(title);
    this.updateMeta(description);
    this.updateOgTags(title, description, typeof location !== 'undefined' ? location.href : undefined, image);
  }
}
