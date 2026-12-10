'use client';

import { useEffect } from 'react';

export default function ScrollReveal() {
  useEffect(() => {
    document.body.classList.add('home-futuristic');
    const revealTargets = document.querySelectorAll(
      '.solution-card, .dark-banner, .split-grid, .value-card, .video-showcase, .pest-card, .trust-item'
    );
    revealTargets.forEach((el, idx) => {
      el.classList.add('reveal-item');
      el.style.transitionDelay = `${(idx % 4) * 70}ms`;
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
      );
      revealTargets.forEach((el) => observer.observe(el));
      return () => {
        observer.disconnect();
        document.body.classList.remove('home-futuristic');
      };
    }

    revealTargets.forEach((el) => el.classList.add('is-visible'));
    return () => {
      document.body.classList.remove('home-futuristic');
    };
  }, []);

  return null;
}
