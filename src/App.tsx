import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ISTAnalogClock } from './components/ISTAnalogClock';

interface WatchCard {
  id: string;
  name: string;
  src: string;
  text: string;
}

const WATCHES: WatchCard[] = [
  {
    id: 'heritage-saddle',
    name: 'Heritage Saddle',
    src: '/watch-1.jpg',
    text: 'Round, unfussy and inky of dial, on stitched leather. The quiet uncle of the bunch.',
  },
  {
    id: 'monolith-bronze',
    name: 'Monolith Bronze',
    src: '/watch-2.jpg',
    text: 'All facets and screwheads, pouring straight into its bracelet. Rather a handsome brute.',
  },
  {
    id: 'meridian-digital',
    name: 'Meridian Digital',
    src: '/watch-3.jpg',
    text: 'Hour, date, battery and your daily trudge, boxed in squared-off metal.',
  },
  {
    id: 'atelier-mechanical',
    name: 'Atelier Mechanical',
    src: '/watch-4.jpg',
    text: 'Angles stacked upon angles, round a dial that descends like a little amphitheatre.',
  },
];

const PILLARS = [
  {
    title: 'Old-World Girth',
    body: 'A modest 36mm to 38mm, slipping demurely under a shirt cuff. No dinner plates, no braggadocio.',
  },
  {
    title: 'A Ripening Patina',
    body: 'Brushed bronze hues, sun-toasted dials and pliant saddle leather, all growing swarthier and more raffish as the years trot by.',
  },
  {
    title: 'Fit for the Hurly-Burly',
    body: 'Sturdy enough for daily skirmishes and legible at a squint, from the workbench to the railway platform to last orders.',
  },
];

const DAY_ROWS = [
  {
    title: 'Studio',
    body: 'Lies doggo under your cuff while you fiddle, sketch and tinker.',
  },
  {
    title: 'Travel',
    body: 'One bleary glance will do, whichever platform you’ve tumbled onto.',
  },
  {
    title: 'Evening',
    body: 'Glows like old brandy once the lamps are dimmed.',
  },
];

const REVEAL_WORDS = [
  'Some',
  'things',
  'ought',
  'to',
  'outlive',
  'the',
  'chap',
  'who',
  'bought',
  'them.',
];

