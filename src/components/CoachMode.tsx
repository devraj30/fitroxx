import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  TrendingUp, 
  ChevronDown, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Copy,
  ChevronRight,
  Target,
  Award,
  Sparkles,
  Clock,
  ExternalLink,
  ChevronLeft,
  RefreshCcw,
} from 'lucide-react';
import { 
  CERTIFICATION_ROADMAP, 
  MOTIVATIONAL_QUOTES,
  ACADEMY_MODULES,
  Client,
  CertificationMilestone,
  UserProgress,
  CourseModule
} from '../types';
import { getSimplifiedExplanation } from '../services/geminiService';

import MentorChatView from './MentorChatView';

export default function CoachMode({ activeTabFromApp, onXpGain }: { activeTabFromApp: string, onXpGain?: (xp: number) => void }) {
  // --- STATE ---
  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem('fitrox_clients');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch { return []; }
  });
  
  const [roadmap, setRoadmap] = useState<CertificationMilestone[]>(() => {
    try {
      const saved = localStorage.getItem('fitrox_roadmap');
      const parsed = saved ? JSON.parse(saved) : CERTIFICATION_ROADMAP;
      return Array.isArray(parsed) ? parsed.filter(Boolean) : CERTIFICATION_ROADMAP;
    } catch { return CERTIFICATION_ROADMAP; }
  });

  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem('fitrox_academy_progress');
      const parsed = saved ? JSON.parse(saved) : { completedModuleIds: [], certificateEarned: false };
      return parsed || { completedModuleIds: [], certificateEarned: false };
    } catch { return { completedModuleIds: [], certificateEarned: false }; }
  });

  const [dailyQuote] = useState(() => {
    const day = new Date().getDate();
    return MOTIVATIONAL_QUOTES[day % MOTIVATIONAL_QUOTES.length];
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('fitrox_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('fitrox_roadmap', JSON.stringify(roadmap));
  }, [roadmap]);

  useEffect(() => {
    localStorage.setItem('fitrox_academy_progress', JSON.stringify(progress));
  }, [progress]);

  const completionPercent = (roadmap.filter(m => m.completed).length / roadmap.length) * 100;

  return (
    <div className="flex flex-col h-full space-y-8">
      {/* Header Info */}
      <div className="p-4 md:p-6 rounded-2xl border border-brand/20 bg-brand/5 shadow-[0_0_30px_rgba(184,255,0,0.05)]">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h4 className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-1">Coach Evolution</h4>
            <h2 className="text-xl md:text-3xl leading-none">{activeTabFromApp === 'academy' ? 'FITROX Academy' : 'Certification Roadmap'}</h2>
          </div>
          <span className="text-brand font-narrow font-black text-xl md:text-2xl">
            {activeTabFromApp === 'academy' 
              ? `${Math.round((progress.completedModuleIds.length / ACADEMY_MODULES.length) * 100)}%`
              : `${Math.round(completionPercent)}%`
            }
          </span>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }} 
            animate={{ 
              width: activeTabFromApp === 'academy' 
                ? `${(progress.completedModuleIds.length / ACADEMY_MODULES.length) * 100}%`
                : `${completionPercent}%` 
            }}
            className="h-full bg-brand glow-brand"
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 pb-20">
        <AnimatePresence mode="wait">
          {activeTabFromApp === 'ai-mentor' && <div key="ai-mentor"><MentorChatView /></div>}
          {activeTabFromApp === 'knowledge' && <KnowledgePillarsView key="knowledge" />}
          {activeTabFromApp === 'academy' && (
            <AcademyView 
              key="academy" 
              progress={progress} 
              setProgress={setProgress} 
            />
          )}
          {activeTabFromApp === 'builder' && (
            <ProgramBuilderView 
              key="builder" 
              clients={clients} 
              onSaveClient={(c: any) => setClients([c, ...clients])} 
              onDeleteClient={(id: string) => setClients(clients.filter(c => c.id !== id))}
            />
          )}
          {activeTabFromApp === 'metrics' && <ClientMetricsView key="metrics" />}
          {activeTabFromApp === 'roadmap' && (
            <RoadmapView 
              key="roadmap" 
              roadmap={roadmap} 
              setRoadmap={setRoadmap} 
              quote={dailyQuote}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- SUB-VIEWS ---

function KnowledgePillarsView() {
  const PILLARS = [
    { 
      id: 'foundation', title: 'Foundation Knowledge', 
      cards: [
        { name: 'Anatomy', summary: 'Skeleton, joints, and muscular attachment points.', study: 'Understanding where muscles originate and insert is key to correct form and biomechanics.' },
        { name: 'Physiology', summary: 'Bioenergetics and muscular contraction.', study: 'Learn how ATP-PC, Glycolytic, and Aerobic systems fuel different workout intensities.' },
        { name: 'Metabolism', summary: 'BMR, TDEE, and TEF.', study: 'Energy balance is the primary driver of body composition. No hack replaces thermodynamics.' },
        { name: 'Hormones', summary: 'Insulin, Cortisol, and GH functions.', study: 'Recovery is regulated by hormonal spikes. Stress management is just as important as the gym.' }
      ]
    },
    {
      id: 'nutrition', title: 'Nutrition Science',
      cards: [
        { name: 'Macros', summary: 'Protein, Carbs, Fats roles.', study: 'Protein for muscle, carbs for fuel, fats for hormonal health. Balance varies per client goal.' },
        { name: 'Micros', summary: 'Vitamins and key minerals.', study: 'Magnesium for sleep, Zinc for immunity, Vitamin D for virtually everything. Micronutrients catalyze health.' },
        { name: 'Timing', summary: 'Nutrient partitioning effects.', study: 'Post-workout carbs replenish glycogen; protein should be pulsed every 3-5 hours for MPS.' }
      ]
    },
    {
       id: 'exercise', title: 'Exercise Science',
       cards: [
         { name: 'Selection', summary: 'Compound vs Isolation moves.', study: 'Large muscle groups first. Complexes build coordination; isolations build detail.' },
         { name: 'Overload', summary: 'Keys to consistent growth.', study: 'Progressive overload isn’t just weight; it’s sets, reps, tempo, and rest period shortening.' },
         { name: 'Recovery', summary: 'Sleep and deload strategies.', study: 'You grow when you rest, not when you lift. Deload every 6-8 weeks to avoid CNS fatigue.' }
       ]
    }
  ];

  const [expanded, setExpanded] = useState<string | null>('foundation');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 max-w-5xl">
      {PILLARS.map(p => (
        <div key={p.id} className="bg-bg-card border border-white/10 rounded-2xl overflow-hidden card-gradient">
          <button 
            onClick={() => setExpanded(expanded === p.id ? null : p.id)}
            className="w-full p-6 flex justify-between items-center text-left hover:bg-white/5 transition-all group"
          >
            <div className="flex items-center gap-4">
               <div className={`w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center font-mono text-xs ${expanded === p.id ? 'bg-brand text-black border-brand' : 'text-white/20'}`}>
                 {p.id.charAt(0).toUpperCase()}
               </div>
               <h3 className="text-xl md:text-2xl tracking-tighter">{p.title}</h3>
            </div>
            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${expanded === p.id ? 'rotate-180 text-brand' : 'text-white/20'}`} />
          </button>
          
          <AnimatePresence>
            {expanded === p.id && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }} 
                animate={{ height: 'auto', opacity: 1 }} 
                exit={{ height: 0, opacity: 0 }}
                className="grid md:grid-cols-2 gap-4 p-6 border-t border-white/5"
              >
                {p.cards.map(card => (
                  <div key={card.name} className="bg-black/40 border border-white/5 p-5 rounded-xl group transition-all hover:border-brand/30">
                    <h4 className="text-brand text-lg mb-1 leading-none">{card.name}</h4>
                    <p className="text-xs text-white/40 mb-3 uppercase tracking-widest font-bold font-narrow">{card.summary}</p>
                    <div className="pt-4 border-t border-white/5 italic text-[11px] text-white/70 leading-relaxed">
                      <span className="text-white/20 font-black mr-1 uppercase">Pro Tip:</span> {card.study}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </motion.div>
  );
}

function ProgramBuilderView({ clients, onSaveClient, onDeleteClient }: any) {
  const [form, setForm] = useState({ name: '', goal: 'Muscle Gain', level: 'Intermediate', equipment: 'Gym', days: 4 });
  const [output, setOutput] = useState<string | null>(null);

  const generate = () => {
    if (!form.name) return;
    const program = `
SYSTEM::FITROX_OS_V1.1
CLIENT_MANIFEST: ${form.name.toUpperCase()}
OBJECTIVE: ${form.goal.toUpperCase()}
LEVEL: ${form.level.toUpperCase()}

PHASE 01: STRUCTURAL ADAPTATION (WEEK 1-4)
-------------------------------------------
[01] SESSION: LOWER_POWER
     - SQUAT_VARIANT: 3x6-8 (RPE 8)
     - POSTERIOR_CHAIN: 3x10 (RPE 9)
     - STABILITY: walking_lunges 3x20

[02] SESSION: UPPER_INTENSITY
     - VERTICAL_DRIVE: 3x8
     - HORIZONTAL_PULL: 3x10
     - ISOLATION: lateral_raises 4x15

[03] SESSION: METABOLIC_CONDITIONING
     - HYROX_SIM: 500m Row + 20 Wall Balls
     - INTERVALS: 4 Rounds @ 95% Intensity
-------------------------------------------
END_OF_MANIFEST
    `;
    setOutput(program);
    onSaveClient({ ...form, id: Math.random().toString(36).substr(2, 9), dateCreated: new Date().toLocaleDateString() });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid lg:grid-cols-2 gap-8 max-w-6xl">
      {/* Form */}
      <div className="space-y-6">
        <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-2xl card-gradient">
          <h3 className="text-2xl md:text-3xl mb-8 flex items-center gap-3"><Target className="w-6 h-6 text-brand" /> manifest Generator</h3>
          <div className="space-y-6">
            <div className="bg-black/40 p-4 rounded-xl border border-white/5">
              <label className="block text-[10px] text-white/30 uppercase tracking-[0.2em] mb-2 font-black">Subject Identity</label>
              <input 
                type="text" value={form.name} 
                placeholder="Enter identifier..."
                onChange={(e) => setForm({...form, name: e.target.value})}
                className="bg-transparent w-full font-black text-xl md:text-2xl text-white outline-none placeholder:text-white/10 uppercase tracking-tighter"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-left">
                <label className="block text-[10px] text-white/30 uppercase tracking-[0.2em] mb-2 font-black">Objective</label>
                <select 
                   value={form.goal} onChange={(e) => setForm({...form, goal: e.target.value as any})}
                   className="bg-transparent w-full text-sm font-bold text-white/80 outline-none appearance-none cursor-pointer"
                >
                  <option>Muscle Gain</option>
                  <option>Fat Loss</option>
                  <option>Hyrox Prep</option>
                </select>
              </div>
              <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-left">
                <label className="block text-[10px] text-white/30 uppercase tracking-[0.2em] mb-2 font-black">Experience</label>
                <select 
                   value={form.level} onChange={(e) => setForm({...form, level: e.target.value})}
                   className="bg-transparent w-full text-sm font-bold text-white/80 outline-none appearance-none cursor-pointer"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>
          </div>
          <button onClick={generate} className="w-full bg-brand text-black p-5 mt-10 rounded-xl font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] glow-brand">
            Compile manifest <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-bg-card border border-white/10 p-8 rounded-2xl card-gradient">
           <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/30 mb-6">Subject Database</h3>
           <div className="space-y-2 max-h-[350px] overflow-y-auto scrollbar-hide">
              {clients.map((c: any) => (
                <div key={c.id} className="flex justify-between items-center p-4 bg-black/40 border border-white/5 rounded-xl hover:border-brand/40 transition-all group">
                  <div>
                    <div className="text-lg font-black uppercase tracking-tighter text-white/90">{c.name}</div>
                    <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{c.goal} • DEPLOYED {c.dateCreated}</div>
                  </div>
                  <button onClick={() => onDeleteClient(c.id)} className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center text-white/20 hover:text-red-500 hover:border-red-500/30 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {clients.length === 0 && (
                <div className="p-8 border border-dashed border-white/5 rounded-xl text-center">
                   <p className="text-xs text-white/20 uppercase tracking-widest font-bold">Awaiting client registration...</p>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Output Screen */}
      <div className="bg-[#0D0D0D] rounded-2xl border border-white/10 p-8 flex flex-col shadow-2xl relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <Target className="w-48 h-48" />
        </div>
        <div className="flex justify-between items-center mb-8 relative z-10">
          <h3 className="text-2xl font-black tracking-tight uppercase">MANIFEST_ENGINE</h3>
          {output && (
             <button 
               onClick={() => navigator.clipboard.writeText(output)} 
               className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg text-[10px] font-black uppercase text-brand hover:bg-brand/10 transition-all"
             >
               <Copy className="w-3 h-3" /> Copy Manifest
             </button>
          )}
        </div>
        <div className="flex-1 bg-black/90 p-8 font-mono text-[11px] text-brand/80 rounded-xl border border-brand/10 overflow-y-auto max-h-[650px] scrollbar-hide relative z-10 leading-relaxed">
          {output ? (
             <pre className="whitespace-pre-wrap">{output}</pre>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-white/10 uppercase font-black text-center gap-4">
               <div className="w-16 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div animate={{ x: [-100, 300] }} transition={{ repeat: Infinity, duration: 2 }} className="w-24 h-full bg-brand/40" />
               </div>
               Awaiting encryption parameters...
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ClientMetricsView() {
  const data = [
    { name: 'Varun Singh', start: 85.5, current: 82.1, status: 'On Track' },
    { name: 'Aditi Rao', start: 68.2, current: 67.5, status: 'Plateaued' },
    { name: 'Rohan Mehta', start: 92.0, current: 88.4, status: 'On Track' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-6xl">
      <div className="bg-bg-card border border-white/10 rounded-2xl overflow-hidden card-gradient shadow-xl">
        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/40 border-b border-white/10">
                <th className="p-6 font-black uppercase tracking-[0.2em] text-[10px] text-white/30">Client Spec</th>
                <th className="p-6 font-black uppercase tracking-[0.2em] text-[10px] text-white/30">Baseline</th>
                <th className="p-6 font-black uppercase tracking-[0.2em] text-[10px] text-white/30">Current</th>
                <th className="p-6 font-black uppercase tracking-[0.2em] text-[10px] text-white/30">Variance</th>
                <th className="p-6 font-black uppercase tracking-[0.2em] text-[10px] text-white/30">Optimization</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="p-6 text-lg font-black uppercase tracking-tighter text-white/80">{row.name}</td>
                  <td className="p-6 text-xl font-mono text-white/40">{row.start}KG</td>
                  <td className="p-6 text-xl font-mono text-white/90">{row.current}KG</td>
                  <td className="p-6 text-xl font-mono text-red-500/80">{(row.current - row.start).toFixed(1)}KG</td>
                  <td className="p-6">
                    <span className={`text-[10px] font-black px-3 py-1 border rounded uppercase tracking-widest ${row.status === 'On Track' ? 'border-brand/40 text-brand bg-brand/5' : 'border-yellow-500/40 text-yellow-500 bg-yellow-500/5'}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-white/5">
          {data.map((row, i) => (
            <div key={i} className="p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div className="text-xl font-black uppercase tracking-tighter text-white">{row.name}</div>
                <span className={`text-[8px] font-black px-2 py-0.5 border rounded uppercase tracking-widest ${row.status === 'On Track' ? 'border-brand/40 text-brand bg-brand/5' : 'border-yellow-500/40 text-yellow-500 bg-yellow-500/5'}`}>
                  {row.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="text-[8px] text-white/30 uppercase font-bold mb-1">Baseline</div>
                  <div className="text-sm font-mono text-white/40">{row.start}KG</div>
                </div>
                <div>
                  <div className="text-[8px] text-white/30 uppercase font-bold mb-1">Current</div>
                  <div className="text-sm font-mono text-white/90">{row.current}KG</div>
                </div>
                <div>
                  <div className="text-[8px] text-white/30 uppercase font-bold mb-1">Var</div>
                  <div className="text-sm font-mono text-red-500/80">{(row.current - row.start).toFixed(1)}KG</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-2xl card-gradient shadow-lg">
          <div className="text-[10px] text-white/30 mb-2 uppercase tracking-[0.2em] font-black">Aggregate Loss</div>
          <div className="text-4xl md:text-5xl font-narrow font-black text-brand leading-none">7.7<span className="text-xl text-white/20 ml-2">KG</span></div>
        </div>
        <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-2xl card-gradient shadow-lg">
          <div className="text-[10px] text-white/30 mb-2 uppercase tracking-[0.2em] font-black">Efficiency / Week</div>
          <div className="text-4xl md:text-5xl font-narrow font-black text-brand leading-none">-0.6<span className="text-xl text-white/20 ml-2">KG</span></div>
        </div>
        <div className="bg-bg-card border border-white/10 p-6 md:p-8 rounded-2xl card-gradient shadow-lg">
          <div className="text-[10px] text-white/30 mb-2 uppercase tracking-[0.2em] font-black">Retention Delta</div>
          <div className="text-4xl md:text-5xl font-narrow font-black text-brand leading-none">100<span className="text-xl text-white/20 ml-2">%</span></div>
        </div>
      </div>
    </motion.div>
  );
}

function RoadmapView({ roadmap, setRoadmap, quote }: any) {
  const toggle = (id: string) => {
    setRoadmap(roadmap.map((m: any) => m.id === id ? { ...m, completed: !m.completed } : m));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl py-6 px-1">
      <div className="relative border-l-2 border-white/5 ml-4 md:ml-12 space-y-8 md:space-y-12 pb-12">
        {roadmap.map((m: any) => (
          <div key={m.id} className="relative pl-8 md:pl-16">
            {/* Connector Dot */}
            <div className={`absolute top-0 -left-[11px] w-5 h-5 rounded-full border-2 transition-all duration-500 z-10 ${m.completed ? 'bg-brand border-brand shadow-[0_0_15px_#B8FF00]' : 'bg-bg-dark border-white/20'}`} />
            
            <div className="absolute right-full mr-12 top-0 text-right w-32 hidden md:block">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">{m.period}</span>
            </div>

            <div className={`p-6 md:p-8 rounded-2xl border transition-all duration-500 overflow-hidden relative shadow-2xl ${m.completed ? 'bg-brand/5 border-brand ring-1 ring-brand/10' : 'bg-bg-card border-white/10 card-gradient grayscale opacity-70'}`}>
               {m.completed && (
                  <div className="absolute top-0 right-0 p-4">
                     <CheckCircle2 className="w-8 md:w-12 h-8 md:h-12 text-brand/10" />
                  </div>
               )}
              <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                <div className="w-full md:w-auto">
                  <h3 className="text-xl md:text-3xl tracking-tighter leading-none mb-2">{m.title}</h3>
                  <div className="md:hidden text-[10px] font-black text-brand uppercase tracking-widest mb-1">{m.period}</div>
                </div>
                <button 
                  onClick={() => toggle(m.id)} 
                  className={`w-full md:w-auto text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-lg transition-all ${m.completed ? 'bg-brand text-black glow-brand' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
                >
                  {m.completed ? 'VERIFIED' : 'MARK COMPLETE'}
                </button>
              </div>
              <p className="text-xs md:text-sm text-white/50 leading-relaxed md:pr-12">{m.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 p-8 md:p-12 rounded-3xl border border-dashed border-brand/20 text-center relative overflow-hidden bg-brand/5">
        <div className="absolute top-0 left-0 p-4 opacity-5">
           <GraduationCap className="w-16 h-16" />
        </div>
        <p className="text-xl md:text-3xl italic font-narrow font-black text-white/90 leading-tight max-w-2xl mx-auto">
          "{quote.toUpperCase()}"
        </p>
      </div>
    </motion.div>
  );
}

function AcademyView({ progress, setProgress }: { progress: UserProgress, setProgress: any, key?: string }) {
  const [selectedModule, setSelectedModule] = useState<CourseModule | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleStudy = async (module: CourseModule) => {
    setSelectedModule(module);
    setLoading(true);
    setExplanation(null);
    const text = await getSimplifiedExplanation(module.prompt);
    setExplanation(text);
    setLoading(false);
  };

  const completeModule = (id: string) => {
    if (progress.completedModuleIds.includes(id)) return;
    const newCompleted = [...progress.completedModuleIds, id];
    const earned = newCompleted.length === ACADEMY_MODULES.length;
    setProgress({
      ...progress,
      completedModuleIds: newCompleted,
      certificateEarned: earned,
      completionDate: earned ? new Date().toLocaleDateString() : progress.completionDate
    });
  };

  if (progress.certificateEarned && !selectedModule) {
    return <AcademyCertificate progress={progress} onBack={() => setProgress({ ...progress, certificateEarned: false })} />;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-5xl">
      {!selectedModule ? (
        <div className="grid md:grid-cols-3 gap-6">
          {ACADEMY_MODULES.map((m) => {
            const isCompleted = progress.completedModuleIds.includes(m.id);
            return (
              <div 
                key={m.id} 
                className={`bg-bg-card border p-6 rounded-2xl card-gradient relative overflow-hidden flex flex-col justify-between transition-all group ${isCompleted ? 'border-brand/40' : 'border-white/10 hover:border-white/20'}`}
              >
                {isCompleted && <div className="absolute top-2 right-2 text-brand"><CheckCircle2 className="w-4 h-4" /></div>}
                <div>
                  <h3 className="text-xl font-bold mb-2 leading-tight">{m.title}</h3>
                  <p className="text-xs text-white/40 mb-6 uppercase tracking-wider">{m.shortDesc}</p>
                </div>
                <button 
                  onClick={() => handleStudy(m)}
                  className={`w-full py-3 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all ${isCompleted ? 'bg-white/5 text-white/40' : 'bg-brand text-black glow-brand'}`}
                >
                  {isCompleted ? 'Restudy Module' : 'Begin Module'} <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
          
          {progress.completedModuleIds.length === ACADEMY_MODULES.length && (
            <div className="md:col-span-3 p-8 border-2 border-dashed border-brand/20 rounded-2xl bg-brand/5 flex flex-col items-center text-center">
              <Award className="w-12 h-12 text-brand mb-4" />
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">Certification unlocked</h3>
              <p className="text-sm text-white/50 mb-6">You have completed all system modules. Your FITROX PRO Certificate is ready.</p>
              <button 
                onClick={() => setProgress({ ...progress, certificateEarned: true })}
                className="px-8 py-3 bg-brand text-black rounded-full font-black uppercase tracking-widest text-xs glow-brand"
              >
                View Certificate
              </button>
            </div>
          )}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#0A0A0A] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-bg-header">
            <button onClick={() => setSelectedModule(null)} className="flex items-center gap-2 text-white/40 hover:text-white transition-all">
              <ChevronLeft className="w-4 h-4" /> Back to Academy
            </button>
            <div className="text-[10px] text-white/20 uppercase tracking-[0.2em] font-black">AI Tutor active</div>
          </div>
          
          <div className="p-6 md:p-10 space-y-6 md:space-y-8">
            <div>
               <h4 className="text-brand text-xs uppercase tracking-[0.2em] font-black mb-2">Module Protocol</h4>
               <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase">{selectedModule.title}</h2>
            </div>

            <div className="min-h-[200px] p-6 md:p-8 rounded-2xl bg-black/40 border border-white/5 relative">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/20 uppercase font-black text-[10px]">
                  <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div animate={{ x: [-100, 200] }} transition={{ repeat: Infinity, duration: 1.5 }} className="w-12 h-full bg-brand" />
                  </div>
                  Synthesizing protocol...
                </div>
              ) : (
                <div className="text-base md:text-lg text-white/80 leading-relaxed font-sans prose prose-invert max-w-none">
                  {explanation}
                </div>
              )}
            </div>

            {!loading && explanation && (
              <div className="flex flex-col md:flex-row gap-4">
                <button 
                  onClick={() => { completeModule(selectedModule.id); setSelectedModule(null); }}
                  className="w-full md:w-auto px-10 py-4 bg-brand text-black rounded-xl font-black uppercase tracking-widest text-xs md:text-sm glow-brand flex items-center justify-center gap-3"
                >
                  <CheckCircle2 className="w-5 h-5" /> Module Mastered
                </button>
                <button 
                  onClick={() => handleStudy(selectedModule)}
                  className="w-full md:w-auto px-6 py-4 bg-white/5 text-white/60 hover:text-white rounded-xl font-black uppercase tracking-widest text-xs md:text-sm flex items-center justify-center gap-3"
                >
                  <RefreshCcw className="w-4 h-4" /> Regenerate
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function AcademyCertificate({ progress, onBack }: { progress: UserProgress, onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-8 md:gap-12 py-4 md:py-10">
      <div className="w-full overflow-x-auto scrollbar-hide md:overflow-visible flex justify-center">
        <div className="w-[800px] md:w-full max-w-4xl min-w-[600px] aspect-[1.414/1] bg-white text-black p-10 md:p-16 relative overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] flex flex-col items-center justify-between text-center select-none scale-[0.5] md:scale-100 origin-top -mb-[300px] md:mb-0">
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-8 bg-black"></div>
          <div className="absolute bottom-0 left-0 w-full h-8 bg-brand"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rotate-45 -mr-32 -mt-32"></div>
          
          <div className="space-y-4">
            <div className="text-5xl font-black tracking-tighter uppercase mb-2" style={{ fontFamily: 'Arial Narrow, sans-serif' }}>FITROX <span className="text-brand">PRO</span></div>
            <div className="text-[10px] font-black uppercase tracking-[0.5em] text-black/40">Performance Coaching Certification</div>
          </div>

          <div className="space-y-6">
             <div className="text-xl font-serif italic text-black/40">This is to officially certify that</div>
             <div className="text-6xl font-black tracking-tight uppercase border-b-4 border-black pb-4 px-12 inline-block">SYSTEM USER</div>
             <div className="text-lg font-medium max-w-xl mx-auto leading-relaxed text-black/60 pt-4">
               has successfully completed the comprehensive FITROX AI-Enhanced Coaching curriculum, mastering advanced protocols in Bioenergetics, Hypertrophy, and Precision Nutrition.
             </div>
          </div>

          <div className="w-full flex justify-between items-end border-t border-black/10 pt-12">
            <div className="text-left">
              <div className="text-[10px] font-black uppercase text-black/40 mb-1">Issue Date</div>
              <div className="text-xl font-mono font-bold tracking-tighter uppercase">{progress.completionDate || '28/04/2026'}</div>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mb-2">
                 <Target className="w-10 h-10 text-brand" />
              </div>
              <div className="text-[8px] font-black uppercase tracking-widest text-black/30 text-center uppercase">Verified by<br/>FITROX_OS_V1.1</div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-black uppercase text-black/40 mb-1">Certificate ID</div>
              <div className="text-xl font-mono font-bold tracking-tighter uppercase">FX-{Math.random().toString(36).substr(2, 8).toUpperCase()}</div>
            </div>
          </div>

          {/* Auth Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
             <Target className="w-96 h-96" />
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto px-6">
        <button 
           onClick={() => window.print()}
           className="w-full md:w-auto px-8 py-3 bg-brand text-black rounded-full font-black uppercase tracking-widest text-xs glow-brand flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" /> Export as PDF
        </button>
        <button 
           onClick={onBack}
           className="w-full md:w-auto px-8 py-3 bg-white/5 text-white/60 hover:text-white rounded-full font-black uppercase tracking-widest text-xs transition-all border border-white/10"
        >
          Return to Dashboard
        </button>
      </div>
    </motion.div>
  );
}
