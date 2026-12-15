import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, smoothWheel: true, syncTouch: false, anchors: true });
    const update = () => ScrollTrigger.update();
    const refresh = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    lenis.on('scroll', update);
    window.addEventListener('load', refresh);
    window.addEventListener('resize', refresh);
    const resizeObserver = new ResizeObserver(refresh);
    resizeObserver.observe(document.documentElement);
    return () => {
      window.removeEventListener('load', refresh);
      window.removeEventListener('resize', refresh);
      resizeObserver.disconnect();
      lenis.off('scroll', update);
      lenis.destroy();
    };
  }, []);

  return children;
}
