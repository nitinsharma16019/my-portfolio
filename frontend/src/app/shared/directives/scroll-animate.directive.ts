import { Directive, ElementRef, Input, OnInit, OnDestroy } from '@angular/core';

/**
 * Reveals an element when it scrolls into view.
 * Optional stagger: `appScrollAnimate="120"` delays the reveal by 120ms.
 * Honours `prefers-reduced-motion` by showing content immediately.
 */
@Directive({
  selector: '[appScrollAnimate]',
  standalone: true,
})
export class ScrollAnimateDirective implements OnInit, OnDestroy {
  @Input('appScrollAnimate') delay: number | string | null = null;

  private observer?: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    const node = this.el.nativeElement;
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      node.classList.add('animated');
      return;
    }

    node.classList.add('animate-on-scroll');
    const ms = Number(this.delay);
    if (this.delay !== null && this.delay !== '' && !isNaN(ms) && ms > 0) {
      node.style.transitionDelay = `${ms}ms`;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animated');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    this.observer.observe(node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
