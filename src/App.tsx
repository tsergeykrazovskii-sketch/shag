import { useState, useEffect, useRef, useCallback, type ReactNode, type CSSProperties } from 'react';

/* ═══════════════════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════════════════ */

function useInView(threshold = 0.15) {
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

function useScrollY() {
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

function useScrollProgress() {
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

function Reveal({ children, className = '', delay = 0, direction = 'up', duration = 800 }: {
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

function Parallax({ children, speed = 0.3, className = '' }: {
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

function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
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

function TextReveal({ text, className = '', innerClassName = '', delayBase = 0, style = {} }: {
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

function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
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

function HeroBackground() {
  const scrollY = useScrollY();
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img
        src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80"
        alt=""
        className="absolute inset-0 w-full h-[120%] object-cover"
        style={{ transform: `translate3d(0, ${scrollY * 0.35}px, 0)` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060b09]/85 via-[#060b09]/60 to-[#060b09]"
        style={{ transform: `translate3d(0, ${scrollY * 0.15}px, 0)` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/40 to-transparent" />
    </div>
  );
}

function FloatingShapes() {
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

function ScrollProgressBar() {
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

/* ═══════════════════════════════════════════════════════
   LOGO SVG
   ═══════════════════════════════════════════════════════ */

function LogoSVG({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 22C4 22 8 14 18 14" stroke="url(#lg1)" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M32 22C32 22 28 14 18 14" stroke="url(#lg2)" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="4" y1="22" x2="32" y2="22" stroke="url(#lg3)" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="12" cy="18" r="1" fill="#10b981" opacity="0.8"/>
      <circle cx="15" cy="16" r="0.8" fill="#10b981" opacity="0.6"/>
      <circle cx="21" cy="16" r="0.8" fill="#f59e0b" opacity="0.6"/>
      <circle cx="24" cy="18" r="1" fill="#f59e0b" opacity="0.8"/>
      <line x1="10" y1="22" x2="10" y2="26" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="26" y1="22" x2="26" y2="26" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/>
      <defs>
        <linearGradient id="lg1" x1="4" y1="18" x2="18" y2="18">
          <stop offset="0%" stopColor="#10b981"/><stop offset="100%" stopColor="#14b8a6"/>
        </linearGradient>
        <linearGradient id="lg2" x1="18" y1="18" x2="32" y2="18">
          <stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#fbbf24"/>
        </linearGradient>
        <linearGradient id="lg3" x1="4" y1="22" x2="32" y2="22">
          <stop offset="0%" stopColor="#10b981"/><stop offset="50%" stopColor="#14b8a6"/><stop offset="100%" stopColor="#f59e0b"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════
   APP
   ═══════════════════════════════════════════════════════ */

function App() {
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setFormData({ name: '', phone: '', message: '' });
  };

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Обо мне', id: 'about' },
    { label: 'Услуги', id: 'services' },
    { label: 'Отзывы', id: 'reviews' },
    { label: 'Контакты', id: 'contacts' },
  ];

  return (
    <div className="min-h-screen bg-[#060b09] text-white overflow-x-hidden">
      <ScrollProgressBar />

      {/* ═══════ NAV ═══════ */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-[#060b09]/70 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button onClick={() => scrollTo('hero')} className="flex items-center gap-2.5 group">
            <div className="relative w-9 h-9 flex items-center justify-center">
              <div className="transition-transform group-hover:scale-110">
                <LogoSVG size={36} />
              </div>
            </div>
            <span className="text-lg font-bold tracking-tight hidden sm:inline">Маргарита</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className="text-sm text-gray-400 hover:text-white transition-colors relative group">
                {l.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-emerald-400 group-hover:w-full transition-all duration-300" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => scrollTo('form')}
              className="hidden sm:inline-flex bg-emerald-500 hover:bg-emerald-400 text-[#060b09] font-semibold text-sm px-5 py-2 rounded-full transition-all hover:shadow-lg hover:shadow-emerald-500/25">
              Обсудить проект
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-white/10 hover:border-white/25 transition-colors"
              aria-label="Меню">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        <div className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? 'max-h-80 border-t border-white/[0.06]' : 'max-h-0'}`}>
          <div className="px-4 py-4 space-y-3 bg-[#060b09]/95 backdrop-blur-xl">
            {navLinks.map(l => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className="block w-full text-left text-gray-300 hover:text-white py-1.5 transition-colors">
                {l.label}
              </button>
            ))}
            <button onClick={() => scrollTo('form')} className="w-full bg-emerald-500 text-[#060b09] font-semibold py-2.5 rounded-full mt-2">
              Обсудить проект
            </button>
          </div>
        </div>
      </nav>

      {/* ═══════ HERO ═══════ */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center pt-16">
        <HeroBackground />
        <FloatingShapes />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <Reveal direction="scale" delay={0}>
            <div className="inline-flex items-center gap-2 mb-6 sm:mb-8 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-emerald-300 text-xs sm:text-sm font-medium">Открыта для новых проектов</span>
            </div>
          </Reveal>

          <Reveal direction="up" delay={150}>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.15] tracking-tight mb-5 sm:mb-6">
              <TextReveal text="Хороший контент" delayBase={200} className="block" />
              <span className="block mt-1 sm:mt-2">
                <TextReveal text="нужен" delayBase={450} />{' '}
                <span className="text-transparent bg-clip-text" style={{
                  backgroundImage: 'linear-gradient(135deg, #059669 0%, #14b8a6 20%, #22d3ee 40%, #38bdf8 55%, #fbbf24 75%, #f97316 100%)'
                }}>
                  <TextReveal text="всегда" delayBase={600} innerClassName="text-transparent bg-clip-text" style={{
                    backgroundImage: 'linear-gradient(135deg, #059669 0%, #14b8a6 20%, #22d3ee 40%, #38bdf8 55%, #fbbf24 75%, #f97316 100%)',
                    WebkitBackgroundClip: 'text',
                  }} />
                </span>
              </span>
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="text-base sm:text-lg md:text-xl text-gray-300/90 max-w-3xl mx-auto mb-8 sm:mb-10 leading-relaxed">
              Я&nbsp;Маргарита&nbsp;— B2B Content Strategist. Помогаю технологическим и&nbsp;экспертным компаниям объяснять ценность сложных продуктов через понятный и&nbsp;эффективный контент.
            </p>
          </Reveal>

          <Reveal delay={450} direction="up">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button onClick={() => scrollTo('form')}
                className="group relative inline-flex items-center justify-center bg-gradient-to-r from-emerald-500 to-emerald-400 text-[#060b09] font-bold px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-base sm:text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/30 hover:scale-105 active:scale-100">
                Обсудить проект
                <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <a href="https://t.me/MargaritaShagotskaya" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center border-2 border-white/20 hover:border-white/40 text-white font-semibold px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-base sm:text-lg transition-all duration-300 hover:bg-white/5 backdrop-blur-sm">
                <svg className="w-5 h-5 mr-2 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>
                Написать в Telegram
              </a>
            </div>
          </Reveal>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
          <button onClick={() => scrollTo('stats')} className="flex flex-col items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors">
            <span className="text-[10px] sm:text-xs tracking-widest uppercase">Подробнее</span>
            <svg className="w-4 h-4 sm:w-5 sm:h-5 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        </div>
      </section>

      {/* ═══════ STATS ═══════ */}
      <section id="stats" className="relative py-14 sm:py-20 border-y border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/30 via-transparent to-amber-950/20" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <Reveal delay={0} direction="up">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                  <Counter target={10} suffix=" лет" />
                </div>
                <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-2">Опыт в контент-стратегии</p>
              </div>
            </Reveal>
            <Reveal delay={100} direction="up">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                  <Counter target={4} suffix="+" />
                </div>
                <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-2">Отрасли: SaaS, BI, Pharma</p>
              </div>
            </Reveal>
            <Reveal delay={200} direction="up">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                  <Counter target={2} suffix="" />
                </div>
                <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-2">Языка: RU &amp; EN</p>
              </div>
            </Reveal>
            <Reveal delay={300} direction="up">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                  360°
                </div>
                <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-2">От стратегии до реализации</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════ ABOUT ═══════ */}
      <section id="about" className="relative py-20 sm:py-28 px-4 sm:px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-950/10 to-transparent" />
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <Reveal direction="left">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-emerald-500/20 to-amber-500/20 rounded-3xl blur-2xl" />
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=800&fit=crop&crop=face&q=80"
                    alt="Маргарита — B2B Content Strategist"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-2xl p-4 sm:p-5 shadow-2xl shadow-emerald-500/20">
                  <div className="text-center">
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#060b09]">10+</div>
                    <div className="text-xs sm:text-sm font-semibold text-[#060b09]/80">лет опыта</div>
                  </div>
                </div>
              </div>
            </Reveal>

            <div>
              <Reveal direction="right">
                <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Обо мне</p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-6">
                  Привет! Я{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">Маргарита</span>
                </h2>
              </Reveal>

              <Reveal direction="right" delay={100}>
                <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-4">
                  Я&nbsp;B2B Content Strategist с&nbsp;10-летним опытом создания контента для технологических и&nbsp;экспертных компаний. Работала с&nbsp;проектами в&nbsp;сферах <span className="text-emerald-400 font-semibold">SaaS, кастомной разработки, BI/DWH и&nbsp;фармацевтики.</span>
                </p>
              </Reveal>

              <Reveal direction="right" delay={200}>
                <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-6">
                  Мой опыт включает работу в&nbsp;связке с&nbsp;маркетингом и&nbsp;продажами, создание продуктовых материалов, презентаций, кейсов, аналитических статей, обзоров, интервью, блогов и&nbsp;контента для социальных сетей. Также занимаюсь подготовкой печатных материалов, мерча и&nbsp;координацией работы с&nbsp;дизайнерами.
                </p>
              </Reveal>

              <Reveal direction="right" delay={300}>
                <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-6">
                  В&nbsp;своей работе объединяю стратегическое мышление, исследование аудитории и&nbsp;навыки сторителлинга. Верю, что сильный B2B-контент должен быть не&nbsp;только профессиональным, но&nbsp;и&nbsp;понятным, полезным и&nbsp;ориентированным на&nbsp;реальные задачи людей, которые принимают решения.
                </p>
              </Reveal>

              <Reveal direction="right" delay={400}>
                <div className="flex flex-wrap gap-2 mb-6">
                  {['SaaS', 'Custom Dev', 'BI/DWH', 'Pharma', 'ABM', 'RU & EN'].map(tag => (
                    <span key={tag} className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-white/[0.05] border border-white/[0.1] text-gray-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal direction="right" delay={500}>
                <button onClick={() => scrollTo('form')}
                  className="group inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-400 text-[#060b09] font-bold px-6 sm:px-7 py-3 sm:py-3.5 rounded-full transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/30 hover:scale-105">
                  Обсудить проект
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ SERVICES ═══════ */}
      <section id="services" className="relative py-20 sm:py-28 px-4 sm:px-6">
        <FloatingShapes />
        <div className="relative z-10 max-w-7xl mx-auto">
          <Parallax speed={0.15} className="text-center mb-12 sm:mb-16 md:mb-20">
            <Reveal direction="up">
              <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Услуги</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                Чем я могу{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">помочь</span>
              </h2>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto">
                От стратегии до готовых материалов — закрываю полный цикл работы с контентом
              </p>
            </Reveal>
          </Parallax>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
            <Reveal delay={0} direction="left">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-400/10 flex items-center justify-center mb-4 sm:mb-5 text-emerald-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Контент-стратегии</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">Разрабатываю стратегии с&nbsp;учётом целей бизнеса, аудитории и&nbsp;этапов клиентского пути. От&nbsp;исследования до&nbsp;дорожной карты.</p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={120} direction="up">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-amber-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-amber-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-400/10 flex items-center justify-center mb-4 sm:mb-5 text-amber-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Ценностный контент</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">Нахожу ключевые смыслы и&nbsp;создаю материалы, которые раскрывают ценность продукта для разных сегментов аудитории.</p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={240} direction="right">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-400/10 flex items-center justify-center mb-4 sm:mb-5 text-emerald-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Account-Based Marketing</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">Создаю персонализированные материалы для ключевых клиентов в&nbsp;рамках ABM-подхода.</p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={360} direction="left">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-amber-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-amber-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-400/10 flex items-center justify-center mb-4 sm:mb-5 text-amber-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Локализация контента</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">Адаптирую контент для разных рынков и&nbsp;культурных особенностей. Работаю на&nbsp;русском и&nbsp;английском языках.</p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={480} direction="up">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-400/10 flex items-center justify-center mb-4 sm:mb-5 text-emerald-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.4-2.133a4.5 4.5 0 011.13-1.897l8.093-8.093zm0 0L19.5 3.187M3 3v18h18" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Полный цикл производства</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">От&nbsp;идеи и&nbsp;структуры до&nbsp;готового материала: статьи, кейсы, обзоры, интервью, блоги, презентации, печатные материалы.</p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={600} direction="right">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-amber-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-amber-500/5">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-400/10 flex items-center justify-center mb-4 sm:mb-5 text-amber-400 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Координация команды</h3>
                  <p className="text-gray-400 leading-relaxed text-sm sm:text-base">Работаю в&nbsp;связке с&nbsp;маркетингом, продажами и&nbsp;дизайнерами. Координирую производство мерча и&nbsp;печатных материалов.</p>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════ REVIEWS ═══════ */}
      <section id="reviews" className="relative py-20 sm:py-28 px-4 sm:px-6">
        <FloatingShapes />
        <div className="relative z-10 max-w-7xl mx-auto">
          <Parallax speed={0.1} className="text-center mb-12 sm:mb-16 md:mb-20">
            <Reveal direction="up">
              <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Отзывы</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                Что говорят{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">клиенты</span>
              </h2>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-xl mx-auto">
                Результаты работы с технологическими и экспертными компаниями
              </p>
            </Reveal>
          </Parallax>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
            <Reveal delay={0} direction="left">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-500">
                  <div className="absolute top-4 right-5 text-5xl sm:text-6xl font-serif text-white/[0.04] leading-none select-none">"</div>
                  <div className="flex items-center gap-0.5 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, j) => (
                      <svg key={j} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-300 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">«Маргарита помогла нам выстроить контент-стратегию для SaaS-продукта. Она не&nbsp;просто пишет тексты&nbsp;— она погружается в&nbsp;продукт, находит ключевые смыслы и&nbsp;упаковывает их&nbsp;так, что даже сложные технические вещи становятся понятными.»</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400/30 to-emerald-600/30 flex items-center justify-center shrink-0">
                      <span className="text-emerald-300 font-bold text-sm">АК</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Алексей К.</p>
                      <p className="text-gray-500 text-xs">CMO, SaaS-компания</p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={120} direction="up">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-500">
                  <div className="absolute top-4 right-5 text-5xl sm:text-6xl font-serif text-white/[0.04] leading-none select-none">"</div>
                  <div className="flex items-center gap-0.5 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, j) => (
                      <svg key={j} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-300 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">«Работали с&nbsp;Маргаритой над серией кейсов и&nbsp;аналитических статей для BI-направления. Результат превзошёл ожидания: материалы используют и&nbsp;маркетинг, и&nbsp;продажи, и&nbsp;даже продукт. Она умеет говорить на&nbsp;языке разных аудиторий.»</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400/30 to-amber-600/30 flex items-center justify-center shrink-0">
                      <span className="text-amber-300 font-bold text-sm">ДМ</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Дмитрий М.</p>
                      <p className="text-gray-500 text-xs">Head of Marketing, BI/DWH</p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={240} direction="right">
              <TiltCard className="h-full">
                <div className="group relative h-full p-5 sm:p-6 md:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-500">
                  <div className="absolute top-4 right-5 text-5xl sm:text-6xl font-serif text-white/[0.04] leading-none select-none">"</div>
                  <div className="flex items-center gap-0.5 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, j) => (
                      <svg key={j} className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-300 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">«Маргарита разработала для нас ABM-материалы под ключевых клиентов. Персонализация на&nbsp;высшем уровне: каждый документ учитывает специфику бизнеса адресата. Конверсия на&nbsp;встречах выросла значительно.»</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400/30 to-amber-400/30 flex items-center justify-center shrink-0">
                      <span className="text-emerald-300 font-bold text-sm">ЕС</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Елена С.</p>
                      <p className="text-gray-500 text-xs">Sales Director, Custom Dev</p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════ FAQ ═══════ */}
      <section id="faq" className="relative py-20 sm:py-28 px-4 sm:px-6">
        <FloatingShapes />
        <div className="relative z-10 max-w-4xl mx-auto">
          <Parallax speed={0.12} className="text-center mb-12 sm:mb-16">
            <Reveal direction="up">
              <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Частые вопросы</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                Отвечаю на{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">ваши вопросы</span>
              </h2>
            </Reveal>
          </Parallax>

          <div className="space-y-4">
            <Reveal delay={0} direction="up">
              <details className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 sm:p-6 font-semibold text-base sm:text-lg list-none">
                  <span>С какими компаниями вы работаете?</span>
                  <svg className="w-5 h-5 text-emerald-400 transition-transform group-open:rotate-180 shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-gray-400 leading-relaxed">
                  В основном это технологические и экспертные компании: SaaS-продукты, кастомная разработка, BI/DWH-решения, фармацевтика. Но я открыта к проектам в разных отраслях — главное, чтобы продукт был сложным и требовал грамотной упаковки смыслов.
                </div>
              </details>
            </Reveal>

            <Reveal delay={100} direction="up">
              <details className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 sm:p-6 font-semibold text-base sm:text-lg list-none">
                  <span>Как выглядит процесс работы?</span>
                  <svg className="w-5 h-5 text-emerald-400 transition-transform group-open:rotate-180 shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-gray-400 leading-relaxed">
                  Начинаем с брифа и погружения в продукт. Далее — исследование аудитории, анализ конкурентов и формирование контент-стратегии. После согласования подхожу к производству: от структуры и драфта до финального материала. Координирую работу с дизайнерами при необходимости.
                </div>
              </details>
            </Reveal>

            <Reveal delay={200} direction="up">
              <details className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 sm:p-6 font-semibold text-base sm:text-lg list-none">
                  <span>Вы работаете только на русском?</span>
                  <svg className="w-5 h-5 text-emerald-400 transition-transform group-open:rotate-180 shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-gray-400 leading-relaxed">
                  Нет, работаю на русском и английском языках. Могу создавать контент с нуля на любом из двух языков, а также адаптировать и локализовать материалы для разных рынков с учётом культурных особенностей.
                </div>
              </details>
            </Reveal>

            <Reveal delay={300} direction="up">
              <details className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 sm:p-6 font-semibold text-base sm:text-lg list-none">
                  <span>Какие форматы контента вы создаёте?</span>
                  <svg className="w-5 h-5 text-emerald-400 transition-transform group-open:rotate-180 shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-gray-400 leading-relaxed">
                  Полный спектр: продуктовые материалы, презентации, кейсы, аналитические статьи, обзоры рынка, интервью с экспертами, блоги, контент для социальных сетей, ABM-материалы, печатные издания и мерч. Также координирую работу с дизайнерами.
                </div>
              </details>
            </Reveal>

            <Reveal delay={400} direction="up">
              <details className="group rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] transition-all duration-300">
                <summary className="flex items-center justify-between cursor-pointer p-5 sm:p-6 font-semibold text-base sm:text-lg list-none">
                  <span>Можно ли заказать только стратегию без производства?</span>
                  <svg className="w-5 h-5 text-emerald-400 transition-transform group-open:rotate-180 shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-gray-400 leading-relaxed">
                  Конечно! Могу работать в разных форматах: разработать контент-стратегию, которую ваша команда будет реализовывать самостоятельно, или взять на себя полный цикл — от стратегии до готовых материалов. Обсудим на первой встрече, что подходит именно вам.
                </div>
              </details>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════ CONTACTS ═══════ */}
      <section id="contacts" className="relative py-20 sm:py-28 px-4 sm:px-6 border-y border-white/[0.06]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-950/10 to-transparent" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <Parallax speed={0.1} className="text-center mb-12 sm:mb-14 md:mb-16">
            <Reveal direction="up">
              <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Контакты</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                Свяжитесь{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">со мной</span>
              </h2>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg">Выберите удобный способ связи</p>
            </Reveal>
          </Parallax>

          <div className="grid sm:grid-cols-3 gap-4 sm:gap-5 md:gap-6 max-w-3xl mx-auto">
            <Reveal delay={0} direction="left">
              <a href="tel:+79539727874" className="group flex flex-col items-center p-5 sm:p-6 md:p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-400/10 flex items-center justify-center mb-3 sm:mb-4 text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <p className="font-bold text-sm sm:text-base mb-1">Телефон</p>
                <p className="text-gray-400 text-xs sm:text-sm text-center">+7 (953) 972-78-74</p>
              </a>
            </Reveal>

            <Reveal delay={100} direction="up">
              <a href="https://t.me/MargaritaShagotskaya" target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center p-5 sm:p-6 md:p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-blue-400/30 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-400/10 flex items-center justify-center mb-3 sm:mb-4 text-blue-400 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                  </svg>
                </div>
                <p className="font-bold text-sm sm:text-base mb-1">Telegram</p>
                <p className="text-gray-400 text-xs sm:text-sm text-center break-all">@MargaritaShagotskaya</p>
              </a>
            </Reveal>

            <Reveal delay={200} direction="right">
              <a href="https://wa.me/79539727874" target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center p-5 sm:p-6 md:p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-green-400/30 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-green-400/10 flex items-center justify-center mb-3 sm:mb-4 text-green-400 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <p className="font-bold text-sm sm:text-base mb-1">WhatsApp</p>
                <p className="text-gray-400 text-xs sm:text-sm text-center break-all">@MargaritaShagotskaya</p>
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════ FORM ═══════ */}
      <section id="form" className="relative py-20 sm:py-28 px-4 sm:px-6">
        <FloatingShapes />
        <div className="relative z-10 max-w-2xl mx-auto">
          <Parallax speed={0.08} className="text-center mb-10 sm:mb-12">
            <Reveal direction="up">
              <p className="text-amber-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Обсудить проект</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                Расскажите о{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">вашей задаче</span>
              </h2>
              <p className="text-gray-400 text-sm sm:text-base md:text-lg">
                Оставьте заявку — я свяжусь с вами в течение дня и мы обсудим, как я могу помочь
              </p>
            </Reveal>
          </Parallax>

          <Reveal direction="scale" delay={100}>
            <div className="p-5 sm:p-7 md:p-10 rounded-3xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm relative overflow-hidden">
              <div className="absolute -top-px -left-px w-24 h-24 sm:w-32 sm:h-32 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-px -right-px w-24 h-24 sm:w-32 sm:h-32 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

              {submitted ? (
                <div className="text-center py-8 sm:py-10 md:py-14 relative z-10">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-400/15 flex items-center justify-center mx-auto mb-4 sm:mb-5">
                    <svg className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">Заявка отправлена!</h3>
                  <p className="text-gray-400 text-sm sm:text-base md:text-lg">Свяжусь с вами в ближайшее время</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 relative z-10">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">Ваше имя</label>
                    <input type="text" required value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Как к вам обращаться?"
                      className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20 transition-all text-base" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">Телефон</label>
                    <input type="tel" required value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+7 (___) ___-__-__"
                      className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20 transition-all text-base" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">
                      О проекте <span className="text-gray-500 font-normal">(необязательно)</span>
                    </label>
                    <textarea rows={3} value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Расскажите о вашей компании и задачах..."
                      className="w-full px-4 py-3 sm:py-3.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/20 transition-all resize-none text-base" />
                  </div>
                  <button type="submit"
                    className="w-full relative group bg-gradient-to-r from-emerald-500 to-emerald-400 text-[#060b09] font-bold py-3.5 sm:py-4 rounded-xl text-base sm:text-lg transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/25 active:scale-[0.98] overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="relative z-10">Отправить заявку →</span>
                  </button>
                  <p className="text-center text-gray-500 text-[11px] sm:text-xs leading-relaxed">
                    Нажимая кнопку, вы соглашаетесь с&nbsp;обработкой персональных данных
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="py-8 sm:py-10 px-4 sm:px-6 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoSVG size={24} />
            <span className="text-sm font-semibold text-gray-400">Маргарита</span>
            <span className="text-gray-600 text-sm hidden sm:inline">• B2B Content Strategist</span>
          </div>
          <p className="text-gray-500 text-xs sm:text-sm text-center sm:text-right">
            © 2026 Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
