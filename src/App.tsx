import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  GraduationCap, 
  Settings, 
  AlertTriangle, 
  X, 
  RefreshCcw,
  Calendar,
  ClipboardList,
  LineChart,
  Utensils,
  BookOpen,
  Users,
  TrendingUp,
  LayoutDashboard,
  Target,
  Menu,
  Sparkles,
  Trophy,
  MessageSquare
} from 'lucide-react';
import { Mode, UserProfile } from './types.ts';
import OpeningScreen from './components/OpeningScreen.tsx';
import AthleteMode from './components/AthleteMode.tsx';
import CoachMode from './components/CoachMode.tsx';
import OnboardingFlow from './components/OnboardingFlow.tsx';

export default function App() {
  const [mode, setMode] = useState<Mode>(() => {
    const saved = localStorage.getItem('fitrox_mode');
    const profile = localStorage.getItem('fitrox_user_profile');
    if (!profile) return 'ONBOARDING';
    return (saved as Mode) || 'WELCOME';
  });

  const [activeTab, setActiveTab] = useState('plan');
  const [showSettings, setShowSettings] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    const profile = localStorage.getItem('fitrox_user_profile');
    if (profile) {
      setUserProfile(JSON.parse(profile));
    } else if (mode !== 'ONBOARDING') {
      setMode('ONBOARDING');
    }
  }, [mode]);

  useEffect(() => {
    if (mode === 'ONBOARDING') return;
    localStorage.setItem('fitrox_mode', mode);
    // Adjust active tab if it's not valid for the current mode
    const items = getNavItems();
    if (items.length > 0) {
      const isValidTab = items.some(i => i && i.id === activeTab);
      if (!isValidTab) {
        setActiveTab(items[0].id);
      }
    }
    setShowMobileMenu(false);
  }, [mode]);

  // Streak & XP Logic
  useEffect(() => {
    if (mode === 'ONBOARDING' || mode === 'WELCOME') return;
    
    const today = new Date().toDateString();
    const lastVisit = localStorage.getItem('fitrox_last_visit');
    let currentStreak = parseInt(localStorage.getItem('fitrox_streak') || '0');
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (lastVisit === yesterday) {
      currentStreak += 1;
    } else if (lastVisit !== today) {
      currentStreak = 1;
    }
    
    localStorage.setItem('fitrox_streak', currentStreak.toString());
    localStorage.setItem('fitrox_last_visit', today);
    setStreak(currentStreak);

    const savedXp = parseInt(localStorage.getItem('fitrox_xp') || '0');
    setXp(savedXp);
  }, [mode]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const resetData = () => {
    if (confirm("THIS WILL ERASE ALL TRAINING DATA, CLIENTS, AND PROGRESS. ARE YOU SURE?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const getNavItems = () => {
    if (mode === 'ATHLETE') {
      return [
        { id: 'ai-plan', label: 'AI Plan', icon: Sparkles },
        { id: 'plan', label: 'Weekly Plan', icon: Calendar },
        { id: 'logger', label: 'Workout Logger', icon: ClipboardList },
        { id: 'progress', label: 'Progress Tracker', icon: LineChart },
        { id: 'nutrition', label: 'Nutrition Log', icon: Utensils },
        { id: 'race-sim', label: 'Race Sim', icon: Trophy },
      ];
    } else if (mode === 'COACH') {
      return [
        { id: 'ai-mentor', label: 'AI Mentor', icon: MessageSquare },
        { id: 'knowledge', label: 'Knowledge Pillars', icon: BookOpen },
        { id: 'academy', label: 'FITROX Academy', icon: Target },
        { id: 'builder', label: 'Program Builder', icon: GraduationCap },
        { id: 'metrics', label: 'Client Metrics', icon: Users },
        { id: 'roadmap', label: 'Career Path', icon: TrendingUp },
      ];
    }
    return [];
  };

  const navItems = getNavItems();

  if (mode === 'WELCOME') {
    return <OpeningScreen onSelectMode={setMode} />;
  }

  if (mode === 'ONBOARDING') {
    return <OnboardingFlow onComplete={(m) => setMode(m)} />;
  }

  const LEVELS = [
    { level: 1, title: 'RECRUIT', xp: 0 },
    { level: 2, title: 'TRAINEE', xp: 200 },
    { level: 3, title: 'ATHLETE', xp: 600 },
    { level: 4, title: 'OPERATOR', xp: 1200 },
    { level: 5, title: 'ELITE', xp: 2500 },
    { level: 6, title: 'LEGEND', xp: 5000 },
  ];

  const currentLevelObj = [...LEVELS].reverse().find(l => xp >= l.xp) || LEVELS[0];
  const nextLevelObj = LEVELS[LEVELS.indexOf(currentLevelObj) + 1] || currentLevelObj;
  const xpInLevel = xp - currentLevelObj.xp;
  const xpNeededForNext = nextLevelObj.xp - currentLevelObj.xp;
  const xpProgress = xpNeededForNext > 0 ? (xpInLevel / xpNeededForNext) * 100 : 100;

  const initials = userProfile?.fullName ? userProfile.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : 'FX';

  return (
    <div className="flex flex-col h-screen bg-bg-dark text-[#E0E0E0] font-sans overflow-hidden select-none industrial-grid scanlines">
      {/* Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-4 md:px-6 bg-bg-header shrink-0 z-50">
        <div className="flex items-center space-x-3 md:space-x-6">
          <button 
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/5"
          >
            {showMobileMenu ? <X className="w-5 h-5 text-brand" /> : <Menu className="w-5 h-5 text-brand" />}
          </button>
          
          <div 
            className="text-2xl md:text-3xl font-black tracking-tighter text-brand uppercase cursor-pointer flex items-center gap-2" 
            style={{ fontFamily: 'Arial Narrow, sans-serif' }}
            onClick={() => setMode('WELCOME')}
          >
            FITROX
          </div>

          <div className="hidden md:flex items-center gap-2 bg-brand/5 border border-brand/20 px-3 py-1 rounded-full">
            <span className="w-2 h-2 bg-brand rounded-full animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest text-brand/60">Neural Link: Active</span>
          </div>

          <div className="hidden md:block h-6 w-[1px] bg-white/10"></div>
          <div className="hidden md:flex items-center space-x-2 bg-black rounded-full p-1 border border-white/5">
            <button 
              onClick={() => setMode('ATHLETE')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${mode === 'ATHLETE' ? 'bg-brand text-black glow-brand' : 'text-white/40 hover:text-white'}`}
            >
              Athlete
            </button>
            <button 
              onClick={() => setMode('COACH')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase transition-all ${mode === 'COACH' ? 'bg-brand text-black glow-brand' : 'text-white/40 hover:text-white'}`}
            >
              Coach
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6">
          <div className="hidden lg:flex items-center gap-2">
            <span className="text-brand text-lg font-black font-mono">🔥{streak}</span>
            <span className="text-[9px] text-white/20 uppercase tracking-widest">Day Streak</span>
          </div>

          <div className="text-right hidden lg:block">
            <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Protocol Active</div>
            <div className="text-sm font-mono text-brand uppercase">{currentTime.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowSettings(true)}
              className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4 md:w-5 md:h-5 text-white/40" />
            </button>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-brand bg-zinc-800 flex items-center justify-center font-bold text-brand text-xs md:text-sm">{initials}</div>
          </div>
        </div>
      </header>

      {/* Mode Switcher for Mobile */}
      <div className="md:hidden flex items-center justify-center space-x-2 bg-bg-header p-2 border-b border-white/5 overflow-x-auto">
        <button 
          onClick={() => setMode('ATHLETE')}
          className={`flex-1 min-w-[100px] px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all text-center ${mode === 'ATHLETE' ? 'bg-brand text-black glow-brand' : 'bg-white/5 text-white/40'}`}
        >
          Athlete Mode
        </button>
        <button 
          onClick={() => setMode('COACH')}
          className={`flex-1 min-w-[100px] px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all text-center ${mode === 'COACH' ? 'bg-brand text-black glow-brand' : 'bg-white/5 text-white/40'}`}
        >
          Coach Mode
        </button>
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-bg-header border-r border-white/5 p-4 flex flex-col space-y-2 transition-transform duration-300 transform
          md:relative md:translate-x-0 shrink-0
          ${showMobileMenu ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="text-[10px] text-white/20 font-bold tracking-[0.2em] mb-4 pl-4 uppercase flex justify-between items-center">
            <span>{mode === 'ATHLETE' ? 'Dashboard' : 'Education'}</span>
            <button onClick={() => setShowMobileMenu(false)} className="md:hidden">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <nav className="space-y-1">
            {navItems.filter(Boolean).map(item => (
              <button
                key={item?.id}
                onClick={() => {
                  if (item?.id) {
                    setActiveTab(item.id);
                    setShowMobileMenu(false);
                  }
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left group btn-slide ${
                  activeTab === item?.id 
                    ? 'bg-white/5 border-l-4 border-brand text-brand nav-active-animate' 
                    : 'text-white/40 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item?.icon && <item.icon className="w-4 h-4" />}
                <span className="text-xs font-bold tracking-tight uppercase">{item?.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 space-y-6">
            {/* XP / Level Component */}
            <div className="p-4 border border-brand/10 rounded-xl bg-brand/5 hud-card">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[9px] text-brand font-black uppercase tracking-widest">{currentLevelObj.title}</span>
                <span className="text-[9px] text-white/30 font-mono">{xp} XP</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  className="h-full bg-brand glow-brand transition-all duration-700" 
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[8px] text-white/20 uppercase">LVL {currentLevelObj.level}</span>
                <span className="text-[8px] text-white/20 uppercase">{nextLevelObj.xp - xp} XP TO NEXT</span>
              </div>
            </div>

            <div className="p-4 bg-black/40 rounded-xl border border-white/5">
              <div className="text-[10px] text-white/30 uppercase font-bold mb-2">System Status</div>
              {mode === 'ATHLETE' ? (
                <>
                  <div className="text-[10px] mb-1 flex justify-between">
                    <span className="text-white/40">Efficiency</span>
                    <span className="text-brand">80%</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-brand w-[80%] glow-brand"></div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-[10px] mb-1 flex justify-between">
                    <span className="text-white/40">Curriculum</span>
                    <span className="text-brand">64%</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-brand w-[64%] glow-brand"></div>
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* Mobile Menu Backdrop */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
              onClick={() => setShowMobileMenu(false)}
            />
          )}
        </AnimatePresence>

        {/* Content Section */}
        <main className="flex-1 overflow-y-auto scrollbar-hide w-full">
          <AnimatePresence mode="wait">
            <motion.div 
              key={`${mode}-${activeTab}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="p-4 md:p-10"
            >
              {mode === 'ATHLETE' ? (
                <AthleteMode activeTabFromApp={activeTab} onXpGain={(amt) => setXp(prev => {
                  const newXp = prev + amt;
                  localStorage.setItem('fitrox_xp', newXp.toString());
                  return newXp;
                })} />
              ) : (
                <CoachMode activeTabFromApp={activeTab} onXpGain={(amt) => setXp(prev => {
                  const newXp = prev + amt;
                  localStorage.setItem('fitrox_xp', newXp.toString());
                  return newXp;
                })} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setShowSettings(false)}
               className="absolute inset-0 bg-black/90 backdrop-blur-md" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-bg-card border border-white/10 p-8 max-w-md w-full rounded-none"
            >
              <button 
                onClick={() => setShowSettings(false)}
                className="absolute top-6 right-6 text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="text-3xl mb-2 flex items-center gap-3">
                <Settings className="w-6 h-6 text-brand" /> Settings
              </h2>
              <p className="text-white/40 text-xs mb-8">Configure your training OS environment.</p>
              
              <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 scrollbar-hide">
                {userProfile && (
                  <div className="p-4 bg-white/5 border border-white/10 rounded-none space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-[10px] uppercase tracking-[0.2em] text-brand/60 font-black">My Profile</h4>
                      <button 
                        onClick={() => {
                          if (confirm("Restart onboarding? All progress will be reset.")) {
                            localStorage.removeItem('fitrox_user_profile');
                            localStorage.removeItem('fitrox_ai_workout');
                            localStorage.removeItem('fitrox_ai_diet');
                            window.location.reload();
                          }
                        }}
                        className="text-[9px] text-plasma font-black uppercase tracking-widest border border-plasma/20 px-2 py-1"
                      >
                        Edit Profile
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-[10px]">
                      <div><span className="text-white/20">NAME:</span> {userProfile.fullName}</div>
                      <div><span className="text-white/20">AGE:</span> {userProfile.age}</div>
                      <div><span className="text-white/20">BMI:</span> {userProfile.bmi}</div>
                      <div><span className="text-white/20">GOALS:</span> {userProfile.goals.join(', ')}</div>
                      <div><span className="text-white/20">DIET:</span> {userProfile.dietType}</div>
                      <div><span className="text-white/20">LVL:</span> {userProfile.fitnessLevel}</div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 border border-white/10 rounded-none">
                    <div className="text-[9px] text-white/20 uppercase mb-1">Current Level</div>
                    <div className="text-xl font-black text-brand">{currentLevelObj.level}</div>
                    <div className="text-[8px] text-white/40 uppercase">{currentLevelObj.title}</div>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-none">
                    <div className="text-[9px] text-white/20 uppercase mb-1">Total Experience</div>
                    <div className="text-xl font-black text-brand">{xp}</div>
                    <div className="text-[8px] text-white/40 uppercase">XP SECURED</div>
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-4 border-b border-white/5 pb-2">Destructive Actions</h4>
                  <button 
                    onClick={resetData}
                    className="w-full group flex items-center justify-between p-4 bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                      <div className="text-left">
                        <div className="text-xs font-bold uppercase text-red-500">Reset All Data</div>
                        <div className="text-[10px] text-red-500/60">Factory reset FITROX</div>
                      </div>
                    </div>
                    <RefreshCcw className="w-4 h-4 text-red-500/40 group-hover:rotate-180 transition-transform duration-500" />
                  </button>
                </div>

                <div className="p-4 bg-black/40 rounded-none border border-white/5">
                   <h4 className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-2">Version Control</h4>
                   <div className="text-[10px] text-white/20 font-mono leading-relaxed">
                     FITROX OS v2.0.0<br/>
                     Status: Optimized<br/>
                     Encrypted Storage: False<br/>
                     Joined: {userProfile ? new Date(userProfile.createdAt).toLocaleDateString() : 'N/A'}
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
