import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { CheckCircle2, ChevronRight, ChevronLeft, Target } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: (mode: 'ATHLETE' | 'COACH') => void;
}

const STEP_TITLES = [
  "OPERATOR IDENTIFICATION",
  "BIOMETRIC CALIBRATION",
  "MISSION PARAMETERS",
  "HEALTH PARAMETERS"
];

const GOAL_OPTIONS = ["🔥 Fat Loss", "💪 Muscle Gain", "🏃 Endurance", "🏆 Hyrox Competition", "🧠 Learn Coaching", "💼 Become a Coach"];
const LEVEL_OPTIONS = ["Absolute Beginner", "Gym Regular", "Athletic", "Advanced Athlete"];
const DAYS_OPTIONS = ["3 days/week", "4 days/week", "5 days/week", "6 days/week"];
const DIET_OPTIONS = ["🥚 Vegetarian + Eggs", "🍗 Non-Vegetarian", "🌱 Vegan", "🔄 Flexible"];
const INJURY_OPTIONS = ["Knee", "Lower Back", "Shoulder", "Hip", "Wrist", "None"];
const MOTIVATION_OPTIONS = ["Look better", "Perform better", "Health & longevity", "Compete in Hyrox", "Build coaching career"];

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processMessageIdx, setProcessMessageIdx] = useState(0);
  const [isFinalProfile, setIsFinalProfile] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'ATHLETE' | 'COACH' | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    age: 25,
    sex: 'Male' as 'Male' | 'Female',
    weightKg: 75,
    heightCm: 175,
    goals: [] as string[],
    fitnessLevel: 'Gym Regular',
    trainingDays: '4 days/week',
    dietType: 'Non-Vegetarian',
    injuries: [] as string[],
    medicalNotes: '',
    motivation: 'Look better'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const bmi = (form.weightKg / ((form.heightCm / 100) ** 2)).toFixed(1);
  const bmiValue = parseFloat(bmi);
  
  const getBmiStatus = () => {
    if (bmiValue < 18.5) return { label: 'UNDERWEIGHT', color: 'text-blue-400' };
    if (bmiValue <= 24.9) return { label: 'HEALTHY RANGE', color: 'text-brand' };
    if (bmiValue <= 29.9) return { label: 'OVERWEIGHT', color: 'text-yellow-400' };
    return { label: 'OBESE', color: 'text-plasma' };
  };

  const validateStep = () => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!form.fullName || form.fullName.length < 2) newErrors.fullName = 'Invalid name';
      if (!/^[6-9]\d{9}$/.test(form.phone)) newErrors.phone = 'Invalid Indian mobile number';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step < 4) setStep(step + 1);
      else startProcessing();
    }
  };

  const startProcessing = () => {
    setIsProcessing(true);
    const messages = [
      "Analyzing biometric data...",
      "Calibrating neural fitness protocol...",
      "Generating personalized mission plan..."
    ];
    
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx < messages.length) {
        setProcessMessageIdx(idx);
      } else {
        clearInterval(interval);
        finalizeProfile();
      }
    }, 1000);
  };

  const finalizeProfile = () => {
    const profile: UserProfile = {
      ...form,
      bmi: bmiValue,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('fitrox_user_profile', JSON.stringify(profile));
    setIsProcessing(false);
    setIsFinalProfile(true);
  };

  const handleComplete = (mode: 'ATHLETE' | 'COACH') => {
    onComplete(mode);
  };

  const toggleFilter = (field: 'goals' | 'injuries', value: string) => {
    setForm(prev => {
      const current = prev[field] as string[];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(i => i !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  if (isProcessing) {
    const messages = [
      "Analyzing biometric data...",
      "Calibrating neural fitness protocol...",
      "Generating personalized mission plan..."
    ];
    return (
      <div className="fixed inset-0 bg-bg-dark z-[100] flex flex-col items-center justify-center p-6 industrial-grid">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <motion.div 
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-4 border-brand/20"
          />
          <motion.div 
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
            className="absolute inset-4 rounded-full border-2 border-brand/30"
          />
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute inset-8 rounded-full border border-brand glow-brand"
          />
          <Target className="w-12 h-12 text-brand" />
        </div>
        <motion.div 
          key={processMessageIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 text-brand font-mono text-[10px] uppercase tracking-[0.3em]"
        >
          {messages[processMessageIdx]}
        </motion.div>
      </div>
    );
  }

  if (isFinalProfile) {
    return (
      <div className="fixed inset-0 bg-bg-dark z-[100] flex flex-col items-center justify-center p-6 industrial-grid">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass-panel p-10 border border-brand/20 text-center space-y-8"
        >
          <div className="space-y-2">
            <div className="text-[10px] text-brand/60 uppercase tracking-[0.2em] font-black">Profile Synthesized</div>
            <h2 className="text-4xl font-black uppercase tracking-tighter">WELCOME, {form.fullName.split(' ')[0]}</h2>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2">
            <span className={`px-3 py-1 rounded-full border border-current text-[10px] font-black ${getBmiStatus().color}`}>
              BMI: {bmiValue} — {getBmiStatus().label}
            </span>
            {form.goals.map(g => (
              <span key={g} className="px-3 py-1 rounded-full border border-brand/20 text-brand text-[10px] font-black uppercase tracking-widest bg-brand/5">
                {g.toUpperCase()}
              </span>
            ))}
          </div>

          <div className="grid gap-3 pt-4">
            <button 
              onClick={() => handleComplete('ATHLETE')}
              className="w-full py-4 bg-brand text-black font-black uppercase tracking-widest text-xs glow-brand hover:brightness-110 active:scale-95 transition-all"
            >
              Enter Athlete Mode
            </button>
            <button 
              onClick={() => handleComplete('COACH')}
              className="w-full py-4 bg-white/5 text-brand border border-brand/20 font-black uppercase tracking-widest text-xs hover:bg-brand/10 transition-all"
            >
              Enter Coach Mode
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-bg-dark z-[100] flex items-center justify-center p-4 md:p-6 industrial-grid overflow-y-auto scanlines">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(step / 4) * 100}%` }}
          className="h-full bg-brand glow-brand"
        />
      </div>

      {/* Step Counter */}
      <div className="absolute top-6 right-6 font-mono text-[10px] text-brand/60 uppercase">
        STEP 0{step} / 04
      </div>

      <div className="max-w-xl w-full">
        <AnPresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            <header>
              <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase mb-2">
                {STEP_TITLES[step-1]}
              </h1>
              <p className="text-white/40 text-xs md:text-sm uppercase tracking-widest">
                {step === 1 && "Initiating biometric registration protocol..."}
                {step === 2 && "Calibrating subject physical performance baseline..."}
                {step === 3 && "Defining operational mission objectives..."}
                {step === 4 && "Scanning health parameters and restrictions..."}
              </p>
            </header>

            <div className="space-y-6">
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black mb-2">Full Name</label>
                    <input 
                      type="text" 
                      value={form.fullName}
                      onChange={(e) => setForm({...form, fullName: e.target.value})}
                      placeholder="IDENTIFIER..."
                      className={`w-full bg-transparent border-0 border-b-2 ${errors.fullName ? 'border-plasma' : 'border-white/10'} focus:border-brand outline-none py-3 font-mono text-xl text-white transition-colors placeholder:text-white/15`}
                    />
                    {errors.fullName && <div className="text-plasma text-[10px] mt-2 font-bold uppercase">{errors.fullName}</div>}
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black mb-2">Mobile Interface</label>
                    <input 
                      type="tel" 
                      value={form.phone}
                      onChange={(e) => setForm({...form, phone: e.target.value})}
                      placeholder="9998887776..."
                      className={`w-full bg-transparent border-0 border-b-2 ${errors.phone ? 'border-plasma' : 'border-white/10'} focus:border-brand outline-none py-3 font-mono text-xl text-white transition-colors placeholder:text-white/15`}
                    />
                    {errors.phone && <div className="text-plasma text-[10px] mt-2 font-bold uppercase">{errors.phone}</div>}
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black mb-2">Neural Link (Email)</label>
                    <input 
                      type="email" 
                      value={form.email}
                      onChange={(e) => setForm({...form, email: e.target.value})}
                      placeholder="USER@LINK.NET..."
                      className={`w-full bg-transparent border-0 border-b-2 ${errors.email ? 'border-plasma' : 'border-white/10'} focus:border-brand outline-none py-3 font-mono text-xl text-white transition-colors placeholder:text-white/15`}
                    />
                    {errors.email && <div className="text-plasma text-[10px] mt-2 font-bold uppercase">{errors.email}</div>}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                     <button 
                        onClick={() => setForm({...form, sex: 'Male'})}
                        className={`py-4 rounded-none border font-black uppercase tracking-widest text-xs transition-all ${form.sex === 'Male' ? 'bg-brand text-black border-brand glow-brand' : 'bg-white/5 border-white/10 text-white/40'}`}
                     >
                       Male
                     </button>
                     <button 
                        onClick={() => setForm({...form, sex: 'Female'})}
                        className={`py-4 rounded-none border font-black uppercase tracking-widest text-xs transition-all ${form.sex === 'Female' ? 'bg-brand text-black border-brand glow-brand' : 'bg-white/5 border-white/10 text-white/40'}`}
                     >
                       Female
                     </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Age</label>
                      <span className="text-xl font-mono text-white">{form.age}</span>
                    </div>
                    <input 
                      type="range" min="14" max="70" value={form.age}
                      onChange={(e) => setForm({...form, age: parseInt(e.target.value)})}
                      className="w-full accent-brand"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Weight (KG)</label>
                      <span className="text-xl font-mono text-white">{form.weightKg}</span>
                    </div>
                    <input 
                      type="range" min="30" max="200" value={form.weightKg}
                      onChange={(e) => setForm({...form, weightKg: parseInt(e.target.value)})}
                      className="w-full accent-brand"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Height (CM)</label>
                      <span className="text-xl font-mono text-white">{form.heightCm}</span>
                    </div>
                    <input 
                      type="range" min="130" max="220" value={form.heightCm}
                      onChange={(e) => setForm({...form, heightCm: parseInt(e.target.value)})}
                      className="w-full accent-brand"
                    />
                  </div>

                  <div className="p-6 bg-black/40 border border-white/5 rounded-none space-y-2">
                    <div className="flex justify-between items-center">
                       <span className="text-[10px] text-white/40 font-mono">BMI CALCULATION</span>
                       <span className={`text-sm font-mono font-bold ${getBmiStatus().color}`}>{bmi} — {getBmiStatus().label}</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                       <motion.div 
                          animate={{ width: `${Math.min(100, (bmiValue / 40) * 100)}%` }}
                          className={`h-full ${getBmiStatus().color.replace('text-', 'bg-')}`} 
                       />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Primary Mission (Select Multiple)</label>
                    <div className="flex flex-wrap gap-2">
                      {GOAL_OPTIONS.map(g => (
                        <button 
                          key={g} 
                          onClick={() => toggleFilter('goals', g)}
                          className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all ${form.goals.includes(g) ? 'bg-brand text-black border-brand' : 'bg-white/5 border-white/10 text-white/40 hover:border-white/30'}`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Training Experience</label>
                    <div className="flex flex-wrap gap-2">
                      {LEVEL_OPTIONS.map(opt => (
                        <button 
                          key={opt} 
                          onClick={() => setForm({...form, fitnessLevel: opt})}
                          className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all ${form.fitnessLevel === opt ? 'bg-brand text-black border-brand' : 'bg-white/5 border-white/10 text-white/40'}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Weekly Volume</label>
                      <select 
                        value={form.trainingDays}
                        onChange={(e) => setForm({...form, trainingDays: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 text-white/80 p-2 font-mono text-[10px] uppercase outline-none focus:border-brand"
                      >
                        {DAYS_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Bio-Fuel Preference</label>
                      <select 
                        value={form.dietType}
                        onChange={(e) => setForm({...form, dietType: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 text-white/80 p-2 font-mono text-[10px] uppercase outline-none focus:border-brand"
                      >
                        {DIET_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                   <div className="space-y-3">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Structural Weaknesses (Injuries)</label>
                    <div className="flex flex-wrap gap-2">
                      {INJURY_OPTIONS.map(i => (
                        <button 
                          key={i} 
                          onClick={() => toggleFilter('injuries', i)}
                          className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all ${form.injuries.includes(i) ? 'bg-plasma text-white border-plasma' : 'bg-white/5 border-white/10 text-white/40'}`}
                        >
                          {i}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Clinical/Medical Data</label>
                    <textarea 
                       value={form.medicalNotes}
                       onChange={(e) => setForm({...form, medicalNotes: e.target.value})}
                       placeholder="ANY RESTRICTIONS OR NOTES..."
                       className="w-full bg-white/5 border border-white/10 text-white p-3 font-mono text-sm uppercase outline-none focus:border-brand"
                       rows={2}
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-[9px] uppercase tracking-[0.2em] text-brand/60 font-black">Primary Motivator</label>
                    <div className="flex flex-wrap gap-2">
                      {MOTIVATION_OPTIONS.map(m => (
                        <button 
                          key={m} 
                          onClick={() => setForm({...form, motivation: m})}
                          className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest border transition-all ${form.motivation === m ? 'bg-brand text-black border-brand' : 'bg-white/5 border-white/10 text-white/40'}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <footer className="flex items-center gap-4 pt-12">
              {step > 1 && (
                <button 
                  onClick={() => setStep(step - 1)}
                  className="px-6 py-4 bg-white/5 text-white/40 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:text-white transition-all"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              <button 
                onClick={handleNext}
                className="flex-1 py-4 bg-brand text-black font-black uppercase tracking-widest text-[10px] glow-brand flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                {step === 4 ? "COMPLETE ENROLLMENT" : "NEXT PROTOCOL"} <ChevronRight className="w-4 h-4" />
              </button>
            </footer>
          </motion.div>
        </AnPresence>
      </div>
    </div>
  );
}

// Helper components to avoid duplicate AnimatePresence/motion imports if needed
function AnPresence({ children, mode }: { children: React.ReactNode, mode?: "wait" | "popLayout" | "sync" }) {
  return <AnimatePresence mode={mode}>{children}</AnimatePresence>;
}
