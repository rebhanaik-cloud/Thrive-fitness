import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExerciseDefinition } from '../../types/thrive';

// 3-stage real human movement sequences (Start -> Mid-Motion -> Peak/Hold)
import lungeStartImg from '../../assets/images/coach_lunge_start_1797945627251.jpg';
import lungeMidImg from '../../assets/images/coach_lunge_mid_1797946002315.jpg';
import lungePeakImg from '../../assets/images/coach_lunge_1797945237384.jpg';

import squatStartImg from '../../assets/images/coach_squat_start_1797945627546.jpg';
import squatMidImg from '../../assets/images/coach_squat_mid_1797946001947.jpg';
import squatPeakImg from '../../assets/images/coach_squat_1797945206918.jpg';

import pushupTopImg from '../../assets/images/coach_pushup_1797945208267.jpg';
import pushupMidImg from '../../assets/images/coach_pushup_mid_1797946000243.jpg';
import pushupDownImg from '../../assets/images/coach_pushup_down_low_1797945656688.jpg';

import highKneesLeftImg from '../../assets/images/coach_high_knees_1797945209947.jpg';
import highKneesMidImg from '../../assets/images/coach_high_knees_mid_1797946036156.jpg';
import highKneesRightImg from '../../assets/images/coach_high_knees_low_1797945659217.jpg';

import warriorStartImg from '../../assets/images/coach_warrior_start_1797945662412.jpg';
import warriorMidImg from '../../assets/images/coach_warrior_mid_1797946036517.jpg';
import warriorPeakImg from '../../assets/images/coach_warrior_1797945208024.jpg';

import plankLowImg from '../../assets/images/coach_plank_1797945237259.jpg';
import plankMidImg from '../../assets/images/coach_plank_mid_1797946040478.jpg';
import plankTapImg from '../../assets/images/coach_plank_high_1797945662749.jpg';

import jackStartImg from '../../assets/images/coach_jumping_jack_start_1797945630489.jpg';
import jackMidImg from '../../assets/images/coach_jack_mid_1797946005007.jpg';
import jackPeakImg from '../../assets/images/coach_jumping_jack_1797945238226.jpg';

import bridgeDownImg from '../../assets/images/coach_bridge_down_1797945661994.jpg';
import bridgeMidImg from '../../assets/images/coach_bridge_mid_1797946033679.jpg';
import bridgeUpImg from '../../assets/images/coach_bridge_1797945239618.jpg';

import pressRackImg from '../../assets/images/coach_press_rack_1797945666043.jpg';
import pressMidImg from '../../assets/images/coach_press_mid_1797946006106.jpg';
import pressUpImg from '../../assets/images/coach_press_1797945241880.jpg';

import stretchStartImg from '../../assets/images/coach_stretch_start_1797945662709.jpg';
import stretchMidImg from '../../assets/images/coach_stretch_mid_1797946036310.jpg';
import stretchFoldImg from '../../assets/images/coach_stretch_1797945243301.jpg';

export type CoachFrameMode = 'full' | 'focus';

interface PhotoExerciseCoachProps {
  animationKey: ExerciseDefinition['animationKey'];
  isPlaying: boolean;
  speed?: number;
  frameMode?: CoachFrameMode;
  mirrored?: boolean;
  onPhaseChange?: (phaseLabel: string) => void;
}

export const EXERCISE_COACH_IMAGES: Record<ExerciseDefinition['animationKey'], string> = {
  lunge: lungePeakImg,
  squat: squatPeakImg,
  pushup: pushupMidImg,
  'high-knees': highKneesLeftImg,
  warrior: warriorPeakImg,
  plank: plankMidImg,
  'jumping-jack': jackPeakImg,
  bridge: bridgeUpImg,
  press: pressUpImg,
  stretch: stretchMidImg,
};

interface MovementSequence {
  frames: [string, string, string]; // [Start, Mid-Motion, Peak/Hold]
  periodSec: number; // Full 4-beat cycle: 0 -> 1 -> 2 -> 1 -> 0
  phases: [string, string, string];
  transitionWindow: number; // Small fraction of beat spent crossfading so frames stay sharp
}

