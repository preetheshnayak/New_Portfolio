/**
 * Renders the muted, looping background video from /assets/bg-loop.mp4
 * with poster fallback /assets/bg-poster.jpg.
 */
export default function BackgroundVideo() {
  return (
    <video
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      poster="/assets/bg-poster.jpg"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55"
      style={{ zIndex: 0 }}
    >
      <source src="/assets/bg-loop.mp4" type="video/mp4" />
    </video>
  );
}
