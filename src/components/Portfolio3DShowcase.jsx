import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, FileText } from 'lucide-react';
import PortfolioStage3D from './PortfolioStage3D';
import TypewriterDisplay from './TypewriterDisplay';
import { ASSETS, RESUME } from '../data/resumeData';

gsap.registerPlugin(ScrollTrigger);

const ROOMS = [
  { id: 'room-0', label: '01 · Atrium', accent: '#ff6a4d' },
  { id: 'room-1', label: '02 · Projects', accent: '#22d3ee' },
  { id: 'room-2', label: '03 · Internships', accent: '#a855f7' },
  { id: 'room-3', label: '04 · Skills', accent: '#f59e0b' },
  { id: 'room-4', label: '05 · Edu & ISRO', accent: '#38bdf8' },
  { id: 'room-5', label: '06 · Contact', accent: '#10b981' },
];

export default function Portfolio3DShowcase() {
  const scrollerRef = useRef(null);
  const trackRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeRoom, setActiveRoom] = useState(0);

  // Continuous natural scroll drives the Alien Ship smoothly from Room 1 to Room 6
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        scroller,
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          const idx = Math.min(ROOMS.length - 1, Math.round(p * (ROOMS.length - 1)));
          setActiveRoom(idx);
        },
      });
    }, scrollerRef);

    return () => ctx.revert();
  }, []);

  const roomScripts = useMemo(
    () => [
      {
        tag: 'ROOM 01 · ATRIUM',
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

  const roomMeta = ROOMS[activeRoom];
  const currentScript = roomScripts[activeRoom];

  return (
    <div
      ref={scrollerRef}
      className="fixed inset-0 z-20 overflow-y-auto overflow-x-hidden bg-[#04060c] text-slate-100"
    >
      {/* Full-Screen 3D Rooms + Realistic Alien Ship */}
      <PortfolioStage3D scrollProgress={scrollProgress} />

      {/* Subtle Responsive Readability Scrim (no cards, keeps 3D Alien Ship crystal clear) */}
      <div
        className="pointer-events-none fixed inset-0 z-20 bg-gradient-to-t from-[#04060c]/85 via-transparent to-[#04060c]/60 md:bg-gradient-to-r md:from-[#04060c]/85 md:via-[#04060c]/30 md:to-transparent"
        aria-hidden="true"
      />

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
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
            <span className="font-display shrink-0 text-xs font-extrabold tracking-wide text-white sm:text-sm">
              {RESUME.shortName}
            </span>

            <nav aria-label="3D Rooms" className="flex items-center gap-1 overflow-x-auto">
              {ROOMS.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => jumpToRoom(idx)}
                  className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold transition sm:px-2.5 sm:text-[11px] ${
                    activeRoom === idx
                      ? 'text-slate-950'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  style={activeRoom === idx ? { backgroundColor: r.accent } : undefined}
                >
                  {r.label}
                </button>
              ))}
            </nav>

            <a
              href={ASSETS.resumePdf}
              target="_blank"
              rel="noreferrer"
              className="hidden shrink-0 items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white sm:inline-flex"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </a>
          </div>
        </header>

        {/* Cardless Line-by-Line Typing Display (Bottom on Mobile, Left-Center on Desktop) */}
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-end px-4 pb-16 pt-4 sm:items-center sm:px-6 sm:pb-6">
          <div className="max-h-[54vh] w-full max-w-xl overflow-y-auto pr-2 sm:max-h-[72vh]">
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
        <div className="flex justify-end px-4 pb-4 sm:px-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-300/90">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-cyan-300" />
            <span>
              {activeRoom < ROOMS.length - 1
                ? 'Scroll to fly alien ship to next room'
                : 'End of tour · Scroll up to return'}
            </span>
          </div>
        </div>
      </div>

      {/* Natural Scroll Track (600vh) */}
      <div ref={trackRef} className="relative z-0 h-[600vh] w-full" aria-hidden="true" />
    </div>
  );
}
