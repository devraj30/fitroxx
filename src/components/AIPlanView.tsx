import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Calendar, Utensils, RefreshCcw, Loader2, AlertTriangle, CheckCircle2, Droplets, Pill } from 'lucide-react';
import { UserProfile, AIWorkoutPlan, AIDietPlan } from '../types';
import { generateAIWorkout, generateAIDiet } from '../services/geminiService';

export default function AIPlanView() {
  const [activeSubTab, setActiveSubTab] = useState<'WORKOUT' | 'DIET'>('WORKOUT');
  const [workoutPlan, setWorkoutPlan] = useState<AIWorkoutPlan | null>(null);
  const [dietPlan, setDietPlan] = useState<AIDietPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const user: UserProfile = JSON.parse(localStorage.getItem('fitrox_user_profile') || '{}');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    const savedWorkout = localStorage.getItem('fitrox_ai_workout');
    const savedDiet = localStorage.getItem('fitrox_ai_diet');

    if (savedWorkout) setWorkoutPlan(JSON.parse(savedWorkout));
    if (savedDiet) setDietPlan(JSON.parse(savedDiet));

    if (!savedWorkout || !savedDiet) {
      await refreshPlans();
    }
  };

  const refreshPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const workout = await generateAIWorkout(user);
      const diet = await generateAIDiet(user);
      
      if (workout) {
        setWorkoutPlan(workout);
        localStorage.setItem('fitrox_ai_workout', JSON.stringify(workout));
      }
      if (diet) {
        setDietPlan(diet);
        localStorage.setItem('fitrox_ai_diet', JSON.stringify(diet));
      }
      
      if (!workout || !diet) throw new Error("Connection timed out. Neural link weak.");
    } catch (err: any) {
      setError(err.message || "Protocol transmission failed.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-6">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
        <div className="text-center">
          <h3 className="text-xl font-bold uppercase tracking-widest text-brand">Synthesizing Protocol</h3>
          <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mt-2">Accessing elite sports science matrices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-plasma/5 border border-plasma/20 p-12 rounded-none text-center space-y-6">
        <AlertTriangle className="w-12 h-12 text-plasma mx-auto" />
        <div>
          <h3 className="text-xl font-bold text-plasma uppercase tracking-widest">Transmission Error</h3>
          <p className="text-white/40 text-xs mt-2">{error}</p>
        </div>
        <button 
          onClick={refreshPlans}
          className="px-8 py-3 bg-plasma text-white font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HUD Stats Bar */}
      <div className="bg-bg-header p-4 border border-white/5 flex flex-wrap gap-6 items-center justify-between">
        <div className="flex gap-6">
          <div className="space-y-1">
            <span className="text-[8px] text-white/20 uppercase font-black">Target</span>
            <div className="text-xs font-black text-brand uppercase">{user.fullName.split(' ')[0]}</div>
          </div>
          <div className="space-y-1 text-center">
            <span className="text-[8px] text-white/20 uppercase font-black">BMI</span>
            <div className="text-xs font-black text-white">{user.bmi}</div>
          </div>
          <div className="space-y-1">
            <span className="text-[8px] text-white/20 uppercase font-black">Mission</span>
            <div className="text-xs font-black text-white uppercase">{user.goals[0] || 'Unknown'}</div>
          </div>
        </div>
        <button 
          onClick={refreshPlans}
          className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/40 hover:text-brand transition-colors"
        >
          <RefreshCcw className="w-3 h-3" /> Regenerate Protocol
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-black/40 border border-white/5 w-fit">
        <button 
          onClick={() => setActiveSubTab('WORKOUT')}
          className={`flex items-center gap-2 px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab === 'WORKOUT' ? 'bg-brand text-black glow-brand' : 'text-white/40 hover:text-white'}`}
        >
          <Calendar className="w-3 h-3" /> Workout Protocol
        </button>
        <button 
          onClick={() => setActiveSubTab('DIET')}
          className={`flex items-center gap-2 px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab === 'DIET' ? 'bg-brand text-black glow-brand' : 'text-white/40 hover:text-white'}`}
        >
          <Utensils className="w-3 h-3" /> Nutrition Matrix
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'WORKOUT' && workoutPlan && (
          <motion.div 
            key="workout"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-end">
              <div>
                <h3 className="text-3xl font-black uppercase tracking-tighter text-white">{workoutPlan.planName}</h3>
                <p className="text-brand text-xs uppercase tracking-widest mt-1">Goal: {workoutPlan.weeklyGoal}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {workoutPlan.days.map((d, i) => (
                <div key={i} className="bg-bg-card border border-white/10 p-5 hud-card card-gradient">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-black text-white">{d.day.toUpperCase()}</h4>
                      <p className="text-[10px] text-brand/60 uppercase font-black">{d.type}</p>
                    </div>
                    <div className="px-2 py-1 bg-white/5 border border-white/10 text-[8px] text-white/40 font-black uppercase">{d.duration}</div>
                  </div>
                  <div className="space-y-3 mb-4">
                    {d.exercises.map((ex, j) => (
                      <div key={j} className="border-l border-brand/20 pl-3">
                         <div className="text-[10px] font-black text-white/90 uppercase">{ex.name}</div>
                         <div className="text-[9px] text-white/30 font-bold">{ex.sets} SETS × {ex.reps}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-white/5">
                    <p className="text-[9px] text-white/40 italic leading-relaxed">System Note: {d.coachNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeSubTab === 'DIET' && dietPlan && (
          <motion.div 
            key="diet"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-bg-card border border-white/10 p-5 hud-card">
                 <span className="text-[10px] text-white/20 uppercase font-black">Daily Energy</span>
                 <div className="text-3xl font-black text-brand font-mono">{dietPlan.dailyCalories}K</div>
                 <p className="text-[9px] text-white/40 mt-1 uppercase">Calories</p>
              </div>
              <div className="bg-bg-card border border-white/10 p-5 hud-card">
                 <span className="text-[10px] text-white/20 uppercase font-black">Structure</span>
                 <div className="text-3xl font-black text-white font-mono">{dietPlan.proteinTarget}G</div>
                 <p className="text-[9px] text-white/40 mt-1 uppercase">Protein</p>
              </div>
              <div className="bg-bg-card border border-white/10 p-5 hud-card">
                 <span className="text-[10px] text-white/20 uppercase font-black">Fuel</span>
                 <div className="text-3xl font-black text-white font-mono">{dietPlan.carbTarget}G</div>
                 <p className="text-[9px] text-white/40 mt-1 uppercase">Carbs</p>
              </div>
              <div className="bg-bg-card border border-white/10 p-5 hud-card">
                 <span className="text-[10px] text-white/20 uppercase font-black">Essential</span>
                 <div className="text-3xl font-black text-white font-mono">{dietPlan.fatTarget}G</div>
                 <p className="text-[9px] text-white/40 mt-1 uppercase">Fats</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <h3 className="text-[10px] text-brand/60 font-black uppercase tracking-[0.2em] px-2 flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-brand" /> Meal Sequencing
                </h3>
                {dietPlan.meals.map((meal, i) => (
                  <div key={i} className="bg-bg-card border border-white/10 p-5 hud-card group">
                    <div className="flex justify-between mb-2">
                       <span className="text-[10px] font-black text-brand uppercase">{meal.time}</span>
                       <span className="text-[10px] font-mono text-white/30">{meal.calories}K CAL</span>
                    </div>
                    <div className="text-lg font-black text-white uppercase mb-2 group-hover:text-brand transition-colors">{meal.name}</div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {meal.foods.map((food, j) => (
                        <span key={j} className="text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 text-white/60 uppercase">{food}</span>
                      ))}
                    </div>
                    <div className="flex gap-4 border-t border-white/5 pt-3">
                       <div className="text-[8px] text-white/20 uppercase"><span className="text-white/40">P:</span> {meal.protein}G</div>
                       <div className="text-[8px] text-white/20 uppercase"><span className="text-white/40">C:</span> {meal.carbs}G</div>
                       <div className="text-[8px] text-white/20 uppercase"><span className="text-white/40">F:</span> {meal.fats}G</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-6">
                <div className="bg-cyan/5 border border-cyan/20 p-6 hud-card">
                  <h4 className="text-cyan text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Droplets className="w-3 h-3" /> Hydration Protocol
                  </h4>
                  <div className="text-4xl font-black text-white font-mono">{dietPlan.hydrationGoal} <span className="text-sm font-sans text-white/40 underline decoration-cyan underline-offset-4 tracking-normal">ML / DAY</span></div>
                </div>

                <div className="bg-white/5 border border-white/10 p-6 hud-card">
                  <h4 className="text-white text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Pill className="w-3 h-3 text-brand" /> Supplement Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {dietPlan.supplements.map((s, i) => (
                      <span key={i} className="text-[10px] font-black uppercase border border-white/10 px-3 py-1 bg-black/40 text-white/60">{s}</span>
                    ))}
                  </div>
                </div>

                <div className="bg-brand/5 border border-brand/20 p-6 hud-card">
                  <h4 className="text-brand text-[10px] font-black uppercase tracking-[0.2em] mb-3 border-b border-brand/10 pb-2">Coach Directives</h4>
                  <p className="text-[10px] text-white/60 uppercase leading-relaxed font-bold italic">"{dietPlan.coachNotes}"</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
