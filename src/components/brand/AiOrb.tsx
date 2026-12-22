import React from 'react';
import { motion } from 'framer-motion';
import { ThriveCoreGlyph } from './ThriveLogo';

interface AiOrbProps {
  size?: 'lg' | 'md';
  label?: string;
  subtitle?: string;
  onClick?: () => void;
  interactive?: boolean;
}

const PARTICLES = [
  { x: '-44%', y: '-22%', s: 6, d: 0, c: 'bg-[#C4B0FF]' },
  { x: '46%', y: '-26%', s: 5, d: 0.9, c: 'bg-[#F4A8D9]' },
  { x: '-38%', y: '34%', s: 4, d: 1.5, c: 'bg-[#93C5FD]' },
  { x: '42%', y: '28%', s: 6, d: 0.4, c: 'bg-[#DDD6FE]' },
  { x: '4%', y: '-47%', s: 4, d: 1.2, c: 'bg-[#FBCFE8]' },
  { x: '-10%', y: '48%', s: 5, d: 2.0, c: 'bg-[#A78BFA]' },
];

export const AiOrb: React.FC<AiOrbProps> = ({
  size = 'lg',
  label = 'THRIVE',
  subtitle = 'Your AI Fitness Partner',
  onClick,
  interactive = true,
}) => {
  const dim = size === 'lg' ? 'w-[258px] h-[258px] sm:w-[292px] sm:h-[292px]' : 'w-[210px] h-[210px]';
  const coreDim = size === 'lg' ? 'w-[104px] h-[104px]' : 'w-[82px] h-[82px]';

  const content = (
    <div className="flex flex-col items-center justify-center relative select-none">
      <div className={`relative ${dim} flex items-center justify-center`}>
        {/* Soft ambient bloom behind orb */}
        <div
          className="absolute inset-[-18%] rounded-full orb-halo-pulse pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(164,122,255,0.48) 0%, rgba(244,158,214,0.34) 44%, rgba(255,255,255,0) 74%)',
            filter: 'blur(26px)',
          }}
        />

        {/* Floating luminous particles */}
        {PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            className={`absolute rounded-full ${p.c} pointer-events-none shadow-sm`}
            style={{
              width: p.s,
              height: p.s,
              transform: `translate(${p.x}, ${p.y})`,
              left: '50%',
              top: '50%',
            }}
            animate={{
              y: [0, -8, 0, 5, 0],
              opacity: [0.45, 0.95, 0.45],
              scale: [0.9, 1.15, 0.9],
            }}
            transition={{
              duration: 5 + idx * 0.4,
              repeat: Infinity,
              delay: p.d,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Outer rotating conic aura ring */}
        <div
          className="absolute inset-[2%] rounded-full orb-ring-spin pointer-events-none"
          style={{
            background:
              'conic-gradient(from 0deg, #9F7AEA, #F4A8D9, #C4B0FF, #A5D8FF, #7C4DFF, #F4A8D9, #9F7AEA)',
            opacity: 0.78,
            filter: 'blur(10px)',
          }}
        />

        {/* Primary pearl-violet glass shell */}
        <div
          className="absolute inset-[7%] rounded-full orb-breathe pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #EFE8FF 32%, #A67BFF 68%, #6B4EFF 88%, #E58DD2 100%)',
            boxShadow:
              'inset 0 0 38px rgba(255,255,255,0.85), inset 0 -18px 34px rgba(107,78,255,0.52), 0 18px 42px -10px rgba(107,78,255,0.45)',
          }}
        />

        {/* Counter-rotating soft specular sheen */}
        <div
          className="absolute inset-[13%] rounded-full orb-ring-spin-reverse pointer-events-none"
          style={{
            background:
              'conic-gradient(from 140deg, rgba(255,255,255,0.75) 0deg, rgba(255,255,255,0) 95deg, rgba(244,168,217,0.6) 190deg, rgba(255,255,255,0) 310deg, rgba(255,255,255,0.75) 360deg)',
            filter: 'blur(4px)',
          }}
        />

        {/* Soft white center disc holding the THRIVE glyph */}
        <div
          className={`relative z-10 ${coreDim} rounded-full flex items-center justify-center bg-white/95 border border-white/90`}
          style={{
            boxShadow:
              '0 12px 28px -8px rgba(68, 42, 160, 0.3), inset 0 2px 6px rgba(255,255,255,0.9)',
          }}
        >
          <ThriveCoreGlyph className={size === 'lg' ? 'w-12 h-12' : 'w-10 h-10'} />
        </div>
      </div>

      {label && (
        <div className="mt-2 text-center relative z-10">
          <div className="font-display text-lg font-bold tracking-[0.04em] text-[#24194A]">
            {label}
          </div>
          {subtitle && (
            <p className="text-xs font-medium text-[#6E648C] mt-0.5">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );

  if (!interactive || !onClick) {
    return content;
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#7C4DFF]/30 rounded-full p-2"
      aria-label="Open THRIVE AI Coach"
    >
      {content}
    </motion.button>
  );
};
