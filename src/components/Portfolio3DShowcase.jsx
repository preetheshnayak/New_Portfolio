import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, FileText, Volume2, VolumeX } from 'lucide-react';
import PortfolioStage3D from './PortfolioStage3D';
import TypewriterDisplay from './TypewriterDisplay';
import { ASSETS, RESUME } from '../data/resumeData';
import { soundEngine } from '../utils/soundEngine';

const ROOMS = [
  { id: 'room-0', label: '01 · About', accent: '#ff6a4d' },
  { id: 'room-1', label: '02 · Projects', accent: '#22d3ee' },
  { id: 'room-2', label: '03 · Internships', accent: '#a855f7' },
  { id: 'room-3', label: '04 · Skills', accent: '#f59e0b' },
  { id: 'room-4', label: '05 · Edu & ISRO', accent: '#38bdf8' },
  { id: 'room-5', label: '06 · Contact', accent: '#10b981' },
];
const SCROLL_SENSITIVITY = 2.6;

export default function Portfolio3DShowcase() {
  const scrollerRef = useRef(null);
  const trackRef = useRef(null);
  const introStartedRef = useRef(false);
  const introInProgressRef = useRef(false);
  const introTimersRef = useRef([]);
  const pendingIntroScrollRef = useRef(0);
  const musicEnabledRef = useRef(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeRoom, setActiveRoom] = useState(0);
  const [introStarted, setIntroStarted] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [introCaption, setIntroCaption] = useState('SCROLL / SWIPE TO ENTER ABOUT');

  // Every scroll movement updates the ship directly. Using the scroller's
  // real scroll position avoids relying on ScrollTrigger's element geometry.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;

    let frameId = 0;
    let lastTouchY = null;

    const beginIntro = () => {
      if (introStartedRef.current) return;
      introStartedRef.current = true;
      introInProgressRef.current = true;
      setIntroStarted(true);
      setIntroCaption('UNIDENTIFIED CRAFT APPROACHING');
      if (musicEnabledRef.current) soundEngine.startMusic();

      introTimersRef.current = [
        window.setTimeout(
          () => setIntroCaption('TWO SECURITY GUARDS FIRING'),
          1800
        ),
        window.setTimeout(
          () => setIntroCaption('ALIEN SHIP RETURNING FIRE'),
          4300
        ),
        window.setTimeout(
          () => setIntroCaption('ABOUT GATE OPENING'),
          5700
        ),
        window.setTimeout(() => {
          introInProgressRef.current = false;
          setIntroComplete(true);
          setIntroCaption('');
          const pendingScroll = pendingIntroScrollRef.current;
          pendingIntroScrollRef.current = 0;
          const scroller = scrollerRef.current;
          if (scroller && pendingScroll !== 0) {
            const maxScroll = scroller.scrollHeight - scroller.clientHeight;
            scroller.scrollTop = Math.min(
              Math.max(scroller.scrollTop + pendingScroll, 0),
              maxScroll
            );
          }
        }, 7200),
      ];
    };

    const queueIntroScroll = (delta, maxScroll) => {
      const roomScroll = maxScroll / (ROOMS.length - 1);
      pendingIntroScrollRef.current = Math.min(
        Math.max(
          pendingIntroScrollRef.current + delta * SCROLL_SENSITIVITY,
          -roomScroll
        ),
        roomScroll
      );
    };

    const updateFromScroll = () => {
      frameId = 0;
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const progress = maxScroll > 0
        ? Math.min(Math.max(scroller.scrollTop / maxScroll, 0), 1)
        : 0;
      setScrollProgress(progress);
      const index = Math.min(
        ROOMS.length - 1,
        Math.round(progress * (ROOMS.length - 1))
      );
      setActiveRoom(index);
    };

    const onTouchStart = (event) => {
      lastTouchY = event.touches.length === 1
        ? event.touches[0].clientY
        : null;
    };

    const onTouchMove = (event) => {
      if (event.touches.length !== 1 || lastTouchY === null) {
        lastTouchY = null;
        return;
      }

      const currentY = event.touches[0].clientY;
      const delta = lastTouchY - currentY;
      lastTouchY = currentY;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('button, a, input, textarea, select, [data-native-scroll]')
      ) {
        return;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll <= 0) return;

      if (!introStartedRef.current) {
        if (event.cancelable) event.preventDefault();
        if (delta > 0) beginIntro();
        return;
      }
      if (introInProgressRef.current) {
        if (event.cancelable) event.preventDefault();
        queueIntroScroll(delta, maxScroll);
        return;
      }

      if (event.cancelable) event.preventDefault();
      scroller.scrollTop = Math.min(
        Math.max(scroller.scrollTop + delta * SCROLL_SENSITIVITY, 0),
        maxScroll
      );
    };

    const onTouchEnd = () => {
      lastTouchY = null;
    };

    const onScroll = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateFromScroll);
    };

    const onWheel = (event) => {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll <= 0) return;
      const delta = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? event.deltaY * scroller.clientHeight
          : event.deltaY;

      if (!introStartedRef.current) {
        event.preventDefault();
        if (event.deltaY > 0) beginIntro();
        return;
      }
      if (introInProgressRef.current) {
        event.preventDefault();
        queueIntroScroll(delta, maxScroll);
        return;
      }

      event.preventDefault();
      scroller.scrollTop = Math.min(
        Math.max(scroller.scrollTop + delta * SCROLL_SENSITIVITY, 0),
        maxScroll
      );
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('resize', onScroll);
    updateFromScroll();

    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('resize', onScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
      introTimersRef.current.forEach(window.clearTimeout);
      soundEngine.stopMusic();
    };
  }, []);

  const roomScripts = useMemo(
    () => [
      {
        tag: 'ROOM 01 · ABOUT',
        heading: RESUME.name,
        lines: [
          { label: 'ROLE', text: RESUME.title, highlight: true },
          { label: 'STACK', text: RESUME.tagline },
          { text: RESUME.summary },
          { label: 'RESUME', text: 'Open Resume PDF ->', href: ASSETS.resumePdf, external: true },
        ],
      },
      {
        tag: 'ROOM 02 · ENGINEERING LAB',
        heading: 'Project Work',
        lines: RESUME.projects.flatMap((p) => [
          { label: p.category, text: p.title, highlight: true },
          { text: `${p.description} (${p.tech.join(', ')})` },
        ]),
      },
      {
        tag: 'ROOM 03 · ANALYTICS STUDIO',
        heading: 'Internship Experience',
        lines: RESUME.internships.flatMap((exp) => [
          { label: exp.period, text: `${exp.role} — ${exp.company}, ${exp.location}`, highlight: true },
          { text: exp.description },
        ]),
      },
      {
        tag: 'ROOM 04 · TECH VAULT',
        heading: 'Technical & Soft Skills',
        lines: [
          { label: 'LANGUAGES', text: RESUME.skills.programming.join(' • '), highlight: true },
          { label: 'WEB', text: RESUME.skills.web.join(' • ') },
          { label: 'DATABASES', text: RESUME.skills.databases.join(' • ') },
          { label: 'TOOLS', text: RESUME.skills.tools.join(' • ') },
          { label: 'SOFT SKILLS', text: RESUME.skills.soft.join(' • ') },
        ],
      },
      {
        tag: 'ROOM 05 · ISRO OBSERVATORY',
        heading: 'Education & Certificates',
        lines: [
          ...RESUME.education.map((e) => ({
            label: `${e.degree} (${e.period})`,
            text: e.institution,
            highlight: e.degree === 'MCA',
          })),
          ...RESUME.certificates.map((c) => ({
            label: c.issuer,
            text: c.title,
          })),
        ],
      },
      {
        tag: 'ROOM 06 · COMMAND LOUNGE',
        heading: 'Contact & Links',
        lines: [
          { label: 'EMAIL', text: RESUME.contact.email, href: `mailto:${RESUME.contact.email}` },
          { label: 'PHONE', text: RESUME.contact.phone, href: `tel:${RESUME.contact.phone.replace(/\s+/g, '')}` },
          { label: 'LINKEDIN', text: RESUME.contact.linkedinDisplay, href: RESUME.contact.linkedin, external: true },
          { label: 'LOCATION', text: RESUME.contact.location },
          { label: 'RESUME', text: 'Download Resume PDF ->', href: ASSETS.resumePdf, external: true },
        ],
      },
    ],
    []
  );

  const jumpToRoom = (idx) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    scroller.scrollTo({ top: (idx / (ROOMS.length - 1)) * maxScroll, behavior: 'smooth' });
  };

  const toggleMusic = () => {
    const enabled = !musicEnabledRef.current;
    musicEnabledRef.current = enabled;
    setMusicEnabled(enabled);
    if (enabled) {
      if (introStartedRef.current) soundEngine.startMusic();
    } else {
      soundEngine.stopMusic();
    }
  };

  const roomMeta = ROOMS[activeRoom];
  const currentScript = roomScripts[activeRoom];

  return (
    <div
      ref={scrollerRef}
      className="fixed inset-0 z-20 overflow-y-auto overflow-x-hidden bg-[#04060c] text-slate-100"
    >
      {/* Full-Screen 3D Rooms + Realistic Alien Ship */}
      <PortfolioStage3D
        scrollProgress={scrollProgress}
        introStarted={introStarted}
      />

      {/* Subtle Responsive Readability Scrim (no cards, keeps 3D Alien Ship crystal clear) */}
      <div
        className="pointer-events-none fixed inset-0 z-20 bg-gradient-to-t from-[#04060c]/85 via-transparent to-[#04060c]/60 md:bg-gradient-to-r md:from-[#04060c]/85 md:via-[#04060c]/30 md:to-transparent"
        aria-hidden="true"
      />

      {introCaption && (
        <div
          role="status"
          className="pointer-events-none fixed left-1/2 top-24 z-40 -translate-x-1/2 rounded-full border border-cyan-300/40 bg-[#04060c]/75 px-4 py-2 text-center font-mono text-[10px] font-bold tracking-[0.18em] text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.2)] sm:text-xs lg:top-20"
        >
          {introCaption}
        </div>
      )}

      {/* Responsive Holographic HUD & Cardless Line-by-Line Display */}
      <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between">
        {/* Top Navigation Bar */}
        <header className="pointer-events-auto border-b border-white/10 bg-[#04060c]/75 backdrop-blur-md">
          <div
            className="h-0.5 transition-[width] duration-100"
            style={{
              width: `${Math.round(scrollProgress * 100)}%`,
              background: 'linear-gradient(90deg, #ff6a4d, #22d3ee, #a855f7, #10b981)',
            }}
          />
          <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] grid-rows-[auto_auto] items-center gap-x-2 gap-y-2 px-3 py-2.5 lg:flex lg:justify-between lg:gap-2 lg:px-6">
            <span className="font-display shrink-0 text-xs font-extrabold tracking-wide text-white sm:text-sm">
              {RESUME.shortName}
            </span>

            <nav
              aria-label="3D Rooms"
              className="col-span-2 row-start-2 flex w-full min-w-0 items-center gap-1 overflow-x-auto pb-1 lg:col-span-1 lg:row-start-auto lg:w-auto lg:overflow-visible lg:pb-0"
            >
              {ROOMS.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => jumpToRoom(idx)}
                  disabled={!introComplete}
                  className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 sm:px-2.5 sm:text-[11px] ${
                    activeRoom === idx
                      ? 'text-slate-950'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  style={
                    activeRoom === idx
                      ? {
                          backgroundColor: r.accent,
                          boxShadow: `0 0 10px ${r.accent}88, 0 0 22px ${r.accent}44`,
                        }
                      : undefined
                  }
                >
                  {r.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicEnabled ? 'Turn music off' : 'Turn music on'}
              aria-pressed={musicEnabled}
              title={musicEnabled ? 'Music on' : 'Music off'}
              className="col-start-2 row-start-1 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-cyan-300 transition hover:bg-white/10 hover:text-white lg:col-start-auto lg:row-start-auto"
            >
              {musicEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden text-[10px] font-bold sm:inline">
                {musicEnabled ? 'Music On' : 'Music Off'}
              </span>
            </button>

            <a
              href={ASSETS.resumePdf}
              target="_blank"
              rel="noreferrer"
              className="hidden shrink-0 items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white lg:inline-flex"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>
        </header>

        {/* Cardless Line-by-Line Typing Display (Bottom on Mobile, Left-Center on Desktop) */}
        <main
          className={`mx-auto flex w-full max-w-6xl flex-1 items-end px-4 pb-16 pt-4 transition-opacity duration-700 sm:items-center sm:px-6 sm:pb-6 ${
            introCaption ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div
            className="max-h-[54vh] w-full max-w-xl overflow-y-auto pr-2 sm:max-h-[72vh]"
            data-native-scroll
          >
            <TypewriterDisplay
              roomKey={activeRoom}
              accent={roomMeta.accent}
              tag={currentScript.tag}
              heading={currentScript.heading}
              lines={currentScript.lines}
            />
          </div>
        </main>

        {/* Subtle Bottom-Right Scroll Cue (No Prev/Next buttons!) */}
        <div
          className={`flex justify-end px-4 pb-4 transition-opacity duration-700 sm:px-6 ${
            introCaption ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-300/90">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-cyan-300" />
            <span>
              <span className="sm:hidden">
                {activeRoom < ROOMS.length - 1
                  ? 'Swipe up to fly to next room'
                  : 'End of tour · Swipe down to return'}
              </span>
              <span className="hidden sm:inline">
                {activeRoom < ROOMS.length - 1
                  ? 'Scroll to fly alien ship to next room'
                  : 'End of tour · Scroll up to return'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Natural Scroll Track (1200vh) */}
      <div
        ref={trackRef}
        className="relative z-0 h-[1200vh] w-full"
        aria-hidden="true"
      />
    </div>
  );
}