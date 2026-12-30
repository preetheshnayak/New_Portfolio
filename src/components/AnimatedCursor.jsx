import { useEffect, useRef } from 'react';

/**
 * Custom animated cyber-pointer that follows mouse movement with spring physics,
 * spins and expands dynamically when scrolling, and emits glowing trail particles.
 */
export default function AnimatedCursor() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Only enable on fine-pointer devices (desktop/laptop)
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const outer = outerRef.current;
    const inner = innerRef.current;
    const canvas = canvasRef.current;
    if (!outer || !inner || !canvas) return;

    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rotation = 0;
    let scrollBoost = 0;
    let isHovering = false;
    let animId;

    const particles = [];

    const spawnParticle = (x, y, vyBias = 0, color = '#22d3ee') => {
      if (particles.length > 55) particles.shift();
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.8,
        vy: (Math.random() - 0.5) * 1.8 + vyBias,
        life: 1,
        size: 1.8 + Math.random() * 2.5,
        color,
      });
    };

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      spawnParticle(mouseX, mouseY, 0, isHovering ? '#a855f7' : '#22d3ee');

      const target = e.target;
      isHovering = Boolean(
        target?.closest?.('button, a, [role="button"], input, .interactive-hit')
      );
    };

    const onWheel = (e) => {
      const dir = Math.sign(e.deltaY);
      scrollBoost = Math.min(18, scrollBoost + 6);
      // Burst trail particles in the direction of scroll
      for (let i = 0; i < 6; i++) {
        spawnParticle(
          mouseX + (Math.random() - 0.5) * 16,
          mouseY + (Math.random() - 0.5) * 16,
          dir * (2 + Math.random() * 3.5),
          i % 2 === 0 ? '#22d3ee' : '#f43f5e'
        );
      }
    };

    const onScroll = () => {
      scrollBoost = Math.min(18, scrollBoost + 4);
      spawnParticle(mouseX, mouseY, (Math.random() - 0.5) * 3, '#38bdf8');
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });

    const animate = () => {
      // Smooth spring follow
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      scrollBoost *= 0.91;
      rotation += 1.2 + scrollBoost * 1.4;

      const scale = isHovering ? 1.45 : 1 + scrollBoost * 0.045;

      inner.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${
        isHovering ? 1.6 : 1
      })`;
      outer.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`;

      // Draw glowing particle trail
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.032;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[9998] hidden md:block"
      />
      <div
        ref={outerRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-9 w-9 items-center justify-center rounded-full border border-dashed border-cyan-400/80 shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-colors duration-150 md:flex"
      >
        <div className="h-6 w-6 rounded-full border border-purple-400/50" />
      </div>
      <div
        ref={innerRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee] md:block"
      />
    </>
  );
}
