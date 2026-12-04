import { useState, useEffect, useRef, useCallback, type ReactNode, type CSSProperties } from 'react';

/* ═══════════════════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════════════════ */

export function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

export function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => { setY(window.scrollY); ticking = false; });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return y;
}

export function useScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, 1 - (rect.top + rect.height * 0.3) / vh));
      setProgress(p);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return { ref, progress };
}

/* ═══════════════════════════════════════════════════════
   ANIMATION COMPONENTS
   ═══════════════════════════════════════════════════════ */

type Direction = 'up' | 'down' | 'left' | 'right' | 'scale' | 'rotate';

const initialStyles: Record<Direction, CSSProperties> = {
  up:     { opacity: 0, transform: 'translateY(60px)' },
  down:   { opacity: 0, transform: 'translateY(-60px)' },
  left:   { opacity: 0, transform: 'translateX(-60px)' },
  right:  { opacity: 0, transform: 'translateX(60px)' },
  scale:  { opacity: 0, transform: 'scale(0.85)' },
  rotate: { opacity: 0, transform: 'scale(0.85) rotate(-4deg)' },
};

const visibleStyle: CSSProperties = { opacity: 1, transform: 'translateY(0) translateX(0) scale(1) rotate(0deg)' };

export function Reveal({ children, className = '', delay = 0, direction = 'up', duration = 800 }: {
  children: ReactNode; className?: string; delay?: number; direction?: Direction; duration?: number;
}) {
  const { ref, visible } = useInView(0.12);
  return (
    <div ref={ref} className={className} style={{
      ...(visible ? visibleStyle : initialStyles[direction]),
      transition: `all ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms`,
      willChange: 'transform, opacity',
    }}>
      {children}
    </div>
  );
}

export function Parallax({ children, speed = 0.3, className = '' }: {
  children: ReactNode; speed?: number; className?: string;
}) {
  const { ref, progress } = useScrollProgress();
  const offset = (progress - 0.5) * speed * 200;
  return (
    <div ref={ref} className={className} style={{
      transform: `translate3d(0, ${offset}px, 0)`,
      willChange: 'transform',
    }}>
      {children}
    </div>
  );
}

export function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const { ref, visible } = useInView();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = Math.ceil(target / 50);
    const id = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(id); }
      else setCount(start);
    }, 25);
    return () => clearInterval(id);
  }, [visible, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

export function TextReveal({ text, className = '', innerClassName = '', delayBase = 0, style = {} }: {
  text: string; className?: string; innerClassName?: string; delayBase?: number; style?: React.CSSProperties;
}) {
  const { ref, visible } = useInView(0.2);
  const words = text.split(' ');
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <span
            className={`inline-block transition-transform duration-700 ease-out ${innerClassName}`}
            style={{
              transform: visible ? 'translateY(0)' : 'translateY(110%)',
              transitionDelay: `${delayBase + i * 60}ms`,
              ...style,
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

export function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`,
      transition: 'transform 0.1s ease-out',
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setStyle({ transform: 'perspective(800px) rotateY(0) rotateX(0) scale(1)', transition: 'transform 0.5s ease-out' });
  }, []);

  return (
    <div ref={cardRef} className={className} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} style={style}>
      {children}
    </div>
  );
}

export function FloatingShapes() {
  const scrollY = useScrollY();
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <div className="absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald-500/10 blur-3xl"
        style={{ transform: `translate3d(${Math.sin(scrollY * 0.002) * 30}px, ${scrollY * 0.08}px, 0)` }} />
      <div className="absolute top-1/3 -right-32 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-amber-500/10 blur-3xl"
        style={{ transform: `translate3d(${Math.cos(scrollY * 0.003) * 20}px, ${scrollY * -0.06}px, 0)` }} />
      <div className="absolute bottom-0 left-1/4 w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-emerald-600/5 blur-3xl"
        style={{ transform: `translate3d(${Math.sin(scrollY * 0.004) * 25}px, ${scrollY * 0.04}px, 0)` }} />
    </div>
  );
}

export function ScrollProgressBar() {
  const scrollY = useScrollY();
  const [maxScroll, setMaxScroll] = useState(1);
  useEffect(() => {
    const update = () => setMaxScroll(document.documentElement.scrollHeight - window.innerHeight);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const pct = Math.min(100, (scrollY / maxScroll) * 100);
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent">
      <div className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-[width] duration-100"
        style={{ width: `${pct}%` }} />
    </div>
  );
}
