import { useEffect, useState } from 'react';

/**
 * Clean, cardless line-by-line typing holographic display.
 * Whenever `roomKey` changes (as the alien ship enters a new room),
 * each line types out smoothly one after another with a blinking cursor.
 */
export default function TypewriterDisplay({ roomKey, accent, tag, heading, lines }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    setLineIndex(0);
    setCharIndex(0);
  }, [roomKey]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setLineIndex(lines.length);
      return;
    }

    if (lineIndex >= lines.length) return;
    const currentText = lines[lineIndex]?.text || '';

    if (charIndex < currentText.length) {
      const timer = setTimeout(() => {
        setCharIndex((c) => c + 2);
      }, 14);
      return () => clearTimeout(timer);
    }

    const nextLineTimer = setTimeout(() => {
      setLineIndex((l) => l + 1);
      setCharIndex(0);
    }, 110);
    return () => clearTimeout(nextLineTimer);
  }, [lineIndex, charIndex, lines]);

  return (
    <div className="relative pl-4 sm:pl-6">
      {/* Glowing Vertical Holographic Laser Line (no box/card!) */}
      <div
        className="absolute inset-y-0 left-0 w-1 rounded-full transition-colors duration-300"
        style={{
          background: `linear-gradient(180deg, ${accent}, transparent)`,
          boxShadow: `0 0 18px ${accent}`,
        }}
        aria-hidden="true"
      />

      <p
        className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] sm:text-xs"
        style={{ color: accent, textShadow: `0 0 10px ${accent}88` }}
      >
        {tag}
      </p>

      <h1 className="font-display mt-1.5 text-2xl font-black tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] sm:text-4xl">
        {heading}
      </h1>

      <div className="mt-4 space-y-2.5 sm:space-y-3">
        {lines.map((item, idx) => {
          if (idx > lineIndex) return null;
          const isTypingThis = idx === lineIndex;
          const shown = isTypingThis
            ? item.text.slice(0, charIndex)
            : item.text;

          return (
            <div key={idx} className="leading-relaxed">
              {item.label && (
                <span
                  className="mr-2 font-mono text-[11px] font-bold uppercase tracking-wider sm:text-xs"
                  style={{ color: accent, textShadow: `0 0 8px ${accent}88` }}
                >
                  [{item.label}]
                </span>
              )}
              {item.href ? (
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className="pointer-events-auto text-sm font-semibold text-white underline decoration-cyan-400/60 underline-offset-4 transition hover:text-cyan-300 sm:text-base"
                >
                  {shown}
                </a>
              ) : (
                <span
                  className={
                    item.highlight
                      ? 'text-sm font-semibold text-white drop-shadow sm:text-base'
                      : 'text-xs font-medium text-slate-200 drop-shadow sm:text-sm'
                  }
                >
                  {shown}
                </span>
              )}
              {isTypingThis && (
                <span
                  className="ml-1 inline-block h-4 w-2 animate-pulse align-middle"
                  style={{
                    backgroundColor: accent,
                    boxShadow: `0 0 12px ${accent}`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
