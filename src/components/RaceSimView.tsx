import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RefreshCcw, ChevronRight, Trophy, Zap, Timer } from 'lucide-react';
import { SimStation } from '../types';

const HYROX_STATIONS: SimStation[] = [
  { id: 1, type: 'run', name: 'Wait / Prep', targetTime: 0 },
  { id: 2, type: 'run', name: '1km Run #1', targetTime: 240 },
  { id: 3, type: 'station', name: '1km SkiErg', targetTime: 240 },
  { id: 4, type: 'run', name: '1km Run #2', targetTime: 250 },
  { id: 5, type: 'station', name: '50m Sled Push', targetTime: 120 },
  { id: 6, type: 'run', name: '1km Run #3', targetTime: 260 },
  { id: 7, type: 'station', name: '50m Sled Pull', targetTime: 180 },
  { id: 8, type: 'run', name: '1km Run #4', targetTime: 270 },
  { id: 9, type: 'station', name: '80m Burpee Broad Jumps', targetTime: 180 },
  { id: 10, type: 'run', name: '1km Run #5', targetTime: 280 },
  { id: 11, type: 'station', name: '1km Rowing', targetTime: 240 },
  { id: 12, type: 'run', name: '1km Run #6', targetTime: 290 },
  { id: 13, type: 'station', name: '200m Farmers Carry', targetTime: 120 },
  { id: 14, type: 'run', name: '1km Run #7', targetTime: 300 },
  { id: 15, type: 'station', name: '100m Sandbag Lunges', targetTime: 240 },
  { id: 16, type: 'run', name: '1km Run #8', targetTime: 310 },
  { id: 17, type: 'station', name: '75/100 Wall Balls', targetTime: 300 },
];

export default function RaceSimView() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stationTimes, setStationTimes] = useState<Record<number, number>>({});
  const [pbs, setPbs] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('fitrox_sim_pbs');
    return saved ? JSON.parse(saved) : {};
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  const formatTime = (s: number) => {
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${mm}:${ss.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    const currentStation = HYROX_STATIONS[currentIdx];
    if (!currentStation) return;
    const newTimes = { ...stationTimes, [currentStation.id]: elapsed };
    setStationTimes(newTimes);
    
    if (currentIdx < HYROX_STATIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setElapsed(0);
    } else {
      // Finished
      setIsRunning(false);
      const totalTime = Object.values(newTimes).reduce((a, b) => (a as number) + (b as number), 0) as number;
      const oldBest = pbs['TOTAL'] || 999999;
      if (totalTime < oldBest) {
         const newPbs = { ...pbs, 'TOTAL': totalTime };
         setPbs(newPbs);
         localStorage.setItem('fitrox_sim_pbs', JSON.stringify(newPbs));
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentIdx(0);
    setElapsed(0);
    setStationTimes({});
  };

  const activeStation = HYROX_STATIONS[currentIdx];
  const progressPercent = (currentIdx / (HYROX_STATIONS.length - 1)) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center">
        <div className="text-[10px] text-brand/60 font-black uppercase tracking-[0.3em] mb-2">Operational Simulation</div>
        <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">HYROX RACE SIMULATOR</h2>
      </header>

      {/* Main HUD */}
      <div className="bg-bg-card border border-white/10 p-8 hud-card card-gradient relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
          <motion.div animate={{ width: `${progressPercent}%` }} className="h-full bg-brand glow-brand" />
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left space-y-2">
            <span className="text-[10px] text-white/30 uppercase font-black tracking-widest">{activeStation.type === 'run' ? 'TRANSMISSION: RUN' : 'OBJECTIVE: STATION'}</span>
            <h3 className="text-3xl md:text-5xl font-black text-brand uppercase leading-none">{activeStation.name}</h3>
            <p className="text-white/40 text-[10px] font-mono uppercase tracking-[0.2em]">Step {currentIdx + 1} of {HYROX_STATIONS.length}</p>
          </div>

          <div className="bg-black/60 p-6 rounded-none border border-white/5 flex flex-col items-center min-w-[200px]">
            <span className="text-[10px] text-white/30 uppercase font-black mb-1">STATION ELAPSED</span>
            <div className="text-5xl font-mono font-black text-white glow-brand">{formatTime(elapsed)}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-8 justify-center md:justify-start">
          <button 
            onClick={() => setIsRunning(!isRunning)}
            className={`px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center gap-3 transition-all ${isRunning ? 'bg-plasma text-white' : 'bg-brand text-black glow-brand'}`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'HOLD PROTOCOL' : 'INITIATE SIM'}
          </button>
          <button 
            onClick={handleNext}
            disabled={!isRunning}
            className="px-8 py-4 bg-white/10 text-white font-black uppercase tracking-widest text-xs border border-white/20 flex items-center gap-3 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            NEXT STATION <ChevronRight className="w-4 h-4" />
          </button>
          <button onClick={handleReset} className="px-6 py-4 text-white/40 hover:text-white transition-colors">
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Progress List */}
        <div className="md:col-span-2 space-y-2">
           <h4 className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] px-2 mb-4">Course Progress</h4>
           <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
             {HYROX_STATIONS.slice(1).map((s, i) => {
               const idx = i + 1;
               const isComplete = idx < currentIdx;
               const isActive = idx === currentIdx;
               return (
                 <div key={s.id} className={`p-4 border transition-all flex justify-between items-center ${isActive ? 'bg-brand/5 border-brand text-brand' : isComplete ? 'bg-white/5 border-white/10 opacity-30' : 'bg-transparent border-white/5 text-white/40'}`}>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs">{idx.toString().padStart(2, '0')}</span>
                      <span className="font-black uppercase text-[10px] tracking-widest">{s.name}</span>
                    </div>
                    {isComplete && <div className="text-[10px] font-mono">{formatTime(stationTimes[s.id] || 0)}</div>}
                    {isActive && <Zap className="w-4 h-4 animate-pulse" />}
                 </div>
               );
             })}
           </div>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
          <div className="bg-bg-card border border-white/10 p-6 hud-card">
            <h4 className="text-[10px] text-white/20 uppercase font-black mb-4 flex items-center gap-2">
              <Trophy className="w-3 h-3 text-brand" /> Personal Best
            </h4>
            <div className="text-3xl font-black text-white font-mono">{pbs['TOTAL'] ? formatTime(pbs['TOTAL']) : '--:--'}</div>
            <div className="text-[8px] text-white/20 uppercase mt-2">Overall Race Time</div>
          </div>

          <div className="bg-bg-card border border-white/10 p-6 hud-card">
            <h4 className="text-[10px] text-white/20 uppercase font-black mb-4 flex items-center gap-2">
              <Timer className="w-3 h-3 text-cyan" /> Simulation Total
            </h4>
            <div className="text-3xl font-black text-white font-mono">
              {formatTime(Object.values(stationTimes).reduce((a, b) => (a as number) + (b as number), 0) as number)}
            </div>
            <div className="text-[8px] text-white/20 uppercase mt-2">Active Combat Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}
