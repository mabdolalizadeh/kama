import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function GlobalBackground() {
  const backgroundRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = backgroundRef.current;
    if (!root) return;
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const glows = gsap.utils.toArray<HTMLElement>('[data-background-glow]', root);
        gsap.to(glows[0], { x: 24, y: -18, duration: 13, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to(glows[1], { x: -20, y: 16, duration: 16, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to(root, { '--background-shift': '12%', ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 1.5 } });
        gsap.to('[data-background-parallax]', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 2 } });
        return () => media.revert();
      });
    }, root);
    return () => context.revert();
  }, []);
  return <div ref={backgroundRef} className="kama-background" aria-hidden="true">
    <div className="kama-background__wash" />
    <div className="kama-background__glow kama-background__glow--sage" data-background-glow />
    <div className="kama-background__glow kama-background__glow--clay" data-background-glow />
    <svg className="kama-background__form" data-background-parallax viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="kama-ribbon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--color-secondary)" stopOpacity=".25" /><stop offset="1" stopColor="var(--color-accent)" stopOpacity=".11" /></linearGradient></defs>
      <path d="M-100 580C120 440 208 694 406 623s240-328 449-287 231 257 438 197 240-107 328-37v488H-100Z" fill="url(#kama-ribbon)" />
      <path d="M-80 690c230-144 319 81 515 17s264-281 451-236 254 181 442 137 223-90 365-11" fill="none" stroke="var(--color-primary)" strokeOpacity=".09" strokeWidth="2" />
    </svg>
    <div className="kama-background__grain" />
  </div>;
}
