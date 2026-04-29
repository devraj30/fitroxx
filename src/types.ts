import { Activity, BookOpen, ChevronRight, ClipboardList, Dumbbell, Flame, GraduationCap, LayoutDashboard, LineChart, LogOut, Plus, Settings, Trash2, Zap } from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// --- TYPES ---
export type Mode = 'ATHLETE' | 'COACH' | 'WELCOME' | 'ONBOARDING';

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  age: number;
  sex: 'Male' | 'Female';
  weightKg: number;
  heightCm: number;
  bmi: number;
  goals: string[];
  fitnessLevel: string;
  trainingDays: string;
  dietType: string;
  injuries: string[];
  medicalNotes: string;
  motivation: string;
  createdAt: string;
}

export interface AIWorkoutPlan {
  planName: string;
  weeklyGoal: string;
  days: {
    day: string;
    type: string;
    focus: string;
    duration: string;
    exercises: {
      name: string;
      sets: number;
      reps: string;
      notes: string;
    }[];
    coachNote: string;
  }[];
}

export interface AIDietPlan {
  dailyCalories: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
  meals: {
    time: string;
    name: string;
    foods: string[];
    protein: number;
    carbs: number;
    fats: number;
    calories: number;
    tip: string;
  }[];
  hydrationGoal: number;
  supplements: string[];
  coachNotes: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface SimStation {
  id: number;
  type: 'run' | 'station';
  name: string;
  targetTime: number; // seconds
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: number;
  completed?: boolean;
}

export interface TrainingDay {
  day: string;
  type: 'Strength' | 'Cardio' | 'Hyrox' | 'Rest';
  exercises: Exercise[];
}

export interface WorkoutLogEntry {
  date: string;
  dayName: string;
  exercises: Exercise[];
  totalVolume: number;
  duration: number;
}

export interface BodyMetrics {
  date: string;
  weight: number;
  height: number;
  waist: number;
  chest: number;
  arms: number;
}

export interface HyroxPBs {
  ski1000: string;
  sledPush: string;
  row1000: string;
  wallBalls: number;
}

export interface Meal {
  id: string;
  name: string;
  food: string;
  protein: number;
  calories: number;
}

// --- ACADEMY TYPES ---
export interface CourseModule {
  id: string;
  title: string;
  shortDesc: string;
  prompt: string; // The topic for AI to explain
}

export interface UserProgress {
  completedModuleIds: string[];
  certificateEarned: boolean;
  completionDate?: string;
}

export interface DailyNutrition {
  date: string;
  meals: Meal[];
  waterMl: number;
  calorieGoal: number;
}

export interface NutritionAnalysis {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  servingSize: string;
}

export interface Client {
  id: string;
  name: string;
  goal: 'Fat Loss' | 'Muscle Gain' | 'Endurance' | 'Hyrox Prep';
  level: string;
  dateCreated: string;
}

export interface CertificationMilestone {
  id: string;
  title: string;
  period: string;
  description: string;
  completed: boolean;
}

// --- CONSTANTS ---
export const INITIAL_WEEKLY_PLAN: TrainingDay[] = [
  { day: 'Mon', type: 'Strength', exercises: [{ id: '1', name: 'Back Squat', sets: 4, reps: '8-10' }, { id: '2', name: 'Deadlift', sets: 3, reps: '5' }] },
  { day: 'Tue', type: 'Cardio', exercises: [{ id: '4', name: 'Zone 2 Running', sets: 1, reps: '45 mins' }] },
  { day: 'Wed', type: 'Strength', exercises: [{ id: '6', name: 'Bench Press', sets: 4, reps: '8' }, { id: '7', name: 'Pull Ups', sets: 3, reps: 'AMRAP' }] },
  { day: 'Thu', type: 'Hyrox', exercises: [{ id: '9', name: '1km Run', sets: 8, reps: 'Fast' }, { id: '10', name: 'Sled Push 50m', sets: 8, reps: 'HEAVY' }] },
  { day: 'Fri', type: 'Strength', exercises: [{ id: '12', name: 'Clean & Press', sets: 5, reps: '5' }] },
  { day: 'Sat', type: 'Cardio', exercises: [{ id: '15', name: 'Long Run', sets: 1, reps: '90 mins' }] },
  { day: 'Sun', type: 'Rest', exercises: [{ id: '17', name: 'Active Recovery', sets: 1, reps: 'Walk' }] },
];

export const CERTIFICATION_ROADMAP: CertificationMilestone[] = [
  { id: 'm1', title: 'Foundation Knowledge', period: 'Month 1-2', description: 'Anatomy, Physiology, Nutrition basics', completed: false },
  { id: 'm2', title: 'Practical Skills', period: 'Month 3-4', description: 'Program Design, Client Psychology', completed: false },
  { id: 'm3', title: 'First Free Clients', period: 'Month 5-6', description: '3-5 people, document results', completed: false },
  { id: 'm4', title: 'ISSA or NASM Prep', period: 'Month 7-8', description: 'Certification exam preparation', completed: false },
  { id: 'm5', title: 'Launch Paid Coaching', period: 'Month 9-10', description: '₹3000–8000/month pricing set', completed: false },
  { id: 'm6', title: 'Content + Branding', period: 'Month 11-12', description: 'Scale to online coaching systems', completed: false },
];

export const MOTIVATIONAL_QUOTES = [
  "Discipline beats motivation every single time.",
  "You don't have to be great to start, but you have to start to be great.",
  "Success is buried under the work you are avoiding.",
  "Your body is a reflection of your lifestyle.",
  "The only bad workout is the one that didn't happen.",
];

export const ACADEMY_MODULES: CourseModule[] = [
  {
    id: 'bio-1',
    title: 'Energy Systems 101',
    shortDesc: 'How the body fuels performance.',
    prompt: 'Explain the three energy systems (ATP-PC, Glycolytic, Oxidative) and how they relate to different types of workouts (sprints vs daily lifting vs marathons).'
  },
  {
    id: 'hyp-1',
    title: 'Hypertrophy Mechanics',
    shortDesc: 'The science of muscle growth.',
    prompt: 'Explain the mechanical tension, metabolic stress, and muscle damage as drivers for hypertrophy. How should a coach program for these?'
  },
  {
    id: 'nut-1',
    title: 'Precision Nutrition',
    shortDesc: 'Fueling for body composition.',
    prompt: 'Explain the hierarchy of nutrition for body composition: Calories, Macros, and Microns. Which one matters most and why?'
  }
];

// --- UTILS ---
export const calculateBMI = (weight: number, heightCm: number) => {
  if (!weight || !heightCm) return 0;
  const heightM = heightCm / 100;
  return parseFloat((weight / (heightM * heightM)).toFixed(1));
};

export const calculateIdealWeight = (heightCm: number) => {
  if (!heightCm) return 0;
  // Using Miller Formula (approx)
  // Men: 56.2 kg + 1.41 kg per inch over 5 feet
  // simplified for dashboard display:
  const heightInches = heightCm / 2.54;
  const overFiveFeet = Math.max(0, heightInches - 60);
  return parseFloat((56.2 + 1.41 * overFiveFeet).toFixed(1));
};

export const getBMICategory = (bmi: number) => {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' };
  if (bmi < 25) return { label: 'Healthy', color: 'text-brand' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-400' };
  return { label: 'Obese', color: 'text-red-500' };
};

export const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const getStatusColor = (type: string) => {
  switch (type) {
    case 'Strength': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'Cardio': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    case 'Hyrox': return 'bg-brand/20 text-brand border-brand/30';
    case 'Rest': return 'bg-white/10 text-white/50 border-white/20';
    default: return 'bg-white/10 text-white';
  }
};
