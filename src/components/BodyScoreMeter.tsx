import React from 'react';
import { motion } from 'motion/react';
import { useCountUp } from '../hooks/useCountUp';
import { TrendingUp, Activity, Droplets, Target, Trophy } from 'lucide-react';

interface BodyScoreMeterProps {
  score: number;
  metrics: {
    bmi: number;
    workouts: number;
    protein: number;
    hydration: number;
    pbs: number;
  };
}

export default function BodyScoreMeter({ score, metrics }: BodyScoreMeterProps) {
  const animatedScore = useCountUp(score);
  
  const getScoreColor = (s: number) => {
    if (s >= 80) return 'text-brand';
    if (s >= 60) return 'text-yellow-400';
    return 'text-plasma';
  };

  const getScoreGlow = (s: number) => {
    if (s >= 80) return 'rgba(184,255,0,0.3)';
    if (s >= 60) return 'rgba(250,204,21,0.3)';
    return 'rgba(255,61,255,0.3)';
  };

  return (
    <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-none hud-card card-gradient">
      <div className="flex flex-col md:flex-row gap-8 items-center">
        {/* Meter Circle */}
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="96" cy="96" r="88"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-white/5"
            />
            <motion.circle
              cx="96" cy="96" r="88"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 88}
              initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - score / 100) }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={getScoreColor(score)}
              style={{ filter: `drop-shadow(0 0 8px ${getScoreGlow(score)})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-black font-mono leading-none">{animatedScore}</span>
            <span className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Body Score</span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex-1 w-full space-y-4">
          <h4 className="text-[10px] text-brand/60 font-black uppercase tracking-[0.2em] mb-4">Metric Breakdown</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40">
                <span className="flex items-center gap-2"><TrendingUp className="w-3 h-3" /> BMI Optimization</span>
                <span>{metrics.bmi}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.bmi}%` }} className="h-full bg-brand/60" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40">
                <span className="flex items-center gap-2"><Activity className="w-3 h-3" /> Volume Load</span>
                <span>{metrics.workouts}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.workouts}%` }} className="h-full bg-cyan/60" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40">
                <span className="flex items-center gap-2"><Activity className="w-3 h-3" /> Protein Intake</span>
                <span>{metrics.protein}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.protein}%` }} className="h-full bg-brand/60" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40">
                <span className="flex items-center gap-2"><Droplets className="w-3 h-3" /> Hydration Level</span>
                <span>{metrics.hydration}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.hydration}%` }} className="h-full bg-blue-500/60" />
              </div>
            </div>

            <div className="space-y-1 col-span-2 pt-2">
              <div className="flex justify-between text-[10px] uppercase font-bold text-white/40">
                <span className="flex items-center gap-2"><Trophy className="w-3 h-3" /> Hyrox Readiness</span>
                <span>{metrics.pbs}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.pbs}%` }} className="h-full bg-plasma/60" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 text-[9px] text-white/20 italic uppercase">
            * Score updates dynamically based on system throughput and biometric input.
          </div>
        </div>
      </div>
    </div>
  );
}
