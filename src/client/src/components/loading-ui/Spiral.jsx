import React from 'react';

const DOTS = Array.from({ length: 8 }, (_, index) => index);

export function Spiral({ className = 'w-16 h-16', ...props }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`relative inline-flex items-center justify-center ${className}`}
      {...props}
    >
      <style>{`
        @keyframes hnbSpiralPulse {
          0%, 100% {
            transform: scale(0.35);
            opacity: 0.25;
          }
          50% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
      {DOTS.map((idx) => {
        const angle = idx * 45;
        const delay = `${-(0.9 / 8) * (8 - idx)}s`;
        return (
          <span
            key={idx}
            className="absolute inset-0 flex items-start justify-center"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <span
              className="block w-[22%] h-[22%] rounded-full bg-current"
              style={{
                animation: `hnbSpiralPulse 0.9s ease-in-out ${delay} infinite`
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

export default Spiral;
