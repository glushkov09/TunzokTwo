/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, User, Users, Settings, Youtube, Send, Video, Moon, Sun, Wind, Play, X, Music, Clock, Mail, Trophy, Share2, Activity, Sparkles, ExternalLink, Camera, Footprints, Dumbbell, Plus, History, Info } from 'lucide-react';

type Tab = 'home' | 'profile' | 'community' | 'settings';

const UnderDevelopment = ({ title }: { title: string; key?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center h-[60vh] text-center px-4"
  >
    <h2 className="text-3xl font-bold mb-4 neon-text">{title}</h2>
    <p className="text-secondary text-lg">Application is under development</p>
    <div className="mt-8 p-4 glass-card neon-border">
      <p className="text-sm italic text-primary">Something exciting is coming soon...</p>
    </div>
  </motion.div>
);

const SleepCard = () => {
  const [startTime, setStartTime] = useState(() => localStorage.getItem('tunzok_sleep_start') || '');
  const [endTime, setEndTime] = useState(() => localStorage.getItem('tunzok_sleep_end') || '');
  const [lastSleep, setLastSleep] = useState<{ duration: string; date: string } | null>(() => {
    const saved = localStorage.getItem('tunzok_last_sleep');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('tunzok_sleep_start', startTime);
  }, [startTime]);

  useEffect(() => {
    localStorage.setItem('tunzok_sleep_end', endTime);
  }, [endTime]);

  useEffect(() => {
    if (lastSleep) {
      localStorage.setItem('tunzok_last_sleep', JSON.stringify(lastSleep));
    }
  }, [lastSleep]);

  const calculateDuration = () => {
    if (!startTime || !endTime) return;
    const start = new Date(`2000-01-01T${startTime}`);
    let end = new Date(`2000-01-01T${endTime}`);
    
    if (end < start) {
      end = new Date(`2000-01-02T${endTime}`);
    }
    
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    setLastSleep({
      duration: `${hours}h ${minutes}m`,
      date: new Date().toLocaleDateString('en-US')
    });
  };

  return (
    <div className="glass-card p-6 neon-border mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Moon className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">Sleep Tracker</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-[10px] text-secondary uppercase font-bold tracking-wider mb-2">Sleep Start</label>
          <input 
            type="time" 
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 focus:border-purple-500 outline-none transition-all text-sm text-primary"
          />
        </div>
        <div>
          <label className="block text-[10px] text-secondary uppercase font-bold tracking-wider mb-2">Wake Up</label>
          <input 
            type="time" 
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full bg-secondary/5 border border-secondary/10 rounded-xl p-3 focus:border-purple-500 outline-none transition-all text-sm text-primary"
          />
        </div>
      </div>

      <button 
        onClick={calculateDuration}
        className="w-full py-4 bg-purple-600 text-white font-bold rounded-xl mb-6 hover:bg-purple-500 transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98]"
      >
        Save Entry
      </button>

      {lastSleep && (
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10 mb-6 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">Last Sleep ({lastSleep.date})</p>
            <p className="text-2xl font-bold text-purple-400">{lastSleep.duration}</p>
          </div>
          <div className="p-2 bg-purple-500/10 rounded-full">
            <Clock className="text-purple-400" size={16} />
          </div>
        </div>
      )}

      <div className="relative group overflow-hidden rounded-xl">
        <div className="absolute inset-0 bg-purple-500/5 backdrop-blur-[1px] z-10 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
          <Sparkles className="text-purple-400 mb-2" size={20} />
          <p className="text-xs font-bold text-purple-400 uppercase tracking-widest">Community Feature</p>
        </div>
        <div className="p-4 border border-secondary/5 rounded-xl opacity-40">
          <p className="text-xs font-bold mb-3 text-secondary uppercase tracking-wider">Monthly Analytics</p>
          <div className="h-20 flex items-end gap-1.5">
            {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-purple-500/30 rounded-t-sm" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MeditationModal = ({ isOpen, onClose, mode }: { isOpen: boolean; onClose: () => void; mode: string }) => {
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    if (isOpen) {
      const interval = setInterval(() => {
        setPhase(p => p === 'inhale' ? 'exhale' : 'inhale');
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
      onClick={onClose}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/10 blur-[150px] rounded-full animate-pulse" />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg glass-card p-8 md:p-12 flex flex-col items-center text-center neon-border"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-[0.2em]">{mode}</h2>
        <p className="text-secondary mb-12 text-sm font-medium">Listen to the waves and follow the rhythm</p>

        <motion.div 
          key={phase}
          initial={{ scale: phase === 'inhale' ? 0.85 : 1.15, opacity: 0.5 }}
          animate={{ scale: phase === 'inhale' ? 1.15 : 0.85, opacity: 1 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-64 h-64 rounded-full border border-purple-500/20 flex items-center justify-center mb-12 relative"
        >
          <div className="absolute inset-0 rounded-full bg-purple-500/5 animate-ping" />
          <div className="absolute inset-4 rounded-full border border-purple-500/10" />
          <span className="text-3xl font-black uppercase tracking-[0.15em] neon-text">{phase}</span>
        </motion.div>

        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <button className="flex items-center justify-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group relative">
            <Clock size={18} className="text-purple-400" />
            <span className="font-bold text-xs text-primary">Timer</span>
          </button>
          <button className="flex items-center justify-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 group relative">
            <Music size={18} className="text-purple-400" />
            <span className="font-bold text-xs text-primary">Music</span>
          </button>
        </div>

        <button 
          onClick={onClose}
          className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-purple-500/20 active:scale-95"
        >
          End Session
        </button>
      </motion.div>
    </motion.div>
  );
};

const WalkModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (walk: any) => void }) => {
  const [steps, setSteps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const lastAccel = useRef({ x: 0, y: 0, z: 0 });
  const lastStepTime = useRef(0);

  useEffect(() => {
    let interval: any;
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    if (!isOpen) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const accel = event.accelerationIncludingGravity;
      if (!accel) return;

      const x = accel.x || 0;
      const y = accel.y || 0;
      const z = accel.z || 0;

      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const delta = Math.abs(magnitude - 9.8); // Simple threshold

      const now = Date.now();
      if (delta > 3 && now - lastStepTime.current > 300) {
        setSteps(s => s + 1);
        lastStepTime.current = now;
      }
    };

    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('devicemotion', handleMotion);
          }
        });
    } else {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isOpen]);

  if (!isOpen) return null;

  const distance = (steps * 0.000762).toFixed(2);
  const calories = (steps * 0.04).toFixed(1);
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    onSave({
      type: 'walk',
      steps,
      distance,
      calories,
      duration: formatTime(seconds),
      date: new Date().toLocaleString()
    });
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg glass-card p-8 md:p-12 flex flex-col items-center text-center neon-border"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-widest">Active Walk</h2>
        <p className="text-secondary mb-12 text-sm">Keep moving to track your progress</p>

        <div className="w-56 h-56 rounded-full border-2 border-purple-500/20 flex flex-col items-center justify-center mb-12 relative">
          <div className="absolute inset-0 rounded-full border-t-2 border-purple-500 animate-spin" style={{ animationDuration: '3s' }} />
          <Footprints size={40} className="text-purple-400 mb-2" />
          <span className="text-4xl font-black neon-text">{steps}</span>
          <span className="text-[10px] uppercase font-bold text-secondary tracking-widest">Steps</span>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full mb-10">
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">Distance</p>
            <p className="text-lg font-bold text-primary">{distance}<span className="text-[10px] ml-1">km</span></p>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">Calories</p>
            <p className="text-lg font-bold text-primary">{calories}<span className="text-[10px] ml-1">kcal</span></p>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <p className="text-[8px] text-secondary uppercase font-bold mb-1">Time</p>
            <p className="text-lg font-bold text-primary">{formatTime(seconds)}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button className="w-full py-4 bg-white/5 border border-white/5 rounded-xl opacity-50 cursor-not-allowed flex items-center justify-center gap-2">
            <Clock size={16} />
            <span className="font-bold text-[10px] uppercase tracking-widest">Custom Timer (Premium)</span>
          </button>
          <button 
            onClick={handleFinish}
            className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-purple-500/20 active:scale-95"
          >
            Finish Walk
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const WorkoutModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (workout: any) => void }) => {
  const [seconds, setSeconds] = useState(0);
  const [sets, setSets] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval: any;
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isOpen) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    onSave({
      type: 'workout',
      sets,
      duration: formatTime(seconds),
      date: new Date().toLocaleString()
    });
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg glass-card p-8 md:p-12 flex flex-col items-center text-center neon-border"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-secondary hover:text-primary transition-colors">
          <X size={24} />
        </button>

        <h2 className="text-2xl font-black mb-2 text-purple-400 uppercase tracking-widest">Training Session</h2>
        <p className="text-secondary mb-12 text-sm">Focus on your form and intensity</p>

        <div className="w-56 h-56 rounded-full border-2 border-purple-500/20 flex flex-col items-center justify-center mb-12 relative">
          <Dumbbell size={40} className="text-purple-400 mb-2" />
          <span className="text-4xl font-black neon-text">{formatTime(seconds)}</span>
          <span className="text-[10px] uppercase font-bold text-secondary tracking-widest">Elapsed Time</span>
        </div>

        <div className="bg-white/5 border border-white/5 rounded-2xl p-8 w-full mb-10 flex flex-col items-center">
          <p className="text-[10px] text-secondary uppercase font-bold mb-6 tracking-widest">Completed Sets</p>
          <div className="flex items-center gap-10">
            <button onClick={() => setSets(s => Math.max(0, s - 1))} className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold hover:bg-white/20 transition-colors">-</button>
            <span className="text-6xl font-black text-primary">{sets}</span>
            <button onClick={() => setSets(s => s + 1)} className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-2xl font-bold hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/20">+</button>
          </div>
        </div>

        <button 
          onClick={handleFinish}
          className="w-full py-4 bg-purple-600 text-white font-black uppercase tracking-widest text-sm rounded-xl shadow-lg shadow-purple-500/20 active:scale-95"
        >
          Finish Workout
        </button>
      </motion.div>
    </motion.div>
  );
};

