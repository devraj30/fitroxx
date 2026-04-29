import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Zap, Target, Dumbbell, GraduationCap } from 'lucide-react';
import { Mode } from '../types';

interface OpeningScreenProps {
  onSelectMode: (mode: Mode) => void;
}

export default function OpeningScreen({ onSelectMode }: OpeningScreenProps) {
  const [tagline, setTagline] = useState('');
  const fullTagline = "Train like an athlete. Think like a coach.";
  const userProfile = JSON.parse(localStorage.getItem('fitrox_user_profile') || 'null');

  useEffect(() => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      setTagline(fullTagline.slice(0, currentIdx));
      currentIdx++;
      if (currentIdx > fullTagline.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-bg-dark z-50 flex items-center justify-center p-4 md:p-6 industrial-grid overflow-y-auto scanlines">
      <div className="max-w-4xl w-full flex flex-col items-center py-12">
        {/* Animated Logo */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 10 }}
          className="mb-8"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 bg-brand flex items-center justify-center rounded-none transform rotate-45 glow-brand">
            <Zap className="w-10 h-10 md:w-12 md:h-12 text-black transform -rotate-45" />
          </div>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, tracking: '0.2em' }}
          animate={{ opacity: 1, tracking: '-0.02em' }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-7xl md:text-[12rem] font-display font-black leading-none uppercase text-brand mb-4 text-center"
        >
          FITROX
        </motion.h1>

        <p className="min-h-[1.5rem] text-sm md:text-xl text-brand/60 font-mono uppercase tracking-[0.2em] px-4 text-center mb-12">
          {tagline}<span className="animate-pulse">_</span>
        </p>

        {userProfile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 text-[10px] font-black uppercase tracking-[0.3em] text-white/30"
          >
            Welcome back, <span className="text-brand">{userProfile.fullName.toUpperCase()}</span>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl px-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('ATHLETE')}
            className="group relative h-48 bg-bg-card border border-white/10 p-8 flex flex-col items-center justify-center gap-4 transition-all hover:border-brand/40 hud-card overflow-hidden"
          >
            <div className="absolute inset-0 bg-brand/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Dumbbell className="w-10 h-10 text-brand" />
            <div className="text-center">
              <div className="text-xl font-black uppercase tracking-tighter text-white mb-1">⚡ TRAINING OS</div>
              <div className="text-[10px] text-white/30 uppercase tracking-[0.1em]">Hyrox · Strength · Nutrition · Track</div>
            </div>
            {/* Corner Indicators */}
            <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-brand/20" />
            <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-brand/20" />
            <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-brand/20" />
            <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-brand/20" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectMode('COACH')}
            className="group relative h-48 bg-bg-card border border-white/10 p-8 flex flex-col items-center justify-center gap-4 transition-all hover:border-cyan/40 hud-card overflow-hidden"
          >
            <div className="absolute inset-0 bg-cyan/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <GraduationCap className="w-10 h-10 text-cyan shadow-[0_0_15px_rgba(0,245,255,0.4)]" />
            <div className="text-center">
              <div className="text-xl font-black uppercase tracking-tighter text-white mb-1">🧠 COACHING OS</div>
              <div className="text-[10px] text-white/30 uppercase tracking-[0.1em]">Learn · Build · Earn · Scale</div>
            </div>
            {/* Corner Indicators */}
            <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan/20" />
            <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan/20" />
            <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-cyan/20" />
            <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-cyan/20" />
          </motion.button>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 text-[8px] font-mono text-white/20 uppercase tracking-[0.4em] flex items-center gap-4"
        >
          <span>FITROX NEURAL INTERFACE v2.0</span>
          <span className="w-1 h-1 bg-brand rounded-full animate-pulse" />
          <span>EST. 2026</span>
        </motion.div>
      </div>
    </div>
  );
}
