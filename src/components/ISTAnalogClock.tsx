import { useEffect, useRef } from 'react';

const istFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hour12: false,
});

function getISTParts() {
  const now = new Date();
  const parts = istFormatter.formatToParts(now);

  let hour = 0;
  let minute = 0;
  let second = 0;

  for (const part of parts) {
    if (part.type === 'hour') hour = Number(part.value) % 24;
    if (part.type === 'minute') minute = Number(part.value);
    if (part.type === 'second') second = Number(part.value);
  }

  return {
    hour,
    minute,
    second,
    ms: now.getMilliseconds(),
  };
}

export function ISTAnalogClock() {
  const hourRef = useRef<SVGLineElement>(null);
  const minuteRef = useRef<SVGLineElement>(null);
  const secondRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const update = () => {
      const { hour, minute, second, ms } = getISTParts();
      const s = reduced ? second : second + ms / 1000;
      const m = minute + s / 60;
      const h = (hour % 12) + m / 60;

      if (hourRef.current) {
        hourRef.current.setAttribute('transform', `rotate(${h * 30} 175 175)`);
      }
      if (minuteRef.current) {
        minuteRef.current.setAttribute('transform', `rotate(${m * 6} 175 175)`);
      }
      if (secondRef.current) {
        secondRef.current.setAttribute('transform', `rotate(${s * 6} 175 175)`);
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();

    if (reduced) {
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <svg
      viewBox="0 0 350 350"
      role="img"
      aria-label="Analog clock showing current Indian Standard Time"
      className="pointer-events-none block h-auto w-full select-none"
    >
      <circle cx="175" cy="175" r="175" fill="#561A1F" />
      <path
        d="M175 21V45M175 305V329M21 175H45M305 175H329"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        ref={hourRef}
        x1="175"
        y1="175"
        x2="175"
        y2="98"
        stroke="#FFFFFF"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        ref={minuteRef}
        x1="175"
        y1="175"
        x2="175"
        y2="65"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        ref={secondRef}
        x1="175"
        y1="199"
        x2="175"
        y2="51"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="175" cy="175" r="6" fill="#FFFFFF" />
    </svg>
  );
}
