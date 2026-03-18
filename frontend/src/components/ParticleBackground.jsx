/**
 * ParticleBackground.jsx - Animated floating orbs and particles
 * Creates the immersive, smoke-like background effect
 */
const ParticleBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Large gradient orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="orb orb-4" />

      {/* Smaller floating particles */}
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            animationDuration: `${8 + Math.random() * 15}s`,
            animationDelay: `${Math.random() * 10}s`,
            opacity: 0.3 + Math.random() * 0.5,
            background: i % 3 === 0
              ? 'rgba(99,102,241,0.7)'
              : i % 3 === 1
              ? 'rgba(168,85,247,0.7)'
              : 'rgba(6,182,212,0.7)',
          }}
        />
      ))}
    </div>
  );
};

export default ParticleBackground;
