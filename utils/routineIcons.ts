import { Droplets, Coffee, Dumbbell, Smartphone, Book, Music, Sun, Cloud, Moon, Zap, User, Star, CheckCircle, Activity, Briefcase, Heart, Monitor } from 'lucide-react';

export const getRoutineStepStyle = (label: string) => {
  const lower = label.toLowerCase();
  
  if (lower.includes('agua') || lower.includes('beber')) {
    return {
      icon: Droplets,
      bgClass: 'bg-blue-500',
      borderClass: 'border-blue-500',
      shadowClass: 'shadow-blue-500/30',
      gradient: 'from-blue-400 to-blue-600',
      textClass: 'text-blue-500',
      bgLightClass: 'bg-blue-50'
    };
  }
  if (lower.includes('café') || lower.includes('cafe') || lower.includes('desayuno')) {
    return {
      icon: Coffee,
      bgClass: 'bg-amber-600',
      borderClass: 'border-amber-600',
      shadowClass: 'shadow-amber-600/30',
      gradient: 'from-orange-400 to-amber-600',
      textClass: 'text-amber-600',
      bgLightClass: 'bg-amber-50'
    };
  }
  if (lower.includes('ejercicio') || lower.includes('gym') || lower.includes('entrenar') || lower.includes('estirar')) {
    return {
      icon: Dumbbell,
      bgClass: 'bg-emerald-500',
      borderClass: 'border-emerald-500',
      shadowClass: 'shadow-emerald-500/30',
      gradient: 'from-emerald-400 to-teal-500',
      textClass: 'text-emerald-500',
      bgLightClass: 'bg-emerald-50'
    };
  }
  if (lower.includes('bañar') || lower.includes('ducha') || lower.includes('cepillar')) {
    return {
      icon: Cloud,
      bgClass: 'bg-cyan-500',
      borderClass: 'border-cyan-500',
      shadowClass: 'shadow-cyan-500/30',
      gradient: 'from-cyan-400 to-blue-500',
      textClass: 'text-cyan-500',
      bgLightClass: 'bg-cyan-50'
    };
  }
  if (lower.includes('leer') || lower.includes('libro')) {
    return {
      icon: Book,
      bgClass: 'bg-purple-500',
      borderClass: 'border-purple-500',
      shadowClass: 'shadow-purple-500/30',
      gradient: 'from-purple-400 to-fuchsia-500',
      textClass: 'text-purple-500',
      bgLightClass: 'bg-purple-50'
    };
  }
  if (lower.includes('whatsapp') || lower.includes('celular') || lower.includes('mensaje')) {
    return {
      icon: Smartphone,
      bgClass: 'bg-green-500',
      borderClass: 'border-green-500',
      shadowClass: 'shadow-green-500/30',
      gradient: 'from-green-400 to-emerald-600',
      textClass: 'text-green-500',
      bgLightClass: 'bg-green-50'
    };
  }
  if (lower.includes('música') || lower.includes('musica') || lower.includes('podcast')) {
    return {
      icon: Music,
      bgClass: 'bg-pink-500',
      borderClass: 'border-pink-500',
      shadowClass: 'shadow-pink-500/30',
      gradient: 'from-pink-400 to-rose-500',
      textClass: 'text-pink-500',
      bgLightClass: 'bg-pink-50'
    };
  }
  if (lower.includes('meditar') || lower.includes('respirar') || lower.includes('sol')) {
    return {
      icon: Sun,
      bgClass: 'bg-orange-400',
      borderClass: 'border-orange-400',
      shadowClass: 'shadow-orange-400/30',
      gradient: 'from-yellow-400 to-orange-500',
      textClass: 'text-orange-500',
      bgLightClass: 'bg-orange-50'
    };
  }
  
  if (lower.includes('papi') || lower.includes('papu') || lower.includes('papá')) {
    return {
      icon: Heart,
      bgClass: 'bg-indigo-500',
      borderClass: 'border-indigo-500',
      shadowClass: 'shadow-indigo-500/30',
      gradient: 'from-indigo-400 to-violet-500',
      textClass: 'text-indigo-500',
      bgLightClass: 'bg-indigo-50'
    };
  }
  if (lower.includes('mami') || lower.includes('mimui') || lower.includes('mamá')) {
    return {
      icon: Heart,
      bgClass: 'bg-rose-500',
      borderClass: 'border-rose-500',
      shadowClass: 'shadow-rose-500/30',
      gradient: 'from-rose-400 to-pink-600',
      textClass: 'text-rose-500',
      bgLightClass: 'bg-rose-50'
    };
  }
  if (lower.includes('organizar') || lower.includes('escritorio') || lower.includes('laptop')) {
    return {
      icon: Monitor,
      bgClass: 'bg-slate-700',
      borderClass: 'border-slate-700',
      shadowClass: 'shadow-slate-700/30',
      gradient: 'from-slate-600 to-slate-800',
      textClass: 'text-slate-700',
      bgLightClass: 'bg-slate-100'
    };
  }
  
  // Default fallback colors based on string length to make it somewhat deterministic
  const colors = [
    { bgClass: 'bg-indigo-500', borderClass: 'border-indigo-500', shadowClass: 'shadow-indigo-500/30', gradient: 'from-indigo-400 to-violet-500', textClass: 'text-indigo-500', bgLightClass: 'bg-indigo-50' },
    { bgClass: 'bg-rose-500', borderClass: 'border-rose-500', shadowClass: 'shadow-rose-500/30', gradient: 'from-rose-400 to-red-500', textClass: 'text-rose-500', bgLightClass: 'bg-rose-50' },
    { bgClass: 'bg-teal-500', borderClass: 'border-teal-500', shadowClass: 'shadow-teal-500/30', gradient: 'from-teal-400 to-emerald-500', textClass: 'text-teal-500', bgLightClass: 'bg-teal-50' },
    { bgClass: 'bg-violet-500', borderClass: 'border-violet-500', shadowClass: 'shadow-violet-500/30', gradient: 'from-violet-400 to-purple-500', textClass: 'text-violet-500', bgLightClass: 'bg-violet-50' }
  ];
  const idx = label.length % colors.length;
  
  return {
    icon: CheckCircle,
    ...colors[idx]
  };
};
