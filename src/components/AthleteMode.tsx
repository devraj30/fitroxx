import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  ClipboardList, 
  LineChart, 
  Utensils, 
  Play, 
  Square, 
  RefreshCcw, 
  Save, 
  Plus, 
  CheckCircle2,
  Camera,
  Upload,
  Search,
  Sparkles,
  Loader2,
  Trophy,
  Target
} from 'lucide-react';
import { 
  INITIAL_WEEKLY_PLAN, 
  getStatusColor, 
  formatTime,
  calculateBMI,
  calculateIdealWeight,
  getBMICategory,
  TrainingDay,
  WorkoutLogEntry,
  BodyMetrics,
  HyroxPBs,
  DailyNutrition,
  NutritionAnalysis,
} from '../types';
import { analyzeNutrition } from '../services/geminiService';
import BodyScoreMeter from './BodyScoreMeter';
import AIPlanView from './AIPlanView';
import RaceSimView from './RaceSimView';

interface AthleteModeProps {
  activeTabFromApp: string;
  onXpGain?: (amt: number) => void;
}

export default function AthleteMode({ activeTabFromApp, onXpGain }: AthleteModeProps) {
  // --- STATE ---
  const [weeklyPlan] = useState<TrainingDay[]>(INITIAL_WEEKLY_PLAN);
  const [workoutLog, setWorkoutLog] = useState<WorkoutLogEntry[]>(() => {
    const saved = localStorage.getItem('fitrox_workout_log');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Active Timer / Logger
  const [isLogging, setIsLogging] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [activeDay, setActiveDay] = useState<TrainingDay | null>(null);
  const [loggedExercises, setLoggedExercises] = useState<any[]>([]);

  // Body Metrics
  const [metrics, setMetrics] = useState<BodyMetrics[]>(() => {
    const saved = localStorage.getItem('fitrox_metrics');
    return saved ? JSON.parse(saved) : [];
  });
  const [pbs, setPbs] = useState<HyroxPBs>(() => {
    const saved = localStorage.getItem('fitrox_pbs');
    return saved ? JSON.parse(saved) : { ski1000: '0:00', sledPush: '0:00', row1000: '0:00', wallBalls: 0 };
  });

  // Nutrition
  const [nutrition, setNutrition] = useState<DailyNutrition>(() => {
    const saved = localStorage.getItem('fitrox_nutrition');
    const today = new Date().toISOString().split('T')[0];
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === today) return parsed;
    }
    return {
      date: today,
      meals: Array(6).fill(null).map((_, i) => ({
        id: `meal-${i}`,
        name: ['Pre-workout', 'Breakfast', 'Snack', 'Lunch', 'Pre-training', 'Dinner'][i],
        food: '',
        protein: 0,
        calories: 0
      })),
      waterMl: 0,
      calorieGoal: 2500
    };
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('fitrox_workout_log', JSON.stringify(workoutLog));
  }, [workoutLog]);

  useEffect(() => {
    localStorage.setItem('fitrox_metrics', JSON.stringify(metrics));
    localStorage.setItem('fitrox_pbs', JSON.stringify(pbs));
  }, [metrics, pbs]);

  useEffect(() => {
    localStorage.setItem('fitrox_nutrition', JSON.stringify(nutrition));
  }, [nutrition]);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLogging) {
      interval = setInterval(() => setSessionTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isLogging]);

  const totalProtein = nutrition.meals.reduce((sum, m) => sum + m.protein, 0);
  const totalCalories = nutrition.meals.reduce((sum, m) => sum + m.calories, 0);

  const calculateBodyScore = () => {
    const lastWeight = metrics[0]?.weight || 75;
    const height = metrics[0]?.height || 175;
    const bmiVal = calculateBMI(lastWeight, height);
    
    // 1. BMI Score (Ideal: 22) - 30 points
    const bmiScore = Math.max(0, 30 - Math.abs(bmiVal - 22) * 5);
    
    // 2. Training Score - 30 points
    const workoutScore = Math.min(30, workoutLog.length * 5);
    
    // 3. Nutrition Score - 20 points
    const proteinScore = Math.min(10, (totalProtein / 140) * 10);
    const waterScore = Math.min(10, (nutrition.waterMl / 3000) * 10);
    
    // 4. PB Score - 20 points
    const pbCount = Object.values(pbs).filter(v => v !== '0:00' && v !== 0).length;
    const pbScore = (pbCount / 4) * 20;

    const total = Math.round(bmiScore + workoutScore + proteinScore + waterScore + pbScore);
    return {
      total: Math.min(100, total),
      breakdown: {
        bmi: Math.round((bmiScore / 30) * 100),
        workouts: Math.round((workoutScore / 30) * 100),
        protein: Math.round((proteinScore / 10) * 100),
        hydration: Math.round((waterScore / 10) * 100),
        pbs: Math.round((pbScore / 20) * 100)
      }
    };
  };

  const bodyScoreData = calculateBodyScore();

  return (
    <div className="space-y-8">
      {activeTabFromApp !== 'ai-plan' && activeTabFromApp !== 'race-sim' && (
        <div className="flex space-x-3 overflow-x-auto pb-4 scrollbar-hide">
          {weeklyPlan.map((day, idx) => {
            const isToday = idx === (new Date().getDay() + 6) % 7;
            return (
              <div 
                key={day.day} 
                className={`flex-shrink-0 w-32 p-4 rounded-none border transition-all hud-card ${
                  isToday 
                    ? 'border-brand bg-bg-card shadow-[0_0_20px_rgba(184,255,0,0.1)]' 
                    : 'border-white/10 bg-bg-card'
                }`}
              >
                <div className={`text-[10px] uppercase mb-2 font-black ${isToday ? 'text-brand' : 'text-white/40'}`}>
                  {day.day} {isToday && '• Active'}
                </div>
                <div className={`text-[10px] px-2 py-0.5 rounded-none border inline-block mb-2 font-black uppercase tracking-tighter ${getStatusColor(day.type)}`}>
                  {day.type}
                </div>
                <div className="text-xs font-black uppercase leading-tight truncate">{day.exercises[0]?.name || 'Recovery'}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="min-h-0">
        <AnimatePresence mode="wait">
          {activeTabFromApp === 'ai-plan' && <div key="ai-plan"><AIPlanView /></div>}
          {activeTabFromApp === 'plan' && <div key="plan"><WeeklyPlanView plan={weeklyPlan} /></div>}
          {activeTabFromApp === 'logger' && (
            <div key="logger">
              <WorkoutLoggerView 
                plan={weeklyPlan}
                activeDay={activeDay}
                setActiveDay={setActiveDay}
                isLogging={isLogging}
                setIsLogging={setIsLogging}
                sessionTime={sessionTime}
                setSessionTime={setSessionTime}
                loggedExercises={loggedExercises}
                setLoggedExercises={setLoggedExercises}
                onSave={(log: any) => {
                  setWorkoutLog([log, ...workoutLog]);
                  onXpGain?.(50);
                }}
              />
            </div>
          )}
          {activeTabFromApp === 'progress' && (
            <div key="progress" className="space-y-8">
              <BodyScoreMeter score={bodyScoreData.total} metrics={bodyScoreData.breakdown} />
              <ProgressTrackerView 
                metrics={metrics}
                setMetrics={(m: any) => {
                  setMetrics(m);
                  onXpGain?.(10);
                }}
                pbs={pbs}
                setPbs={(p: any) => {
                  setPbs(p);
                  onXpGain?.(25);
                }}
              />
            </div>
          )}
          {activeTabFromApp === 'nutrition' && (
            <div key="nutrition">
              <NutritionView 
                nutrition={nutrition}
                setNutrition={(n: any) => {
                  setNutrition(n);
                  if (n.waterMl > nutrition.waterMl) onXpGain?.(2);
                }}
                totalProtein={totalProtein}
                totalCalories={totalCalories}
              />
            </div>
          )}
          {activeTabFromApp === 'race-sim' && <div key="race-sim"><RaceSimView /></div>}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- SUB-VIEWS ---

function WeeklyPlanView({ plan }: { plan: TrainingDay[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-4"
    >
      {plan.map(day => (
        <div key={day.day} className="bg-bg-card border border-white/10 p-5 md:p-6 rounded-none hud-card group hover:border-brand/40 transition-all card-gradient">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none">{day.day}</h3>
            <span className={`px-2 py-0.5 border text-[10px] font-black uppercase tracking-tighter rounded-none ${getStatusColor(day.type)}`}>
              {day.type}
            </span>
          </div>
          <ul className="space-y-4">
            {day.exercises.map(ex => (
              <li key={ex.id} className="border-l border-brand pl-3">
                <div className="text-xs font-black uppercase tracking-wide group-hover:text-brand transition-colors">{ex.name}</div>
                <div className="text-[10px] text-white/30 font-mono">{ex.sets} SETS × {ex.reps}</div>
              </li>
            ))}
            {day.exercises.length === 0 && <li className="text-[10px] text-white/20 italic font-mono uppercase tracking-widest">Protocol: Active Recovery</li>}
          </ul>
        </div>
      ))}
    </motion.div>
  );
}

function WorkoutLoggerView({ plan, activeDay, setActiveDay, isLogging, setIsLogging, sessionTime, setSessionTime, loggedExercises, setLoggedExercises, onSave }: any) {
  const startLogging = (day: TrainingDay) => {
    setActiveDay(day);
    setLoggedExercises(day.exercises.map(ex => ({ ...ex, weight: 0, reps: ex.reps.includes('-') ? parseInt(ex.reps) : parseInt(ex.reps) || 0, completed: false })));
    setIsLogging(true);
    setSessionTime(0);
  };

  const handleSave = () => {
    const totalVolume = loggedExercises.reduce((sum: number, ex: any) => sum + (ex.weight * (parseInt(ex.reps) || 0) * ex.sets), 0);
    onSave({
      date: new Date().toISOString(),
      dayName: activeDay.day,
      exercises: loggedExercises,
      totalVolume,
      duration: sessionTime
    });
    setIsLogging(false);
    setActiveDay(null);
  };

  if (!isLogging) {
    return (
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-10 overflow-hidden">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-2">INITIATE SESSION</h2>
          <p className="text-white/40 uppercase tracking-[0.3em] text-[10px]">Select tactical protocol to begin tracking</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {plan.map((day: any) => (
            <button 
              key={day.day}
              onClick={() => startLogging(day)}
              className="flex items-center justify-between bg-bg-card border border-white/10 p-6 rounded-none hover:border-brand transition-all group hud-card card-gradient shadow-xl"
            >
              <div className="flex items-center gap-5">
                <div className={`w-1.5 h-12 rounded-none bg-brand glow-brand`} />
                <div className="text-left">
                  <div className="text-xl leading-none mb-1 text-white font-black uppercase tracking-tighter">{day.day} — {day.type}</div>
                  <div className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-mono">{day.exercises.length} Exercises Loaded</div>
                </div>
              </div>
              <div className="w-10 h-10 rounded-none border border-white/10 flex items-center justify-center group-hover:bg-brand group-hover:text-black transition-all">
                <Play className="w-4 h-4 fill-current" />
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto px-1">
      <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-none mb-8 relative overflow-hidden hud-card card-gradient">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="relative z-10 w-full">
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-2 leading-none">{activeDay.day}</h2>
            <p className="text-brand uppercase tracking-[0.4em] text-[10px] md:text-xs mb-8 font-black">Active Protocol: {activeDay.type}</p>
            <div className="flex gap-4">
              <button onClick={() => setIsLogging(!isLogging)} className="bg-brand text-black px-6 py-2 rounded-none text-xs font-black uppercase tracking-widest transition-all hover:brightness-110 active:scale-95 glow-brand">
                {isLogging ? 'HOLD' : 'RESUME'}
              </button>
              <button onClick={() => setSessionTime(0)} className="bg-white/5 hover:bg-white/10 px-6 py-2 rounded-none text-xs font-black uppercase tracking-widest transition-all border border-white/10">
                RESET
              </button>
            </div>
          </div>
          <div className="bg-black/60 px-6 md:px-8 py-3 md:py-4 rounded-none border border-white/5 flex flex-row md:flex-col items-center md:items-end gap-3 md:gap-1 backdrop-blur-sm self-center md:self-start w-full md:w-auto justify-between md:justify-center">
            <span className="text-[10px] text-white/40 font-black uppercase tracking-widest">Protocol Timer</span>
            <span className="text-3xl md:text-5xl font-mono text-brand glow-brand leading-none">{formatTime(sessionTime)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-32">
        {loggedExercises.map((ex: any, idx: number) => (
          <div key={ex.id} className={`bg-bg-card border border-white/10 p-6 rounded-none hud-card transition-all shadow-lg ${ex.completed ? 'opacity-40 grayscale' : 'hover:border-white/20'}`}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="text-3xl font-black uppercase tracking-tighter text-white">{ex.name}</h4>
                <p className="text-[10px] text-brand/60 uppercase font-black tracking-widest mt-1">Target: {ex.sets} x {ex.reps}</p>
              </div>
              <button 
                onClick={() => {
                  const newEx = [...loggedExercises];
                  newEx[idx].completed = !newEx[idx].completed;
                  setLoggedExercises(newEx);
                }}
                className={`w-10 h-10 rounded-none border flex items-center justify-center transition-all ${ex.completed ? 'bg-brand border-brand text-black glow-brand' : 'border-white/10 text-white/20 hover:text-white hover:border-white'}`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              <div className="bg-black/40 p-4 rounded-none border border-white/5 col-span-2 md:col-span-1">
                <label className="block text-[10px] text-white/20 uppercase tracking-widest mb-2 font-black">Plan Sets</label>
                <div className="text-2xl font-mono text-white/80 font-black">{ex.sets}</div>
              </div>
              <div className="bg-black/40 p-4 rounded-none border border-white/5">
                <label className="block text-[10px] text-brand/60 uppercase tracking-widest mb-1 font-black">Actual Reps</label>
                <input 
                  type="number"
                  value={ex.reps}
                  onChange={(e) => {
                    const newEx = [...loggedExercises];
                    newEx[idx].reps = e.target.value;
                    setLoggedExercises(newEx);
                  }}
                  className="bg-transparent w-full text-3xl font-mono text-brand font-black outline-none"
                />
              </div>
              <div className="bg-black/40 p-4 rounded-none border border-white/5">
                <label className="block text-[10px] text-brand/60 uppercase tracking-widest mb-1 font-black">Weight (KG)</label>
                <input 
                  type="number"
                  value={ex.weight}
                  onChange={(e) => {
                    const newEx = [...loggedExercises];
                    newEx[idx].weight = e.target.value;
                    setLoggedExercises(newEx);
                  }}
                  className="bg-transparent w-full text-3xl font-mono text-brand font-black outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-4 md:bottom-10 right-4 md:right-10 left-4 md:left-[280px] lg:left-[280px] flex flex-col md:flex-row gap-4 items-center justify-between bg-bg-header/80 backdrop-blur-xl border border-brand/20 p-5 md:p-6 rounded-none shadow-2xl z-40 md:max-w-4xl transition-all">
        <div className="w-full md:w-auto flex justify-between md:block">
          <div className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-1">Total Throughput</div>
          <div className="text-3xl md:text-4xl font-mono font-black text-brand glow-brand">
            {loggedExercises.reduce((sum: number, ex: any) => sum + (ex.weight * (parseInt(ex.reps) || 0) * ex.sets), 0).toLocaleString()}
            <span className="text-sm text-white/30 ml-2 font-black uppercase tracking-normal">KG</span>
          </div>
        </div>
        <button 
          onClick={handleSave}
          className="w-full md:w-auto bg-brand text-black px-12 py-3 md:py-4 rounded-none font-black uppercase tracking-widest text-xs md:text-sm hover:brightness-110 active:scale-95 transition-all glow-brand"
        >
          CONSOLIDATE MISSION
        </button>
      </div>
    </motion.div>
  );
}

function ProgressTrackerView({ metrics, setMetrics, pbs, setPbs }: any) {
  const [newMetrics, setNewMetrics] = useState({ weight: metrics[0]?.weight || 0, height: metrics[0]?.height || 175, waist: metrics[0]?.waist || 0, chest: metrics[0]?.chest || 0, arms: metrics[0]?.arms || 0 });

  const addMetrics = () => {
    if (newMetrics.weight === 0) return;
    setMetrics([{ ...newMetrics, date: new Date().toLocaleDateString() }, ...metrics.slice(0, 9)]);
  };

  const currentBMI = calculateBMI(metrics[0]?.weight, metrics[0]?.height);
  const idealWeight = calculateIdealWeight(metrics[0]?.height);
  const bmiInfo = getBMICategory(currentBMI);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="lg:grid lg:grid-cols-3 gap-8 space-y-8 lg:space-y-0">
      <div className="lg:col-span-2 space-y-8">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-none hud-card card-gradient flex flex-col justify-between">
            <div>
              <h4 className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black mb-2">Neural Status Indices</h4>
              <div className="text-5xl md:text-7xl font-mono font-black text-brand leading-none mb-4">{currentBMI || '--'}</div>
              <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${bmiInfo.color}`}>{bmiInfo.label} PROTOCOL</div>
            </div>
            <div className="pt-6 border-t border-white/5 mt-6">
              <div className="text-[9px] text-white/20 uppercase font-bold mb-1">Calibration Target</div>
              <div className="text-2xl font-mono text-white/60 font-black">IBW: {idealWeight}KG</div>
            </div>
          </div>

          <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-6">Tactical Protocol recommendations</h3>
            <div className="space-y-4">
              <div className="p-4 bg-black/40 rounded-none border border-brand/20 shadow-[0_0_15px_rgba(184,255,0,0.05)]">
                <div className="text-[10px] text-brand uppercase font-black mb-2 flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-3 h-3" /> System Recommendation
                </div>
                <div className="text-xs text-white/60 leading-relaxed font-bold">
                  {currentBMI > 25 
                    ? "DEFICIT_OVERRIDE: High output, low volume density. Target 2.4g/kg protein. Fasted LISS cardio mandated."
                    : "SURPLUS_EXPANSION: Progressive hyper-overload focus. 400kcal net surplus. Intra-workout glucose spike required."}
                </div>
              </div>
              <div className="text-[8px] text-white/20 uppercase font-bold tracking-widest">Protocol generated from biometric baseline</div>
            </div>
          </div>
        </div>

        <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient">
          <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">BIOMETRIC DATA ENTRY</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
            {[
              { key: 'weight', label: 'Weight', unit: 'kg' },
              { key: 'height', label: 'Height', unit: 'cm' },
              { key: 'waist', label: 'Waist', unit: 'cm' },
              { key: 'chest', label: 'Chest', unit: 'cm' },
              { key: 'arms', label: 'Arms', unit: 'cm' },
            ].map(item => (
              <div key={item.key} className="bg-black/40 p-4 rounded-none border border-white/5">
                <label className="block text-[10px] text-white/30 uppercase tracking-widest mb-1 font-black">{item.label} ({item.unit})</label>
                <input 
                  type="number" 
                  value={(newMetrics as any)[item.key] || ""}
                  onChange={(e) => setNewMetrics({...newMetrics, [item.key]: parseFloat(e.target.value) || 0})}
                  className="bg-transparent border-b border-white/10 w-full py-2 font-mono font-black text-2xl text-brand outline-none focus:border-brand transition-all"
                />
              </div>
            ))}
          </div>
          <button onClick={addMetrics} className="w-full bg-brand text-black p-5 rounded-none font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center justify-center gap-3 glow-brand">
            <Save className="w-5 h-5" /> SYNC BIOMETRIC RECORDS
          </button>
        </div>

        <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-8">Subject weight distribution matrix</h3>
          <div className="space-y-6">
            {metrics.length > 0 && (
              <div className="flex items-end gap-2 h-48 border-b border-white/5 pb-4 px-2">
                {metrics.map((m: any, idx: number) => {
                  const max = Math.max(...metrics.map((x: any) => x.weight));
                  const height = (m.weight / max) * 100;
                  return (
                    <div key={idx} className="flex-1 bg-white/5 rounded-none transition-all relative group hover:bg-brand/20" style={{ height: `${height}%` }}>
                      <div className="absolute top-0 left-0 right-0 h-1 bg-brand opacity-0 group-hover:opacity-100 shadow-[0_0_10px_#B8FF00] transition-opacity" />
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 hidden group-hover:block bg-brand text-black text-[9px] font-black px-2 py-1 rounded-none uppercase">
                        {m.weight}KG
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] text-white/20 whitespace-nowrap rotate-[-45deg] font-mono">{m.date}</div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="grid grid-cols-2 gap-8 pt-8">
              <div>
                <div className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-black mb-1">Baseline Weight</div>
                <div className="text-4xl font-mono font-black text-white">{metrics[0]?.weight || '--'} <span className="text-sm text-white/20">KG</span></div>
              </div>
              <div>
                <div className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-black mb-1">System Delta</div>
                <div className="text-4xl font-mono font-black text-brand">
                   {metrics.length > 1 ? (metrics[0].weight - metrics[metrics.length-1].weight).toFixed(1) : '0.0'} 
                   <span className="text-sm text-white/20 ml-2">KG</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-8">Performance Vault: Combat Ready</h3>
        <div className="space-y-8">
          {[
            { id: 'ski1000', label: 'SkiErg 1000m (Time)', value: pbs.ski1000, icon: RefreshCcw },
            { id: 'sledPush', label: 'Sled Push 50m (Time)', value: pbs.sledPush, icon: Target },
            { id: 'row1000', label: 'Row 1000m (Time)', value: pbs.row1000, icon: Play },
            { id: 'wallBalls', label: 'Wall Balls (PB Reps/Min)', value: pbs.wallBalls, icon: CheckCircle2 },
          ].map(pb => (
            <div key={pb.id} className="relative group">
              <label className="block text-[10px] text-white/30 uppercase tracking-widest mb-2 font-black pl-1">{pb.label}</label>
              <div className="relative">
                 <input 
                  type={pb.id === 'wallBalls' ? 'number' : 'text'}
                  value={pb.value}
                  onChange={(e) => setPbs({...pbs, [pb.id]: e.target.value})}
                  className="bg-black/40 border border-white/10 w-full p-5 font-mono text-4xl text-brand font-black leading-none rounded-none outline-none group-hover:border-brand/40 group-focus:border-brand transition-all border-l-4 border-l-brand glow-brand/5"
                />
                <pb.icon className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-brand/20 group-hover:text-brand/40 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function NutritionView({ nutrition, setNutrition, totalProtein, totalCalories }: any) {
  const proteinGoal = 140;
  const proteinProgress = (totalProtein / proteinGoal) * 100;
  const calGoal = nutrition.calorieGoal || 2500;
  const calProgress = (totalCalories / calGoal) * 100;
  const waterGoal = 3500;
  const waterProgress = (nutrition.waterMl / waterGoal) * 100;

  const updateMeal = (idx: number, field: string, value: any) => {
    const newMeals = [...nutrition.meals];
    newMeals[idx][field] = value;
    setNutrition({ ...nutrition, meals: newMeals });
  };

  const addWater = (ml: number) => {
    setNutrition({ ...nutrition, waterMl: nutrition.waterMl + ml });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="lg:grid lg:grid-cols-2 gap-8 space-y-8 lg:space-y-0">
      <div className="space-y-8">
        <AIScanner />
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 blur-3xl -mr-16 -mt-16 rounded-full" />
            <div className="flex justify-between items-end mb-6 relative z-10">
              <div>
                <div className="text-[10px] text-white/30 uppercase mb-2 tracking-[0.2em] font-black">Structure Protocol</div>
                <div className="text-5xl font-mono leading-none tracking-tighter text-white font-black">{totalProtein}<span className="text-sm text-white/30 font-sans ml-1 uppercase">G</span></div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-white/20 uppercase mb-2 tracking-widest font-black">Quota</div>
                <div className="text-xl font-mono text-brand font-black">{proteinGoal}G</div>
              </div>
            </div>
            <div className="h-1.5 bg-white/5 rounded-none overflow-hidden relative z-10 border border-white/5">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: `${Math.min(proteinProgress, 100)}%` }}
                className={`h-full transition-all duration-700 ${proteinProgress >= 100 ? 'bg-brand glow-brand' : 'bg-brand/60'}`}
              />
            </div>
          </div>

          <div className="bg-bg-card border border-white/10 p-8 rounded-none hud-card card-gradient shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-plasma/5 blur-3xl -mr-16 -mt-16 rounded-full" />
            <div className="flex justify-between items-end mb-6 relative z-10">
              <div>
                <div className="text-[10px] text-white/30 uppercase mb-2 tracking-[0.2em] font-black">Energy Bank</div>
                <div className="text-5xl font-mono leading-none tracking-tighter text-white font-black">{totalCalories}<span className="text-sm text-white/30 font-sans ml-1 uppercase">K</span></div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-white/20 uppercase mb-2 tracking-widest font-black">Limit</div>
                <div className="text-xl font-mono text-white/40 font-black">{calGoal}</div>
              </div>
            </div>
            <div className="h-1.5 bg-white/5 rounded-none overflow-hidden relative z-10 border border-white/5">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: `${Math.min(calProgress, 100)}%` }}
                className={`h-full transition-all duration-700 ${calProgress >= 100 ? 'bg-plasma glow-plasma' : 'bg-brand glow-brand'}`}
              />
            </div>
          </div>
        </div>

        <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-none hud-card card-gradient shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="w-full">
              <div className="text-[10px] text-white/30 uppercase mb-2 tracking-[0.2em] font-black">Hydration System Baseline</div>
              <div className="text-5xl md:text-7xl font-mono leading-none tracking-tighter text-white font-black">{nutrition.waterMl}<span className="text-xl text-white/20 font-sans ml-2">ML</span></div>
              <div className="flex flex-wrap gap-2 md:gap-3 mt-6 md:mt-8">
                <button onClick={() => addWater(250)} className="bg-white/5 border border-white/10 hover:bg-brand hover:text-black px-6 py-3 rounded-none flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all">
                  <Plus className="w-3 h-3" /> 250ML Intake
                </button>
                <button onClick={() => addWater(500)} className="bg-white/5 border border-white/10 hover:bg-brand hover:text-black px-6 py-3 rounded-none flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all">
                  <Plus className="w-3 h-3" /> 500ML Intake
                </button>
                <button onClick={() => setNutrition({...nutrition, waterMl: 0})} className="px-4 py-3 text-plasma opacity-40 hover:opacity-100 transition-opacity">
                  <RefreshCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="w-full md:w-32 h-24 md:h-48 bg-black/40 rounded-none relative overflow-hidden border border-white/10 p-1 group-hover:border-brand/40 transition-colors">
               <motion.div 
                 initial={{ height: 0 }}
                 animate={{ 
                   height: window.innerWidth < 768 ? '100%' : `${Math.min(waterProgress, 100)}%`,
                   width: window.innerWidth < 768 ? `${Math.min(waterProgress, 100)}%` : '100%'
                 }}
                 className="absolute bottom-0 left-0 bg-brand/10 shadow-[0_0_25px_rgba(184,255,0,0.2)]"
               />
               <div className="absolute inset-0 flex items-center justify-center font-mono text-3xl font-black text-brand animate-pulse">{Math.round(waterProgress)}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] text-white/30 uppercase tracking-[0.3em] font-black mb-4 pl-2 flex items-center gap-2">
           Intake Protocol Log <span className="w-1 h-1 bg-brand rounded-full animate-pulse" />
        </h3>
        {nutrition.meals.filter(Boolean).map((meal: any, idx: number) => (
          <div key={meal?.id || idx} className="bg-bg-card border border-white/10 p-5 rounded-none flex flex-col md:flex-row gap-6 items-start md:items-center hud-card card-gradient group hover:border-brand/30 transition-all">
            <div className="w-full md:w-32 shrink-0 flex md:flex-col gap-4">
              <div className="flex-1 md:flex-none">
                <label className="block text-[8px] text-white/20 uppercase tracking-[0.2em] mb-1 font-black">Protein Matrix</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={meal.protein || ""}
                    onChange={(e) => updateMeal(idx, 'protein', parseInt(e.target.value) || 0)}
                    className="bg-black/60 border border-white/10 rounded-none w-full p-2 text-xl font-mono text-white font-black outline-none focus:border-brand transition-all"
                  />
                  <span className="absolute right-2 bottom-2 text-[8px] text-white/20 font-black">G</span>
                </div>
              </div>
              <div className="flex-1 md:flex-none">
                <label className="block text-[8px] text-white/20 uppercase tracking-[0.2em] mb-1 font-black">Energy Output</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={meal.calories || ""}
                    onChange={(e) => updateMeal(idx, 'calories', parseInt(e.target.value) || 0)}
                    className="bg-black/60 border border-white/10 rounded-none w-full p-2 text-xl font-mono text-brand font-black outline-none focus:border-brand transition-all"
                  />
                  <span className="absolute right-2 bottom-2 text-[8px] text-white/20 font-black uppercase">K</span>
                </div>
              </div>
            </div>
            <div className="flex-1 w-full">
              <label className="block text-[8px] text-white/20 uppercase tracking-[0.2em] mb-1 font-black">Bio-Compound identifier</label>
              <textarea 
                placeholder="INPUT DATA..."
                value={meal.food}
                rows={1}
                onChange={(e) => updateMeal(idx, 'food', e.target.value)}
                className="bg-transparent border-b border-white/10 w-full p-2 text-[11px] font-black uppercase text-white/80 outline-none focus:border-brand transition-all placeholder:text-white/10"
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function AIScanner() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NutritionAnalysis | null>(null);
  const [mode, setMode] = useState<'TEXT' | 'IMAGE'>('TEXT');

  const onScan = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const data = await analyzeNutrition(input);
    setResult(data);
    setLoading(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const data = base64.split(',')[1];
      setLoading(true);
      const res = await analyzeNutrition({ mimeType: file.type, data });
      setResult(res);
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-none hud-card card-gradient shadow-2xl space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="text-[10px] text-brand uppercase mb-1 tracking-[0.3em] font-black flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> ANALYTICAL ENGINE
          </div>
          <h3 className="text-2xl font-black uppercase tracking-tighter text-white">BIO-SCANNER PROTOCOL</h3>
        </div>
        <div className="flex bg-black rounded-none p-1 border border-white/10 w-full md:w-auto">
          <button 
            onClick={() => setMode('TEXT')}
            className={`flex-1 md:flex-none px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'TEXT' ? 'bg-white/10 text-brand' : 'text-white/40'}`}
          >
            TERMINAL
          </button>
          <button 
            onClick={() => setMode('IMAGE')}
            className={`flex-1 md:flex-none px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'IMAGE' ? 'bg-white/10 text-brand' : 'text-white/40'}`}
          >
            OPTIC
          </button>
        </div>
      </div>

      {mode === 'TEXT' ? (
        <div className="relative group">
          <input 
            type="text" 
            placeholder="INPUT COMMAND..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onScan()}
            className="w-full bg-black/40 border border-white/10 rounded-none p-5 pl-14 font-mono text-sm text-white outline-none focus:border-brand transition-all group-hover:border-white/20"
          />
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-brand transition-colors" />
          <button 
            onClick={onScan}
            disabled={loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand text-black px-5 py-2.5 rounded-none text-[10px] font-black uppercase tracking-widest glow-brand flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'EXECUTE'}
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 bg-black/20 rounded-none p-12 cursor-pointer hover:border-brand/60 transition-all group">
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          <div className="w-16 h-16 bg-white/5 rounded-none flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(184,255,0,0.1)]">
            {loading ? <Loader2 className="w-8 h-8 text-brand animate-spin" /> : <Camera className="w-8 h-8 text-brand" />}
          </div>
          <div className="text-xl font-black mb-1 uppercase tracking-tighter text-white">INITIATE VISION SCAN</div>
          <div className="text-[10px] text-white/30 uppercase tracking-[0.3em]">Capture compound for system processing</div>
        </label>
      )}

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-6 border-t border-white/5 grid grid-cols-2 md:grid-cols-3 gap-4"
          >
            <div className="col-span-2 md:col-span-3 pb-2">
              <div className="text-[10px] text-white/30 uppercase font-black tracking-widest">Identified Compound</div>
              <div className="text-3xl font-black text-white uppercase tracking-tighter">{result.foodName}</div>
              <div className="text-[10px] text-brand/60 uppercase font-mono font-black mt-1">Tolerance: {result.servingSize}</div>
            </div>
            
            <div className="bg-bg-card border border-white/10 p-5 hud-card">
              <div className="text-[10px] text-white/30 uppercase font-black mb-1">Energy</div>
              <div className="text-3xl font-black text-brand font-mono">{result.calories}K</div>
            </div>
            <div className="bg-bg-card border border-white/10 p-5 hud-card">
              <div className="text-[10px] text-white/30 uppercase font-black mb-1">Structure</div>
              <div className="text-3xl font-black text-white font-mono">{result.protein}G</div>
            </div>
            <div className="bg-bg-card border border-white/10 p-5 hud-card">
              <div className="text-[10px] text-white/30 uppercase font-black mb-1">Distribution</div>
              <div className="text-[10px] font-mono text-white/40 font-black">C: {result.carbs}G • F: {result.fats}G</div>
            </div>

            <button 
              onClick={() => setResult(null)}
              className="col-span-2 md:col-span-3 p-3 text-[10px] text-white/40 uppercase font-black tracking-[0.4em] hover:text-white transition-all underline decoration-brand underline-offset-8"
            >
              PURGE DATA
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
