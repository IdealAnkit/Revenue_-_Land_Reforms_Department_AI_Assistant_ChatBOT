/**
 * TypingIndicator.jsx - Three bouncing dots animation while AI is thinking
 */
const TypingIndicator = () => {
  return (
    <div className="flex items-start gap-3 px-4 py-2 animate-fade-in">
      {/* AI Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-glow-sm border border-primary-600/30" style={{ background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)' }}>
        🏛️
      </div>

      {/* Dots */}
      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block w-2 h-2 rounded-full bg-primary-400"
            style={{
              animation: 'bounceDots 1.4s ease-in-out infinite',
              animationDelay: `${i * 0.16}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default TypingIndicator;