const ActivityCard = () => {
  const [isWalkOpen, setIsWalkOpen] = useState(false);
  const [isWorkoutOpen, setIsWorkoutOpen] = useState(false);
  const [history, setHistory] = useState<any[]>(() => {
    const saved = localStorage.getItem('tunzok_activity_history');
    return saved ? JSON.parse(saved) : [];
  });

  const saveActivity = (activity: any) => {
    const newHistory = [activity, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('tunzok_activity_history', JSON.stringify(newHistory));
  };

  return (
    <div className="glass-card p-6 neon-border mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Activity className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">Activities</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => setIsWalkOpen(true)}
          className="flex flex-col items-center gap-3 p-6 glass-card hover:bg-purple-500/10 transition-all border border-white/5 group"
        >
          <Footprints className="text-purple-400 group-hover:scale-110 transition-transform" size={32} />
          <span className="font-black uppercase tracking-widest text-[10px]">Add Walk</span>
        </button>
        <button 
          onClick={() => setIsWorkoutOpen(true)}
          className="flex flex-col items-center gap-3 p-6 glass-card hover:bg-purple-500/10 transition-all border border-white/5 group"
        >
          <Dumbbell className="text-purple-400 group-hover:scale-110 transition-transform" size={32} />
          <span className="font-black uppercase tracking-widest text-[10px]">Add Workout</span>
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 px-1">
          <h4 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em]">Activity History</h4>
          <History size={14} className="text-secondary/40" />
        </div>
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-secondary/40 italic px-1">No activities recorded</p>
          ) : (
            history.map((item, i) => (
              <div key={i} className="p-4 bg-secondary/5 rounded-xl border border-secondary/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {item.type === 'walk' ? <Footprints size={16} className="text-purple-400" /> : <Dumbbell size={16} className="text-purple-400" />}
                  <div>
                    <p className="text-xs font-bold text-primary uppercase tracking-wider">
                      {item.type === 'walk' ? `Walk: ${item.steps} steps` : `Workout: ${item.sets} sets`}
                    </p>
                    <p className="text-[10px] text-secondary">{item.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-purple-400">{item.duration}</p>
                  {item.distance && <p className="text-[8px] text-secondary uppercase font-bold">{item.distance} km</p>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {isWalkOpen && <WalkModal isOpen={isWalkOpen} onClose={() => setIsWalkOpen(false)} onSave={saveActivity} />}
        {isWorkoutOpen && <WorkoutModal isOpen={isWorkoutOpen} onClose={() => setIsWorkoutOpen(false)} onSave={saveActivity} />}
      </AnimatePresence>
    </div>
  );
};

const MeditationCard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState('');
  const [history, setHistory] = useState<{ mode: string; time: string }[]>(() => {
    const saved = localStorage.getItem('tunzok_meditation_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('tunzok_meditation_stats');
    return saved ? JSON.parse(saved) : { sessions: 0, minutes: 0 };
  });

  useEffect(() => {
    localStorage.setItem('tunzok_meditation_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('tunzok_meditation_stats', JSON.stringify(stats));
  }, [stats]);

  const startMeditation = (mode: string) => {
    setSelectedMode(mode);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    const newSession = { 
      mode: selectedMode, 
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) 
    };
    setHistory([newSession, ...history].slice(0, 5));
    setStats(prev => ({
      sessions: prev.sessions + 1,
      minutes: prev.minutes + 5 // Assuming 5 min sessions for demo
    }));
  };

  const modes = ['Relaxation', 'Focus', 'Deep Sleep', 'Anti-Stress'];

  return (
    <div className="glass-card p-6 neon-border">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/10 rounded-lg">
          <Wind className="text-purple-400" size={20} />
        </div>
        <h3 className="text-xl font-bold">Meditation</h3>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {modes.map(mode => (
          <button 
            key={mode}
            onClick={() => startMeditation(mode)}
            className="p-4 glass-card hover:bg-purple-500/10 transition-all text-sm font-bold border border-white/5 hover:border-purple-500/30 active:scale-95"
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
          <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">Sessions Today</p>
          <p className="text-2xl font-bold text-purple-400">{stats.sessions}</p>
        </div>
        <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/10">
          <p className="text-[10px] text-secondary uppercase font-bold tracking-wider mb-1">Minutes Today</p>
          <p className="text-2xl font-bold text-purple-400">{stats.minutes}</p>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-secondary uppercase tracking-[0.2em] mb-4 px-1">Recent History</h4>
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-secondary/40 italic px-1">No sessions yet</p>
          ) : (
            history.map((item, i) => (
              <div key={i} className="flex justify-between items-center p-4 bg-secondary/5 rounded-xl text-sm border border-secondary/5">
                <span className="font-medium text-primary">{item.mode}</span>
                <span className="text-secondary font-mono text-xs">{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <MeditationModal 
            isOpen={isModalOpen} 
            onClose={handleClose} 
            mode={selectedMode} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const HomeTab = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center md:text-left uppercase tracking-tight">Home</h2>
      <SleepCard />
      <ActivityCard />
      <MeditationCard />
    </motion.div>
  );
};

const CommunityTab = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center uppercase tracking-tight">Community</h2>
      
      <div className="space-y-6">
        {/* News Card */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Sparkles className="text-purple-400" size={20} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm">Latest News</h3>
          </div>
          
          <div className="p-6 bg-secondary/5 rounded-2xl border-l-4 border-purple-500">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-purple-400 text-sm">AI Assistant Beta</span>
              <span className="text-[10px] text-secondary font-mono font-bold uppercase">Feb 23, 2026</span>
            </div>
            <p className="text-base leading-relaxed text-primary/80">
              Tunzok has officially added an AI Assistant to the platform! Currently in beta testing, this assistant will help you track your wellness journey more effectively.
            </p>
          </div>
        </div>

        {/* Contacts Card */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Mail className="text-purple-400" size={20} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">Contacts</h3>
          </div>
          
          <div className="space-y-4">
            <a href="mailto:tunzok@bk.ru" className="flex items-center justify-between p-4 bg-secondary/5 rounded-xl hover:bg-secondary/10 transition-all group">
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-secondary group-hover:text-purple-400" />
                <span className="text-sm font-medium text-primary">tunzok@bk.ru</span>
              </div>
              <ExternalLink size={14} className="text-secondary/40" />
            </a>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: Send, label: 'Telegram', href: 'https://t.me/tunzok', color: 'text-blue-400' },
                { icon: Youtube, label: 'YouTube', href: 'https://youtube.com/@tunzok?si=j_uUTYUw2z9wH0rB', color: 'text-red-500' },
                { icon: Video, label: 'TikTok', href: 'https://www.tiktok.com/@tunzok?_r=1&_t=ZS-948u81892ay', color: 'text-pink-500' }
              ].map((social, idx) => (
                <a 
                  key={idx}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-4 bg-secondary/5 rounded-xl hover:bg-secondary/10 transition-all group"
                >
                  <social.icon size={24} className={`${social.color} group-hover:scale-110 transition-transform`} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-secondary">{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProfileTab = ({ user, onLogin, onUpdateUser }: { user: { name: string; avatar: string } | null; onLogin: () => void; onUpdateUser: (u: { name: string; avatar: string }) => void; key?: string }) => {
  const [metrics, setMetrics] = useState(() => {
    const saved = localStorage.getItem('tunzok_metrics');
    return saved ? JSON.parse(saved) : { weight: '', height: '', age: '', note: '' };
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(user?.name || '');

  useEffect(() => {
    if (user) setTempName(user.name);
  }, [user?.name]);

  useEffect(() => {
    localStorage.setItem('tunzok_metrics', JSON.stringify(metrics));
  }, [metrics]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNameSubmit = () => {
    if (user && tempName.trim()) {
      onUpdateUser({ ...user, name: tempName });
      setIsEditingName(false);
    }
  };

  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center h-[60vh] px-4"
      >
        <h2 className="text-3xl font-black mb-10 neon-text uppercase tracking-tight">Profile</h2>
        
        <button 
          onClick={onLogin}
          className="flex items-center gap-4 px-10 py-5 glass-card hover:bg-white/10 transition-all duration-300 neon-border group active:scale-95"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span className="font-black uppercase tracking-widest text-sm">Sign in with Google</span>
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black neon-text uppercase tracking-tight">Profile</h2>
        <div className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full">
          <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Free Forever</span>
        </div>
      </div>
      
      <div className="space-y-6">
        {/* User Info */}
        <div className="glass-card p-10 neon-border flex flex-col items-center text-center gap-6">
          <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-32 h-32 rounded-full border-4 border-purple-500 shadow-xl shadow-purple-500/30 object-cover transition-transform group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={24} className="text-white" />
            </div>
            <div className="absolute bottom-1 right-2 w-8 h-8 bg-green-500 border-4 var(--bg-color) rounded-full shadow-lg" />
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>
          <div className="w-full">
            <p className="text-[10px] text-secondary uppercase font-black tracking-[0.3em] mb-2">Welcome back,</p>
            {isEditingName ? (
              <div className="flex flex-col items-center gap-3">
                <input 
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleNameSubmit}
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                  autoFocus
                  className="text-3xl font-black text-center bg-secondary/5 border-b-2 border-purple-500 outline-none text-primary w-full max-w-xs py-1"
                />
                <p className="text-[10px] text-secondary/50 uppercase font-bold">Press Enter to save</p>
              </div>
            ) : (
              <p 
                className="text-4xl font-black text-primary cursor-pointer hover:text-purple-400 transition-colors"
                onClick={() => setIsEditingName(true)}
              >
                {user.name}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Physical Metrics */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-6">
              <Activity className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm">Physical Metrics</h3>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">Weight</label>
                <input 
                  type="text" 
                  placeholder="kg"
                  value={metrics.weight}
                  onChange={(e) => setMetrics({...metrics, weight: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">Height</label>
                <input 
                  type="text" 
                  placeholder="cm"
                  value={metrics.height}
                  onChange={(e) => setMetrics({...metrics, height: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
              <div>
                <label className="block text-[8px] text-secondary uppercase font-bold mb-1">Age</label>
                <input 
                  type="text" 
                  placeholder="yrs"
                  value={metrics.age}
                  onChange={(e) => setMetrics({...metrics, age: e.target.value})}
                  className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-2 text-xs focus:border-purple-500 outline-none text-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-[8px] text-secondary uppercase font-bold mb-1">Personal Note</label>
              <textarea 
                placeholder="Write something for yourself..."
                value={metrics.note}
                onChange={(e) => setMetrics({...metrics, note: e.target.value})}
                className="w-full bg-secondary/5 border border-secondary/10 rounded-lg p-3 text-xs focus:border-purple-500 outline-none h-20 resize-none text-primary"
              />
            </div>
          </div>

          {/* Achievements */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm">Achievements</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-secondary/5 rounded-xl border border-secondary/5 group">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Trophy size={14} className="text-purple-400" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-1 text-primary">Prestige</p>
                  <p className="text-[10px] text-secondary">Unlocked for active community members</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-secondary/5 rounded-xl border border-secondary/5">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Sparkles size={14} className="text-green-400" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider mb-1 text-primary">Beginner</p>
                  <p className="text-[10px] text-secondary">Add 1 sleep entry & try all meditation modes</p>
                </div>
              </div>
            </div>
          </div>

          {/* Community Plus Card */}
          <div className="glass-card p-8 border border-purple-500/20 bg-purple-500/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2">
              <Sparkles size={16} className="text-purple-400/40" />
            </div>
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm text-primary">Tunzok Plus</h3>
            </div>
            <p className="text-xs text-secondary mb-6 leading-relaxed italic">
              Get advanced analytics and exclusive tracks for free during beta.
            </p>
            <div className="py-2 px-4 bg-purple-500/20 rounded-lg inline-block">
              <span className="text-[10px] font-black uppercase tracking-widest text-purple-400">Free Beta Access</span>
            </div>
          </div>

          {/* Referral Card */}
          <div className="glass-card p-8 neon-border">
            <div className="flex items-center gap-3 mb-4">
              <Share2 className="text-purple-400" size={20} />
              <h3 className="font-black uppercase tracking-widest text-sm text-primary">Refer & Save</h3>
            </div>
            <p className="text-xs text-secondary mb-6 leading-relaxed">
              Invite friends via your unique link and earn <span className="text-purple-400 font-bold">Community Points</span> for exclusive badges (max 10).
            </p>
            <button 
              onClick={() => {
                const link = `https://tunzok.app/ref/${user.name.toLowerCase().replace(' ', '-')}`;
                navigator.clipboard.writeText(link);
                alert('Referral link copied to clipboard!');
              }}
              className="w-full py-3 bg-secondary/5 hover:bg-secondary/10 border border-secondary/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 text-primary"
            >
              <Share2 size={14} />
              Copy Referral Link
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SettingsTab = ({ theme, onThemeChange, onDeleteAccount }: { theme: string; onThemeChange: (t: string) => void; onDeleteAccount: () => void; key?: string }) => {
  const [lang, setLang] = useState('English');

  const handleAction = () => alert('This feature is in development');

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      onDeleteAccount();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      <h2 className="text-3xl font-black mb-8 neon-text text-center md:text-left uppercase tracking-tight">Settings</h2>

      <div className="space-y-6">
        {/* Language */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <span className="text-purple-400 font-black text-xs tracking-tighter">A/あ</span>
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">Language</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['English', 'Japanese', 'Spanish', 'Russian'].map(l => (
              <button 
                key={l}
                onClick={handleAction}
                className={`p-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${l === lang ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-secondary/5 text-secondary hover:bg-secondary/10'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="glass-card p-8 neon-border">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-purple-500/10 rounded-xl">
              <Sun className="text-purple-400" size={18} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-primary">Theme</h3>
          </div>
          <div className="flex gap-3">
            {['Light', 'Dark'].map(t => (
              <button 
                key={t}
                onClick={() => onThemeChange(t)}
                className={`flex-1 p-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${t === theme ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-secondary/5 text-secondary hover:bg-secondary/10'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-card p-8 border border-red-500/20 bg-red-500/5">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-2.5 bg-red-500/10 rounded-xl">
              <X className="text-red-500" size={18} />
            </div>
            <h3 className="font-black uppercase tracking-widest text-sm text-red-500">Danger Zone</h3>
          </div>
          <p className="text-xs text-secondary mb-6 font-medium leading-relaxed">Permanently delete all your data and account from Tunzok. This action is irreversible.</p>
          <button 
            onClick={handleDelete}
            className="w-full py-4 border border-red-500/30 text-red-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-500 hover:text-white transition-all active:scale-[0.98]"
          >
            Delete Account
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [theme, setTheme] = useState(() => localStorage.getItem('tunzok_theme') || 'Dark');
  const [user, setUser] = useState<{ name: string; avatar: string } | null>(() => {
    const saved = localStorage.getItem('tunzok_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (theme === 'Dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('tunzok_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('tunzok_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('tunzok_user');
    }
  }, [user]);

  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      const origin = event.origin;
      // Validate origin is from AI Studio preview or localhost
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      
      if (event.data?.type === 'GOOGLE_AUTH_SUCCESS' && event.data.user) {
        setUser(event.data.user);
        setActiveTab('profile');
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, []);

  const handleLogin = async () => {
    try {
      const response = await fetch('/api/auth/google/url');
      if (!response.ok) throw new Error('Failed to get auth URL');
      const { url } = await response.json();

      const width = 500;
      const height = 600;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const authWindow = window.open(
        url,
        'google_auth_popup',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!authWindow) {
        alert('Please allow popups for this site to connect your account.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to initiate Google Login. Please try again.');
    }
  };

  const handleDeleteAccount = () => {
    localStorage.clear();
    setUser(null);
    setActiveTab('home');
    window.location.reload();
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="min-h-screen relative pb-28 md:pb-0">
      <div className="neon-bg" />
      
      {/* Header */}
      <header className="pt-16 pb-12 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          {/* Detailed Logo inspired by user image */}
          <div className="w-24 h-24 relative mb-2">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]">
              <defs>
                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              {/* Outer Ring */}
              <circle cx="50" cy="50" r="48" fill="none" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.8" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#logoGrad)" strokeWidth="0.5" opacity="0.3" />
              
              {/* Pulse Line */}
              <path d="M5 50 L15 50 L20 40 L25 60 L30 50 L35 50" fill="none" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" />
              
              {/* Moon */}
              <path d="M75 20 A10 10 0 0 1 85 30 A8 8 0 1 0 75 20" fill="#d946ef" opacity="0.8" />
              
              {/* Stars */}
              <circle cx="80" cy="45" r="1" fill="white" opacity="0.6" />
              <circle cx="70" cy="55" r="0.8" fill="white" opacity="0.4" />
              <circle cx="85" cy="60" r="1.2" fill="white" opacity="0.7" />
              
              {/* Stylized T */}
              <path 
                d="M35 35 L75 35 L70 42 L58 42 L50 75 L42 75 L50 42 L35 42 Z" 
                fill="url(#logoGrad)" 
                stroke="white" 
                strokeWidth="0.5"
              />
            </svg>
          </div>
          <h1 className="text-5xl font-black tracking-tighter neon-text uppercase italic">
            TUNZOK
          </h1>
          <div className="h-1 w-12 bg-purple-600 rounded-full" />
        </motion.div>
      </header>

      {/* Navigation - Desktop */}
      <nav className="hidden md:flex justify-center mb-16">
        <div className="glass-card p-2 flex gap-2 neon-border">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`px-8 py-3 rounded-xl transition-all duration-300 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 ${
                activeTab === id 
                  ? 'bg-purple-600 text-white active-tab-shadow' 
                  : 'hover:bg-secondary/10 text-secondary'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl px-4">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && <HomeTab key="home" />}
          {activeTab === 'profile' && <ProfileTab key="profile" user={user} onLogin={handleLogin} onUpdateUser={setUser} />}
          {activeTab === 'community' && <CommunityTab key="community" />}
          {activeTab === 'settings' && <SettingsTab key="settings" theme={theme} onThemeChange={setTheme} onDeleteAccount={handleDeleteAccount} />}
        </AnimatePresence>
      </main>

      {/* Navigation - Mobile */}
      <nav className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] z-50">
        <div className="glass-card p-4 flex justify-around items-center neon-border">
          {tabs.map(({ id, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`p-4 rounded-2xl transition-all duration-300 relative ${
                activeTab === id 
                  ? 'bg-purple-600 text-white active-tab-shadow' 
                  : 'text-secondary'
              }`}
            >
              <Icon size={22} />
              {activeTab === id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
                />
              )}
            </button>
          ))}
        </div>
      </nav>
      {/* Footer */}
      <footer className="mt-20 py-12 px-4 border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-6 text-secondary/40">
            <Info size={14} />
            <p className="text-[10px] uppercase font-bold tracking-widest">Medical Disclaimer</p>
          </div>
          <p className="text-xs text-secondary/60 max-w-lg mb-8 leading-relaxed">
            This website is not a medical service. All information provided is for educational and tracking purposes only. Consult with a healthcare professional before starting any new fitness or wellness program.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary hover:text-purple-400 transition-colors cursor-not-allowed opacity-50">Privacy Policy</button>
            <button className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary hover:text-purple-400 transition-colors cursor-not-allowed opacity-50">Public Offer</button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary/30">Tunzok 2026</p>
            <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-purple-500/40">Made in Tunzok Team</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

