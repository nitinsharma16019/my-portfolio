import { Injectable, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';
import { Experience, Profile, Project, SkillCategory } from '../models';

const SITE_NAME = 'Nitin Sharma';
const DEFAULT_ROLE = 'Full Stack Engineer';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private role = DEFAULT_ROLE;

  constructor(private title: Title, private meta: Meta, @Inject(DOCUMENT) private doc: Document) {}

  updateTitle(pageTitle: string): void {
    this.title.setTitle(`${pageTitle} | ${SITE_NAME}`);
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
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    if (url) {
      this.meta.updateTag({ property: 'og:url', content: url });
      this.setCanonical(url);
    }
    if (image) {
      this.meta.updateTag({ property: 'og:image', content: image });
      this.meta.updateTag({ name: 'twitter:image', content: image });
    }
  }

  setHomePage(): void {
    this.updateTitle('Full Stack Engineer & Team Lead');
    this.updateMeta(
      'Nitin Sharma — Full Stack Engineer and Team Lead with 4+ years of experience building production web apps, real-time platforms, CRMs and business solutions with Angular, React, Node.js and .NET.',
      'Nitin Sharma, full stack engineer, team lead, Angular developer, React developer, Node.js, .NET Core, real-time applications, WebRTC, SignalR'
    );
    this.updateOgTags(
      'Nitin Sharma — Full Stack Engineer & Team Lead',
      'Production web apps, real-time platforms and business solutions — Angular, React, Node.js, .NET.',
      this.currentUrl()
    );
  }

  /**
   * Refines the home page tags with live profile data and adds a
   * schema.org Person block so search engines understand who the site is about.
   */
  setProfileData(profile: Profile | null, skills: SkillCategory[] = [], experience: Experience[] = []): void {
    if (!profile) return;
    this.role = profile.title || DEFAULT_ROLE;
    const title = `${profile.name} — ${this.role}`;
    const description = profile.shortIntro || `${profile.name}, ${this.role}.`;
    this.title.setTitle(title);
    this.updateMeta(description);
    this.updateOgTags(title, description, this.currentUrl(), profile.profileImage?.url || undefined);

    const current = experience.find((e) => e.isCurrent);
    const knowsAbout = Array.from(new Set(skills.flatMap((c) => (c.skills || []).map((s) => s.name)))).slice(0, 40);
    const sameAs = (profile.socialLinks || []).map((l) => l.url).filter((u) => /^https?:\/\//.test(u || ''));

    this.setJsonLd('person', {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.name,
      jobTitle: this.role,
      description,
      url: this.origin(),
      ...(profile.profileImage?.url ? { image: profile.profileImage.url } : {}),
      ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
      ...(profile.location ? { address: { '@type': 'PostalAddress', addressLocality: profile.location } } : {}),
      ...(current ? { worksFor: { '@type': 'Organization', name: current.company } } : {}),
      ...(knowsAbout.length ? { knowsAbout } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    });
  }

  setProjectPage(title: string, description: string, image?: string): void {
    this.updateTitle(title);
    this.updateMeta(description);
    this.updateOgTags(title, description, this.currentUrl(), image);
  }

  /** schema.org CreativeWork for a project case study page. */
  setProjectData(project: Project): void {
    this.setJsonLd('project', {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      description: project.shortDescription || project.fullDescription || '',
      url: this.currentUrl(),
      ...(project.thumbnail?.url ? { image: project.thumbnail.url } : {}),
      ...(project.technologies?.length ? { keywords: project.technologies.join(', ') } : {}),
      creator: { '@type': 'Person', name: SITE_NAME },
    });
  }

  clearJsonLd(key: string): void {
    this.doc.getElementById(`ld-${key}`)?.remove();
  }

  // ---------- helpers ----------
  private setJsonLd(key: string, data: object): void {
    let el = this.doc.getElementById(`ld-${key}`) as HTMLScriptElement | null;
    if (!el) {
      el = this.doc.createElement('script');
      el.type = 'application/ld+json';
      el.id = `ld-${key}`;
      this.doc.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
  }

  private setCanonical(url: string): void {
    let link = this.doc.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      this.doc.head.appendChild(link);
    }
    link.href = url.split('#')[0].split('?')[0];
  }

  private origin(): string {
    return this.doc.location?.origin || '';
  }

  private currentUrl(): string {
    return this.doc.location?.href || '';
  }
}
