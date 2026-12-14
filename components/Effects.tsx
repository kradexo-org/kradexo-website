'use client';
import { useEffect } from 'react';

// Scroll karne par sections upar aate hain aur ginti chalti hai. JS ya animation band ho to sab seedha dikhta hai.
export function Effects() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const el = target as HTMLElement;
        seen.unobserve(el);
        if (el.dataset.reveal === 'wait') el.dataset.reveal = 'in';
        const end = Number(el.dataset.count);
        if (!end) continue;
        const start = performance.now();
        const step = (now: number) => {
          const p = Math.min((now - start) / 900, 1);
          el.textContent = String(Math.round(end * (1 - (1 - p) ** 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.12 });
    // Sirf neeche wale (abhi na dikhne wale) elements chhupao, taaki upar kuch hile nahi
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.dataset.reveal = 'wait';
      seen.observe(el);
    });
    document.querySelectorAll<HTMLElement>('[data-count]').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) seen.observe(el);
    });
    return () => seen.disconnect();
  }, []);
  return null;
}