const LIFE_CHAPTERS = [
  {
    heading: 'A biography in four quarters.',
    body: 'Scroll, and give the hand a nudge.',
    isMain: true,
  },
  {
    heading: 'The maiden morning',
    body: 'Spick, span and faintly smug, without a blemish to its name.',
    isMain: false,
  },
  {
    heading: 'A twelvemonth hence',
    body: 'Nicked by a doorframe, a bicycle and one regrettable wedding.',
    isMain: false,
  },
  {
    heading: 'A decade’s mischief',
    body: 'Mellowed, burnished and so thoroughly yours that lending it feels preposterous.',
    isMain: false,
  },
  {
    heading: 'The bequest',
    body: 'Passed to some young scallywag, who will promptly scratch it afresh.',
    isMain: false,
  },
];

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const revealRef = useRef<HTMLElement>(null);
  const lifeRef = useRef<HTMLElement>(null);
  const dragFromRef = useRef<{ y: number; top: number } | null>(null);

  const [openIndex, setOpenIndex] = useState<number>(0);
  const [revealProgress, setRevealProgress] = useState<number>(0);
  const [strokeProgress, setStrokeProgress] = useState<number>(0);
  const [lifeStep, setLifeStep] = useState<number>(0);
  const [lifeDrawProgress, setLifeDrawProgress] = useState<number>(0);
  const [lifeContainProgress, setLifeContainProgress] = useState<number>(0);
  const [scrollProg, setScrollProg] = useState<number>(0);
  const [yourTime, setYourTime] = useState<string>(() =>
    new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
  );

  useEffect(() => {
    const formatNow = () =>
      new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());

    setYourTime(formatNow());
    const id = window.setInterval(() => {
      setYourTime(formatNow());
    }, 1000 * 15);

    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const updateScrollDriven = () => {
      // Overall page scroll progress (for top bar & custom thumb)
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const currentTop = window.scrollY || doc.scrollTop || 0;
      setScrollProg(Math.max(0, Math.min(1, currentTop / maxScroll)));

      // Word-by-word reveal + ribbon stroke progress
      if (revealRef.current) {
        const box = revealRef.current.getBoundingClientRect();
        const stickyEl = revealRef.current.firstElementChild as HTMLElement | null;
        const pinH = stickyEl ? stickyEl.offsetHeight : window.innerHeight;
        const run = Math.max(1, box.height - pinH);
        const progress = Math.max(0, Math.min(1, -box.top / run));
        setRevealProgress(progress);

        // Ribbon stroke draws smoothly from entry through contain end
        const strokeStart = window.innerHeight * 0.6;
        const strokeEnd = -(box.height - pinH);
        const sProg = Math.max(
          0,
          Math.min(1, (strokeStart - box.top) / Math.max(1, strokeStart - strokeEnd))
        );
        setStrokeProgress(sProg);
      }

      // Life of a watch 5-step dial progress + guilloché line-draw + radial wipe reveal
      if (lifeRef.current) {
        const box = lifeRef.current.getBoundingClientRect();
        const stickyEl = lifeRef.current.firstElementChild as HTMLElement | null;
        const pinH = stickyEl ? stickyEl.offsetHeight : window.innerHeight;
        const run = Math.max(1, box.height - pinH);
        const progress = Math.max(0, Math.min(1, -box.top / run));
        setLifeContainProgress(progress);

        // Chapters start cleanly once the dial wipe finishes and words arrive (~0.38 -> 1.0)
        const chapterNorm = Math.max(0, Math.min(1, (progress - 0.38) / 0.62));
        const step = progress < 0.38 ? 0 : Math.min(4, Math.floor(chapterNorm * 5));
        setLifeStep((prev) => (prev !== step ? step : prev));

        // Guilloché ellipses trace smoothly as section enters through contain 10-18%
        const drawStart = window.innerHeight * 0.7;
        const drawEnd = -run * 0.16;
        const dProg = Math.max(
          0,
          Math.min(1, (drawStart - box.top) / Math.max(1, drawStart - drawEnd))
        );
        setLifeDrawProgress(dProg);
      }
    };

    lenis.on('scroll', updateScrollDriven);
    window.addEventListener('scroll', updateScrollDriven, { passive: true });
    window.addEventListener('resize', updateScrollDriven, { passive: true });
    updateScrollDriven();

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollDriven);
      window.removeEventListener('resize', updateScrollDriven);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const sc = document.scrollingElement || document.documentElement;
    dragFromRef.current = { y: e.clientY, top: sc.scrollTop };
  };

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !dragFromRef.current) return;
    const sc = document.scrollingElement || document.documentElement;
    const maxScroll = Math.max(0, sc.scrollHeight - sc.clientHeight);
    const trackH = Math.max(1, window.innerHeight - 96);
    const nextTop =
      dragFromRef.current.top + ((e.clientY - dragFromRef.current.y) * maxScroll) / trackH;
    const clamped = Math.max(0, Math.min(maxScroll, nextTop));
    if (lenisRef.current) {
      lenisRef.current.scrollTo(clamped, { immediate: true });
    } else {
      sc.scrollTop = clamped;
    }
  };

  const handleNavigate = (id: string) => {
    const lenis = lenisRef.current;

    if (id === 'home') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.0 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { duration: 1.0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handDeg = `${lifeStep * 90}deg`;
  const driftDeg = `${lifeStep * 12}deg`;
  const ribbonOffset = 1.02 * (1 - strokeProgress);
  const doneWidth = `${scrollProg * 100}%`;
  const thumbTop = `calc((100% - 96px) * ${scrollProg})`;
  const GUILLOCHE_ANGLES = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];

  // Radial clock-sweep wipe math (contain 19% -> 33%)
  const wipeT = Math.max(0, Math.min(1, (lifeContainProgress - 0.19) / 0.14));
  const wipeOffset = 1.001 * (1 - wipeT);
  const needleDeg = `${wipeT * 360}deg`;
  const needleOpacity = wipeT <= 0.02 || wipeT >= 0.97 ? 0 : 1;
  const fullOpacity = wipeT >= 0.96 ? 1 : 0;

  // Time markers & hand appear only after the dial circle has fully formed (contain 33% -> 38%)
  const partsT = Math.max(0, Math.min(1, (lifeContainProgress - 0.33) / 0.05));
  const partsScale = 0.92 + partsT * 0.08;

  // Words entrance after wipe (contain 38% -> 42%)
  const wordsT = Math.max(0, Math.min(1, (lifeContainProgress - 0.34) / 0.08));
  const wordsY = `${(1 - wordsT) * 24}px`;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#3D0C11] text-[#F1E7DA]">
      {/* First Screen: Header + Hero fitted cleanly inside 100vh */}
      <div className="flex min-h-screen flex-col">
        <header
          id="home"
          className="flex flex-col items-center gap-3 px-[clamp(20px,4.5vw,64px)] pt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:pt-0"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('home');
            }}
            className="font-condensed text-[clamp(34px,3vw,44px)] font-bold leading-none tracking-[-0.02em] text-[#F1E7DA] sm:pt-5"
          >
            Steer
          </a>

          <nav
            aria-label="Primary navigation"
            className="flex items-center justify-center gap-1 rounded-full bg-[#F1E7DA] px-2.5 py-2 text-[15px] font-medium sm:rounded-t-none sm:rounded-b-[36px] sm:px-4 sm:pt-3.5 sm:pb-3.5 sm:text-[17px]"
          >
            <a
              href="#home"
              aria-current="page"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('home');
              }}
              className="steer-nav-link"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('about');
              }}
              className="steer-nav-link"
            >
              About us
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('contact');
              }}
              className="steer-nav-link"
            >
              Contact
            </a>
          </nav>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-9 px-[clamp(20px,4.5vw,64px)] pt-6 pb-10 sm:gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-6">
          <div className="flex w-full min-w-0 max-w-[660px] flex-col gap-4 sm:gap-5 lg:flex-[1_1_320px] lg:gap-6">
            <h1
              className="font-condensed m-0 font-semibold tracking-[-0.025em] text-[#F1E7DA]"
              style={{
                fontSize: 'clamp(42px, min(7.2vw, 11.2vh), 112px)',
                lineHeight: 0.92,
              }}
            >
              An heirloom for whoever comes next, wrought by the young.
            </h1>
            <p className="m-0 max-w-[460px] text-[clamp(15px,1.25vw,18px)] font-light leading-[1.55] text-[#DCC7BC]">
              We pinched the proportions from your grandfather&rsquo;s wrist,
              warmed up the metal, and built the lot for people who sprint for
              trains and sup at unholy hours.
            </p>
          </div>

          <div className="mx-auto w-full max-w-[min(68vw,34vh,280px)] shrink-0 sm:max-w-[min(48vw,46vh,380px)] lg:mx-0 lg:max-w-[min(42vw,66vh,560px)]">
            <ISTAnalogClock />
          </div>
        </main>
      </div>

      {/* The Menagerie — Expandable Accordion Cards */}
      <section
        id="collection"
        aria-label="Watch collection"
        className="px-[clamp(20px,4.5vw,64px)] pb-16 pt-4"
      >
        <h2
          className="font-condensed m-0 mb-8 font-semibold leading-none text-[#F1E7DA]"
          style={{ fontSize: 'clamp(44px, 5vw, 72px)' }}
        >
          The menagerie
        </h2>

        <div className="steer-rail flex h-[700px] gap-2">
          {WATCHES.map((watch, idx) => {
            const isOpen = openIndex === idx;

            return (
              <button
                key={watch.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(idx)}
                onMouseEnter={() => setOpenIndex(idx)}
                className={`steer-card relative cursor-pointer overflow-hidden rounded-[4px] border-0 bg-[#1C0508] p-0 text-left text-[#F1E7DA] ${
                  isOpen ? 'is-open' : ''
                }`}
              >
                <img
                  src={watch.src}
                  alt={`${watch.name} watch`}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    filter: 'brightness(0.84) contrast(1.06)',
                  }}
                />
                <span
                  className="absolute inset-x-0 bottom-0 flex flex-col gap-2 px-6 pt-24 pb-6"
                  style={{
                    background: 'linear-gradient(transparent, rgba(28, 5, 8, 0.94) 60%)',
                  }}
                >
                  <span className="font-condensed text-[30px] font-semibold leading-[1.05]">
                    {watch.name}
                  </span>
                  {isOpen && (
                    <span className="max-w-[360px] text-[17px] font-light leading-[1.5]">
                      {watch.text}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Philosophy and Craft (#about) */}
      <section
        id="about"
        aria-label="Philosophy and craft"
        className="relative bg-[#F1E7DA] px-[clamp(20px,4.5vw,64px)] py-[120px] text-[#3D0C11]"
      >
        <h2
          className="font-condensed m-0 mb-24 font-semibold tracking-[-0.015em] text-[#3D0C11]"
          style={{
            fontSize: 'clamp(42px, 6.4vw, 92px)',
            lineHeight: 0.98,
          }}
        >
          We&rsquo;ve no truck with museum pieces. Ours are convivial things,
          meant to be scuffed, sun-dappled and dragged into every yarn
          you&rsquo;ll later embellish.
        </h2>

        <div className="flex flex-wrap items-stretch gap-16">
          <img
            src="/about-watch.jpg"
            alt="Close view of a brushed bronze watch resting on rock"
            className="min-h-[360px] max-h-[640px] w-full flex-[1_1_320px] min-w-0 rounded-[4px] object-cover"
          />

          <div className="flex flex-[1_1_320px] flex-col justify-between">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="border-t border-[#3D0C11] py-7"
              >
                <h3 className="font-condensed m-0 mb-3 text-[40px] font-semibold leading-none text-[#3D0C11]">
                  {pillar.title}
                </h3>
                <p className="m-0 max-w-[520px] text-[18px] font-normal leading-[1.6] text-[#5E3A38]">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee Band */}
      <div
        aria-label="Scuffs, sunburn, tall tales"
        className="font-condensed overflow-hidden bg-[#5E3A38] py-7 text-[clamp(40px,5.2vw,72px)] font-bold leading-none text-[#DCC7BC]"
      >
        <div className="steer-marquee-track" aria-hidden="true">
          <span className="whitespace-pre">
            Scuffs  &bull;  Sunburn  &bull;  Tall tales  &bull;  Scuffs  &bull;  Sunburn  &bull;  Tall tales  &bull;  
          </span>
          <span className="whitespace-pre">
            Scuffs  &bull;  Sunburn  &bull;  Tall tales  &bull;  Scuffs  &bull;  Sunburn  &bull;  Tall tales  &bull;  
          </span>
        </div>
      </div>

      {/* A Day with Steer */}
      <section
        aria-label="A day with Steer"
        className="bg-[#3D0C11] px-[clamp(20px,4.5vw,64px)] py-[120px]"
      >
        <h2
          className="font-condensed m-0 mb-14 font-semibold leading-none text-[#F1E7DA]"
          style={{ fontSize: 'clamp(44px, 5vw, 72px)' }}
        >
          From cockcrow to carousing.
        </h2>

        {DAY_ROWS.map((row) => (
          <div
            key={row.title}
            className="steer-row flex flex-wrap items-center justify-between gap-4 border-t border-[#8B4A4D] px-4 py-7"
          >
            <h3
              className="font-condensed m-0 font-semibold leading-none"
              style={{ fontSize: 'clamp(56px, 8vw, 112px)' }}
            >
              {row.title}
            </h3>
            <p className="m-0 max-w-[320px] text-[19px] font-light leading-[1.5]">
              {row.body}
            </p>
          </div>
        ))}
      </section>

      {/* Worth Keeping — Word-by-Word Scroll Reveal + Drawing Ribbon Stroke */}
      <section
        ref={revealRef}
        aria-label="Worth keeping"
        className="h-[min(220vh,2000px)] bg-[#1C0508]"
      >
        <div className="sticky top-0 flex min-h-[min(100vh,900px)] items-center justify-center px-[clamp(20px,4.5vw,64px)] py-24 overflow-hidden">
          {/* Desktop horizontal ribbon stroke */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
            fill="none"
          >
            <path
              pathLength={1}
              d="M-80 720 C 240 760, 460 640, 420 480 C 370 270, 130 330, 230 520 C 360 790, 860 860, 1100 640 C 1330 420, 1180 170, 1020 230 C 850 300, 1040 560, 1520 190"
              stroke="#7E2A31"
              strokeWidth="34"
              strokeLinecap="round"
              strokeDasharray="1 2"
              style={{ strokeDashoffset: ribbonOffset }}
            />
          </svg>
          {/* Mobile vertical sweeping ribbon stroke */}
          <svg
            aria-hidden="true"
            viewBox="0 0 430 900"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 block h-full w-full md:hidden"
            fill="none"
          >
            <path
              pathLength={1}
              d="M-40 110 C 180 80, 390 190, 340 310 C 290 430, 60 360, 80 500 C 100 640, 370 600, 350 740 C 330 860, 120 820, -40 870"
              stroke="#7E2A31"
              strokeWidth="24"
              strokeLinecap="round"
              strokeDasharray="1 2"
              style={{ strokeDashoffset: ribbonOffset }}
            />
          </svg>
          <h2
            className="relative m-0 max-w-[900px] text-center font-light tracking-[-0.01em] text-[#F1E7DA]"
            style={{
              fontSize: 'clamp(38px, 5vw, 72px)',
              lineHeight: 1.12,
              fontStretch: '85%',
            }}
          >
            {REVEAL_WORDS.map((word, idx) => {
              const start = idx * 0.085;
              const end = start + 0.14;
              const t = Math.max(0, Math.min(1, (revealProgress - start) / (end - start)));
              const opacity = 0.15 + t * 0.85;

              return (
                <span
                  key={`${word}-${idx}`}
                  className="steer-word"
                  style={{ opacity }}
                >
                  {word}{' '}
                </span>
              );
            })}
          </h2>
        </div>
      </section>

      {/* The Life of a Watch — Radial Sweep Wipe + Guilloché Line-Draw + 5-Step Dial */}
      <section
        ref={lifeRef}
        aria-label="The life of a watch"
        className="h-[min(700vh,5600px)] bg-[#3D0C11] text-[#F1E7DA]"
      >
        <div className="sticky top-0 flex h-[min(100vh,900px)] flex-col items-center justify-center gap-10 overflow-hidden px-[clamp(20px,4.5vw,64px)] py-8 text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
            style={{
              WebkitMaskImage: 'linear-gradient(transparent, #000 30%, #000 80%, transparent)',
              maskImage: 'linear-gradient(transparent, #000 30%, #000 80%, transparent)',
            }}
            fill="none"
            stroke="#C9787C"
            strokeWidth="1"
            opacity="0.2"
          >
            <g
              className="steer-turn"
              style={{
                transform: `rotate(${driftDeg})`,
                transformOrigin: '720px 450px',
              }}
            >
              {GUILLOCHE_ANGLES.map((angle, i) => {
                const start = i * 0.04;
                const span = 0.45;
                const t = Math.max(0, Math.min(1, (lifeDrawProgress - start) / span));
                const dashOffset = 1.02 * (1 - t);
                const ellipseOpacity = t >= 0.2 ? 1 : t / 0.2;

                return (
                  <ellipse
                    key={angle}
                    cx="720"
                    cy="450"
                    rx="760"
                    ry="270"
                    pathLength={1}
                    strokeDasharray="1 2"
                    transform={`rotate(${angle} 720 450)`}
                    style={{
                      strokeDashoffset: dashOffset,
                      opacity: ellipseOpacity,
                    }}
                  />
                );
              })}
            </g>
          </svg>

          <svg
            viewBox="0 0 350 350"
            aria-hidden="true"
            className="relative block h-auto shrink-0"
            style={{ width: 'min(70vw, 46vh, 440px)' }}
          >
            <mask
              id="steer-sweep"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="350"
              height="350"
            >
              <circle
                cx="175"
                cy="175"
                r="88"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="178"
                pathLength={1}
                strokeDasharray="1 2"
                transform="rotate(-90 175 175)"
                style={{ strokeDashoffset: wipeOffset }}
              />
              <circle
                cx="175"
                cy="175"
                r="175"
                fill="#FFFFFF"
                style={{ opacity: fullOpacity }}
              />
            </mask>

            <line
              x1="175"
              y1="175"
              x2="175"
              y2="0"
              stroke="#561A1F"
              strokeWidth="4"
              style={{
                transform: `rotate(${needleDeg})`,
                transformOrigin: '175px 175px',
                opacity: needleOpacity,
              }}
            />

            <g mask="url(#steer-sweep)">
              <circle cx="175" cy="175" r="175" fill="#561A1F" />
            </g>

            <g
              style={{
                opacity: partsT,
                transform: `scale(${partsScale})`,
                transformOrigin: '175px 175px',
              }}
            >
              <path
                d="M175 21V45M175 305V329M21 175H45M305 175H329"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <g
                className="steer-turn"
                style={{
                  transform: `rotate(${handDeg})`,
                  transformOrigin: '175px 175px',
                }}
              >
                <line
                  x1="175"
                  y1="199"
                  x2="175"
                  y2="55"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="175" cy="175" r="7" fill="#FFFFFF" />
            </g>
          </svg>

          <div
            className="relative grid w-[min(100%,640px)]"
            style={{
              opacity: wordsT,
              transform: `translateY(${wordsY})`,
            }}
          >
            {LIFE_CHAPTERS.map((chapter, idx) => {
              const active = idx === lifeStep;
              return (
                <div
                  key={chapter.heading}
                  className="steer-say"
                  style={{
                    gridArea: '1 / 1',
                    opacity: active ? 1 : 0,
                    transform: active ? 'translateY(0px)' : 'translateY(16px)',
                    pointerEvents: active ? 'auto' : 'none',
                  }}
                >
                  {chapter.isMain ? (
                    <h2
                      className="m-0 font-medium leading-[1.05] text-[#F1E7DA]"
                      style={{
                        fontSize: 'clamp(36px, 4.5vw, 64px)',
                        fontStretch: '85%',
                      }}
                    >
                      {chapter.heading}
                    </h2>
                  ) : (
                    <h3
                      className="m-0 font-medium leading-[1.05] text-[#F1E7DA]"
                      style={{
                        fontSize: 'clamp(36px, 4.5vw, 64px)',
                        fontStretch: '85%',
                      }}
                    >
                      {chapter.heading}
                    </h3>
                  )}
                  <p className="mx-auto mt-4 mb-0 max-w-[420px] text-[18px] font-light leading-[1.6] text-[#DCC7BC]">
                    {chapter.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Amber Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 z-20 h-[3px] bg-[#E9A23B]"
        style={{
          top: 'env(safe-area-inset-top, 0px)',
          width: doneWidth,
        }}
      />

      {/* Custom Draggable Minimalist Scrollbar Thumb */}
      <div
        aria-hidden="true"
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        className="steer-thumb fixed right-[2px] z-20 flex h-[96px] w-[14px] cursor-grab justify-end touch-none active:cursor-grabbing"
        style={{ top: thumbTop }}
      >
        <span className="h-full w-[5px] rounded-[8px] bg-[#8B4A4D] transition-all duration-200" />
      </div>

      {/* Footer (#contact) */}
      <footer
        id="contact"
        className="overflow-hidden bg-[#1C0508] px-[clamp(20px,4.5vw,64px)] pt-20 pb-8 text-left text-[#F1E7DA] sm:pt-24 sm:pb-10"
      >
        {/* Top Two-Column Row */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-start md:gap-10">
          {/* Left: Headline + CTA */}
          <div className="md:col-span-6">
            <h2
              className="font-condensed m-0 max-w-[520px] font-semibold tracking-[-0.025em] text-[#F1E7DA]"
              style={{
                fontSize: 'clamp(44px, 5.2vw, 76px)',
                lineHeight: 0.98,
              }}
            >
              Batter it lovingly. Bequeath it eventually.
            </h2>

            <a
              href="mailto:hello@steerwatches.com"
              className="mt-9 inline-block bg-[#F1E7DA] px-11 py-4 text-[15px] font-medium text-[#1C0508] transition-opacity duration-200 hover:opacity-85"
            >
              Come say hullo
            </a>
          </div>

          {/* Right: Stacked Hairline Links with Diagonal Arrow */}
          <nav
            aria-label="Footer navigation"
            className="md:col-span-5 md:col-start-8 md:pt-12"
          >
            {[
              { label: 'Home', id: 'home' },
              { label: 'About us', id: 'about' },
              { label: 'Contact', id: 'contact' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(item.id);
                }}
                className="group flex items-center justify-between border-t border-[#5E3A38] py-5 text-[#F1E7DA] transition-colors duration-200 hover:text-[#DCC7BC]"
              >
                <span className="font-condensed text-[clamp(22px,2vw,28px)] font-medium leading-none tracking-[-0.01em]">
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[20px] leading-none transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  &#8599;
                </span>
              </a>
            ))}
          </nav>
        </div>

        {/* Full-Width Unclipped S T E E R Wordmark (exact same font style as Hero logo) */}
        <div
          aria-hidden="true"
          className="mt-16 flex w-full items-end justify-between select-none sm:mt-20"
        >
          {['S', 'T', 'E', 'E', 'R'].map((letter, idx) => (
            <span
              key={`${letter}-${idx}`}
              className="font-condensed block font-bold tracking-[-0.02em] text-[#F1E7DA]"
              style={{
                fontSize: 'clamp(4.5rem, 23vw, 22rem)',
                lineHeight: 0.88,
                fontFamily: '"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                fontStretch: '75%',
              }}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Bottom Hairline Meta Row */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#5E3A38] pt-6 text-[13px] font-normal text-[#F1E7DA]/90">
          <span>&copy; 2026 Steer</span>
          <span className="tabular-nums text-[#DCC7BC]">
            Your time, {yourTime}
          </span>
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="cursor-pointer bg-transparent p-0 text-[13px] font-normal text-[#F1E7DA] transition-opacity duration-200 hover:opacity-70"
          >
            Back to the top &uarr;
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