const MOVEMENT_SEQUENCES: Record<ExerciseDefinition['animationKey'], MovementSequence> = {
  lunge: {
    frames: [lungeStartImg, lungeMidImg, lungePeakImg],
    periodSec: 2.6,
    phases: ['Stand Tall', 'Step Forward', '90° Lunge · Hold'],
    transitionWindow: 0.28,
  },
  squat: {
    frames: [squatStartImg, squatMidImg, squatPeakImg],
    periodSec: 2.5,
    phases: ['Stand Tall', 'Half Squat', 'Deep Squat · Hold'],
    transitionWindow: 0.28,
  },
  pushup: {
    frames: [pushupTopImg, pushupMidImg, pushupDownImg],
    periodSec: 2.5,
    phases: ['High Plank', 'Lower Chest', 'Bottom Hold'],
    transitionWindow: 0.28,
  },
  'high-knees': {
    frames: [highKneesLeftImg, highKneesMidImg, highKneesRightImg],
    periodSec: 1.25,
    phases: ['Left Knee High', 'Switch Stride', 'Right Knee High'],
    transitionWindow: 0.22,
  },
  warrior: {
    frames: [warriorStartImg, warriorMidImg, warriorPeakImg],
    periodSec: 3.4,
    phases: ['Reverse Warrior', 'Sweep Arms Wide', 'Warrior II · Hold'],
    transitionWindow: 0.3,
  },
  plank: {
    frames: [plankLowImg, plankMidImg, plankTapImg],
    periodSec: 3.0,
    phases: ['Forearm Plank', 'High Plank', 'Shoulder Tap'],
    transitionWindow: 0.26,
  },
  'jumping-jack': {
    frames: [jackStartImg, jackMidImg, jackPeakImg],
    periodSec: 1.4,
    phases: ['Feet Closed', 'Mid-Hop T-Pose', 'Wide Overhead'],
    transitionWindow: 0.22,
  },
  bridge: {
    frames: [bridgeDownImg, bridgeMidImg, bridgeUpImg],
    periodSec: 2.6,
    phases: ['Hips Resting', 'Lift Hips Up', 'Squeeze Glutes'],
    transitionWindow: 0.28,
  },
  press: {
    frames: [pressRackImg, pressMidImg, pressUpImg],
    periodSec: 2.2,
    phases: ['Shoulder Rack', 'Mid Press', 'Overhead Lockout'],
    transitionWindow: 0.26,
  },
  stretch: {
    frames: [stretchStartImg, stretchMidImg, stretchFoldImg],
    periodSec: 3.4,
    phases: ['Reach Tall', 'Hinge Halfway', 'Forward Fold'],
    transitionWindow: 0.3,
  },
};

// 4-beat human movement path: Start(0) -> Mid(1) -> Peak(2) -> Return Mid(1)
const BEAT_PATH = [0, 1, 2, 1] as const;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const PhotoExerciseCoach: React.FC<PhotoExerciseCoachProps> = ({
  animationKey,
  isPlaying,
  speed = 1,
  frameMode = 'full',
  mirrored = false,
  onPhaseChange,
}) => {
  const [frameState, setFrameState] = useState({
    weights: [1, 0, 0] as [number, number, number],
    activeStep: 0,
    cycle: 0,
  });
  const phaseCallbackRef = useRef(onPhaseChange);
  const lastPhaseRef = useRef('');

  useEffect(() => {
    phaseCallbackRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    const seq = MOVEMENT_SEQUENCES[animationKey];
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    // Preload all 3 frames immediately so swaps are instant & crisp
    seq.frames.forEach((src) => {
      const preload = new Image();
      preload.src = src;
    });

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastNow) / 1000);
      lastNow = now;

      if (isPlaying) {
        elapsed += dt * speed;
      }

      const cycle = (elapsed / seq.periodSec) % 1;
      const beatFloat = cycle * 4;
      const beatIdx = Math.floor(beatFloat) % 4;
      const beatLocal = beatFloat - Math.floor(beatFloat);

      const curFrame = BEAT_PATH[beatIdx];
      const nextFrame = BEAT_PATH[(beatIdx + 1) % 4];

      // Stay crystal-sharp on the current real human pose for most of the beat,
      // then execute a tight eased transition right at the end of the beat
      const blendStart = 1 - seq.transitionWindow;
      const mix = beatLocal < blendStart ? 0 : smoothstep(blendStart, 1, beatLocal);

      const weights: [number, number, number] = [0, 0, 0];
      weights[curFrame] = 1 - mix;
      weights[nextFrame] += mix;

      const dominant = mix > 0.5 ? nextFrame : curFrame;
      const phaseLabel = seq.phases[dominant];
      if (phaseLabel !== lastPhaseRef.current) {
        lastPhaseRef.current = phaseLabel;
        phaseCallbackRef.current?.(phaseLabel);
      }

      setFrameState({
        weights,
        activeStep: dominant,
        cycle,
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animationKey, isPlaying, speed]);

  const seq = MOVEMENT_SEQUENCES[animationKey];
  const baseZoom = frameMode === 'focus' ? 1.18 : 1.0;

  return (
    <div
      className="relative w-full aspect-[3/4] max-h-[540px] mx-auto overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(108deg, #CF9AE0 0%, #BEA7EE 46%, #8EB7FA 100%)',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={animationKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <div
            className="relative w-full h-full transition-transform duration-300 ease-out"
            style={{
              transform: `scale(${baseZoom}) scaleX(${mirrored ? -1 : 1})`,
              transformOrigin: '50% 34%',
            }}
          >
            {/* object-contain guarantees her ENTIRE head-to-toe body, hands & sneakers are always visible */}
            {seq.frames.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`AI Fitness Coach — ${seq.phases[i]}`}
                draggable={false}
                className="absolute inset-0 w-full h-full object-contain object-center"
                style={{
                  opacity: frameState.weights[i],
                }}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Clean minimal step indicator dots along the bottom edge */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
        {[0, 1, 2].map((idx) => (
          <span
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-150 ${
              frameState.activeStep === idx
                ? 'w-5 bg-white shadow-sm'
                : 'w-1.5 bg-white/45'
            }`}
          />
        ))}
      </div>

      {/* Slim bottom tempo progress ribbon */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/30 z-20">
        <div
          className="h-full bg-gradient-to-r from-[#FF6BC9] via-[#8F6BFF] to-[#38D6FF]"
          style={{ width: `${(frameState.cycle * 100).toFixed(1)}%` }}
        />
      </div>
    </div>
  );
};
