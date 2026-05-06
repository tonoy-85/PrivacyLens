
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Shield, Brain, Activity, Clock, LogIn, ChevronRight, ChevronLeft, Loader2, AlertTriangle, ShieldCheck, Heart, User, Info, Smartphone, Eye, Bell, Send, Lock, PieChart, BarChart } from 'lucide-react';
import { PieChart as RPieChart, Pie, Cell, ResponsiveContainer, BarChart as RBarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { calculateAddictionScore, calculatePrivacyRisk, generateStaticInsights } from './lib/analysisEngine';
import { getPersonalizedRecommendations } from './services/aiService';
import { UserInput, AddictionLevel, AnalysisResult } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const GlassCard = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl", className)}>
    {children}
  </div>
);

const Button = ({ children, onClick, className, variant = 'primary', disabled = false }: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  className?: string; 
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}) => {
  const variants = {
    primary: "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)]",
    secondary: "bg-white/10 hover:bg-white/20 text-white border border-white/10",
    ghost: "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white"
  };
  
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={cn("px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed", variants[variant], className)}
    >
      {children}
    </motion.button>
  );
};

// --- App Screens ---

export default function App() {
  const [screen, setScreen] = React.useState<'splash' | 'home' | 'input' | 'processing' | 'result' | 'dashboard'>('splash');
  const [step, setStep] = React.useState(1);
  const [input, setInput] = React.useState<UserInput>({
    age: '20',
    gender: 'Male',
    platform: 'Instagram',
    hours: '3–4 hours',
    purpose: 'Entertainment',
    postFrequency: 'Sometimes',
    awareness: 'Yes',
    readPolicy: 'Rarely',
    knowDataUse: 'Yes',
    settingsChanged: 'No',
    privacyConcern: 'Moderately concerned',
    privacyIssueFaced: 'No',
    appPermissions: 'Sometimes',
    stopDueToPrivacy: 'No',
    trustCompanies: 'No',
    dataSecurity: 'No',
    shareForFeatures: 'Sometimes',
    checkWakeUp: 'Often',
    dailyPosts: '0',
    eatingUsage: 'Sometimes',
    selfEsteemEffect: 'Neutral'
  });
  
  const [result, setResult] = React.useState<AnalysisResult | null>(null);

  React.useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => setScreen('home'), 2500);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  const handleStart = () => setScreen('input');
  
  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else handleAnalyze();
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleAnalyze = async () => {
    setScreen('processing');
    
    // Simulate complex model processing
    const { score: addictionScore, level: addictionLevel } = calculateAddictionScore(input);
    const privacyRiskScore = calculatePrivacyRisk(input);
    const insights = generateStaticInsights(input, addictionScore, privacyRiskScore);
    
    // Get AI Recommendations
    const recommendations = await getPersonalizedRecommendations(input, addictionScore, privacyRiskScore);

    setTimeout(() => {
      setResult({
        addictionScore,
        addictionLevel,
        privacyRiskScore,
        insights,
        recommendations
      });
      setScreen('result');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-purple-500/30 overflow-x-hidden">
      {/* Background Gradients */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_-20%,#3b0764,transparent)] pointer-events-none" />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_0%_100%,#1e1b4b,transparent)] pointer-events-none" />
      
      <AnimatePresence mode="wait">
        {screen === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="h-screen flex flex-col items-center justify-center gap-6"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: [0.5, 1.1, 1], rotate: 0 }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="w-32 h-32 bg-gradient-to-br from-purple-500 to-blue-500 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_50px_rgba(168,85,247,0.4)]"
            >
              <Eye className="w-16 h-16 text-white" strokeWidth={2.5} />
            </motion.div>
            <div className="text-center">
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-4xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400"
              >
                Privacy Lens
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 0.8 }}
                className="text-sm font-medium tracking-widest uppercase mt-2 text-purple-400"
              >
                Understand Your Digital Behavior
              </motion.p>
            </div>
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: 200 }}
               transition={{ delay: 1, duration: 1.5 }}
               className="h-1 bg-white/10 rounded-full overflow-hidden"
            >
               <motion.div 
                animate={{ x: [-200, 200] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-purple-500 to-transparent"
               />
            </motion.div>
          </motion.div>
        )}

        {screen === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, x: -50 }}
            className="max-w-4xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-widest mb-8"
            >
              <Brain className="w-4 h-4" /> Final Year Engineering Project
            </motion.div>
            
            <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/60">
              Are You Addicted to <br/>
              <span className="text-purple-500">Social Media?</span>
            </h1>
            
            <p className="text-xl text-slate-400 max-w-2xl mb-12 leading-relaxed">
              Unlock insights into your digital life. Our AI evaluates your behavioral patterns, addiction risks, and privacy exposure in seconds.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button onClick={handleStart} className="px-10 py-5 text-lg">
                Start Analysis <ChevronRight className="w-5 h-5" />
              </Button>
              <Button variant="secondary" onClick={() => setScreen('dashboard')} className="px-10 py-5 text-lg">
                View Global Stats
              </Button>
            </div>

            <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
              {[
                { icon: Smartphone, title: "Behavioral Analysis", desc: "Track how often and why you interact with your devices." },
                { icon: Shield, title: "Privacy Auditing", desc: "Evaluate how exposed your personal data is to platform algorithms." },
                { icon: Activity, title: "Mood Impact", desc: "Discover the correlation between usage time and self-esteem." }
              ].map((item, i) => (
                <GlassCard key={i} className="hover:border-purple-500/40 transition-colors">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </GlassCard>
              ))}
            </div>
          </motion.div>
        )}

        {screen === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="max-w-2xl mx-auto px-6 pt-20 pb-20"
          >
            <div className="mb-10">
              <div className="flex justify-between items-end mb-2">
                <h2 className="text-2xl font-bold tracking-tight">Step {step} of 4</h2>
                <span className="text-slate-500 text-sm">{Math.round((step/4)*100)}% Complete</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(step/4)*100}%` }}
                  className="h-full bg-gradient-to-r from-purple-600 to-blue-500"
                />
              </div>
            </div>

            <GlassCard className="mb-8">
              {step === 1 && (
                <div className="space-y-8">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <User className="w-4 h-4" /> Personal Profile
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm">Age</label>
                        <input 
                          type="number" 
                          value={input.age} 
                          onChange={e => setInput({...input, age: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm">Gender</label>
                        <select 
                          value={input.gender}
                          onChange={e => setInput({...input, gender: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 transition-colors"
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Non-binary</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <Smartphone className="w-4 h-4" /> Primary Platform
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {['Instagram', 'Facebook', 'TikTok', 'YouTube', 'X', 'WhatsApp'].map(p => (
                        <button
                          key={p}
                          onClick={() => setInput({...input, platform: p})}
                          className={cn(
                            "px-4 py-3 rounded-xl border text-sm font-medium transition-all",
                            input.platform === p ? "bg-purple-600/20 border-purple-500 text-white" : "bg-slate-900/50 border-white/5 text-slate-400 hover:border-white/20"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <Clock className="w-4 h-4" /> Usage Habits
                    </label>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm">Daily Usage Time</label>
                        <select 
                          value={input.hours}
                          onChange={e => setInput({...input, hours: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500"
                        >
                          <option>Less than 1 hour</option>
                          <option>1–2 hours</option>
                          <option>3–4 hours</option>
                          <option>More than 4 hours</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Do you check social media immediately after waking up?</label>
                        <div className="grid grid-cols-5 gap-2">
                          {['Always', 'Often', 'Sometimes', 'Rarely', 'Never'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, checkWakeUp: v})}
                              className={cn(
                                "py-2 rounded-lg border text-[10px] font-bold uppercase",
                                input.checkWakeUp === v ? "bg-blue-600/20 border-blue-500 text-white" : "bg-slate-900/50 border-white/5 text-slate-500"
                              )}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Do you use social media while eating?</label>
                        <div className="grid grid-cols-5 gap-2">
                          {['Always', 'Often', 'Sometimes', 'Rarely', 'Never'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, eatingUsage: v})}
                              className={cn(
                                "py-2 rounded-lg border text-[10px] font-bold uppercase",
                                input.eatingUsage === v ? "bg-blue-600/20 border-blue-500 text-white" : "bg-slate-900/50 border-white/5 text-slate-500"
                              )}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <Shield className="w-4 h-4" /> Privacy & Security
                    </label>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm">Do you read privacy policies before accepting?</label>
                        <select 
                          value={input.readPolicy}
                          onChange={e => setInput({...input, readPolicy: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500"
                        >
                          <option>Always</option>
                          <option>Sometimes</option>
                          <option>Rarely</option>
                          <option>Never</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Have you ever changed privacy settings?</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Yes', 'No', 'Not Sure'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, settingsChanged: v})}
                              className={cn(
                                "py-3 rounded-xl border text-sm font-medium",
                                input.settingsChanged === v ? "bg-purple-600/20 border-purple-500" : "bg-slate-900/50 border-white/5"
                              )}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Do you allow apps to access personal info easily?</label>
                        <select 
                          value={input.appPermissions}
                          onChange={e => setInput({...input, appPermissions: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500"
                        >
                          <option>Always</option>
                          <option>Sometimes</option>
                          <option>No</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <Heart className="w-4 h-4" /> Interaction & Impact
                    </label>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm">How often do you post personal content?</label>
                        <select 
                          value={input.postFrequency}
                          onChange={e => setInput({...input, postFrequency: e.target.value})}
                          className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500"
                        >
                          <option>Frequently</option>
                          <option>Sometimes</option>
                          <option>Rarely</option>
                          <option>Never</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Does social media affect your self-esteem?</label>
                        <div className="grid grid-cols-2 gap-2">
                          {['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, selfEsteemEffect: v})}
                              className={cn(
                                "py-3 rounded-xl border text-xs font-medium",
                                input.selfEsteemEffect === v ? "bg-blue-600/30 border-blue-500" : "bg-slate-900/50 border-white/5"
                              )}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </GlassCard>

            <div className="flex justify-between gap-4">
              <Button variant="secondary" onClick={handlePrev} disabled={step === 1} className="flex-1">
                <ChevronLeft className="w-5 h-5" /> Previous
              </Button>
              <Button onClick={handleNext} className="flex-[2]">
                {step === 4 ? "Complete Analysis" : "Next Step"} <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        )}

        {screen === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-screen flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="relative mb-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="w-48 h-48 border-4 border-purple-500/10 border-t-purple-500 rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="w-16 h-16 text-purple-500 animate-pulse" />
              </div>
            </div>
            
            <h2 className="text-3xl font-bold mb-4">Analyzing Your Digital Behavior</h2>
            <div className="max-w-md">
              <AnimatePresence mode="wait">
                <motion.p
                  key={Math.floor(Date.now() / 2000)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-slate-400 italic"
                >
                  {["Processing platform triggers...", "Evaluating privacy vulnerability...", "Calculating behavioral addiction markers...", "Generating AI-powered safety insights..."][Math.floor((Date.now() / 2000) % 4)]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {screen === 'result' && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto px-6 pt-24 pb-24"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-4xl font-bold">Analysis Results</h2>
              <Button variant="ghost" onClick={() => setScreen('home')}>
                Start Over
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
              <GlassCard className="flex flex-col items-center justify-center py-10 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 blur-3xl rounded-full" />
                <h3 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-6">Addiction Level</h3>
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="80" cy="80" r="70" className="stroke-white/5 fill-none" strokeWidth="12" />
                    <motion.circle 
                      cx="80" cy="80" r="70" 
                      className={cn("fill-none", result.addictionScore > 70 ? "stroke-red-500" : result.addictionScore > 40 ? "stroke-yellow-500" : "stroke-green-500")}
                      strokeWidth="12"
                      strokeDasharray={440}
                      initial={{ strokeDashoffset: 440 }}
                      animate={{ strokeDashoffset: 440 - (440 * result.addictionScore) / 100 }}
                      transition={{ duration: 2, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold">{result.addictionLevel}</span>
                    <span className="text-xs text-slate-500 mt-1">{result.addictionScore}% Score</span>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col items-center justify-center py-10 relative overflow-hidden">
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full" />
                <h3 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-6">Privacy Risk Score</h3>
                <div className="relative w-full h-40 flex flex-col items-center justify-center">
                   <div className="w-full bg-slate-900 h-4 rounded-full overflow-hidden border border-white/5 mt-4">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.privacyRiskScore}%` }}
                        transition={{ duration: 1.5 }}
                        className={cn("h-full", result.privacyRiskScore > 60 ? "bg-red-500" : result.privacyRiskScore > 30 ? "bg-orange-500" : "bg-green-500")}
                     />
                   </div>
                   <div className="mt-8 text-center">
                      <span className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        {result.privacyRiskScore}
                      </span>
                      <p className="text-xs text-slate-500 mt-2 uppercase tracking-widest">Digital Vulnerability Index</p>
                   </div>
                </div>
              </GlassCard>

              <GlassCard className="flex flex-col gap-4">
                <h3 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-4">Behavior Insights</h3>
                {result.insights.map((insight, i) => (
                  <div key={i} className="flex gap-3 items-start bg-white/5 p-3 rounded-xl border border-white/5">
                    <Info className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-300">{insight}</p>
                  </div>
                ))}
              </GlassCard>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                 <GlassCard className="h-full">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                       <Brain className="w-6 h-6 text-purple-500" /> AI Recommendations
                    </h3>
                    <div className="space-y-4">
                      {result.recommendations.map((rec, i) => (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          transition={{ delay: 0.7 + i * 0.1 }}
                          key={i} 
                          className="flex gap-4 items-center"
                        >
                          <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0 text-purple-400 font-bold text-xs ring-1 ring-purple-500/20">
                            {i+1}
                          </div>
                          <p className="text-slate-300 text-sm">{rec}</p>
                        </motion.div>
                      ))}
                    </div>
                 </GlassCard>
               </motion.div>

               <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                 <GlassCard className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-purple-500/30 h-full relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4">
                        <ShieldCheck className="w-20 h-20 text-white/5 group-hover:text-white/10 transition-colors" />
                    </div>
                    <h3 className="text-xl font-bold mb-6">Security Awareness</h3>
                    <div className="space-y-6">
                       <div>
                         <p className="font-bold text-sm text-white mb-2">Common Privacy Mistake</p>
                         <p className="text-slate-400 text-sm italic">"Accepting terms without reading enables platforms to track your offline activities."</p>
                       </div>
                       <ul className="space-y-3">
                          <li className="flex gap-2 text-xs text-green-400 bg-green-400/5 p-2 rounded-lg items-center">
                            <ShieldCheck className="w-4 h-4" /> Always check "Third-Party App Access"
                          </li>
                          <li className="flex gap-2 text-xs text-blue-400 bg-blue-400/5 p-2 rounded-lg items-center">
                            <ShieldCheck className="w-4 h-4" /> Disable "Interest-Based Ads"
                          </li>
                          <li className="flex gap-2 text-xs text-purple-400 bg-purple-400/5 p-2 rounded-lg items-center">
                            <ShieldCheck className="w-4 h-4" /> Use biometric locks for social apps
                          </li>
                       </ul>
                    </div>
                 </GlassCard>
               </motion.div>
            </div>
            
            <div className="mt-12 flex justify-center">
              <Button onClick={() => setScreen('dashboard')} variant="secondary" className="px-10">
                View Deep Analytics <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </motion.div>
        )}

        {screen === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-6xl mx-auto px-6 pt-24 pb-24"
          >
            <div className="flex justify-between items-center mb-12">
              <div>
                <h2 className="text-4xl font-bold tracking-tight">Digital Wellbeing Dashboard</h2>
                <p className="text-slate-500 mt-2">Aggregated anonymized behavior benchmarks based on sample research data.</p>
              </div>
              <Button variant="ghost" onClick={() => setScreen('home')}>
                Back Home
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
               {[
                 { label: "Avg Usage", value: "4.2h", icon: Clock },
                 { label: "Addiction Rate", value: "68%", icon: Activity },
                 { label: "Privacy Issues", value: "24%", icon: AlertTriangle },
                 { label: "Self-Esteem Impact", value: "42%", icon: Heart }
               ].map((stat, i) => (
                 <GlassCard key={i} className="flex flex-col items-center justify-center p-8">
                    <stat.icon className="w-8 h-8 text-purple-500 mb-4" />
                    <span className="text-3xl font-black">{stat.value}</span>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-1">{stat.label}</span>
                 </GlassCard>
               ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard className="h-[400px]">
                <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                  <BarChart className="w-5 h-5 text-blue-500" /> Usage Time vs Risk levels
                </h3>
                <ResponsiveContainer width="100%" height="80%">
                  <RBarChart data={[
                    { time: '1-2h', risk: 20, addiction: 15 },
                    { time: '3-4h', risk: 45, addiction: 50 },
                    { time: '4h+', risk: 85, addiction: 92 },
                  ]}>
                    <XAxis dataKey="time" stroke="#475569" fontSize={12} />
                    <YAxis stroke="#475569" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                    <Legend />
                    <Bar dataKey="risk" name="Privacy Risk %" fill="#3b82f6" radius={[4,4,0,0]} />
                    <Bar dataKey="addiction" name="Addiction %" fill="#8b5cf6" radius={[4,4,0,0]} />
                  </RBarChart>
                </ResponsiveContainer>
              </GlassCard>

              <GlassCard className="h-[400px]">
                <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-500" /> Common Privacy Mistakes
                </h3>
                <ResponsiveContainer width="100%" height="80%">
                  <RPieChart>
                    <Pie
                      data={[
                        { name: 'Policy Ignorance', value: 45 },
                        { name: 'Excessive Posting', value: 25 },
                        { name: 'Permissive Access', value: 20 },
                        { name: 'No 2FA', value: 10 },
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[0,1,2,3].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#8b5cf6', '#3b82f6', '#ec4899', '#f59e0b'][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                    <Legend />
                  </RPieChart>
                </ResponsiveContainer>
              </GlassCard>
            </div>
            
            <div className="mt-12">
               <h3 className="text-2xl font-bold mb-6">Privacy Awareness Deep-Dive</h3>
               <div className="space-y-4">
                  {[
                    { q: "How do platforms use my 'Offline Activity'?", a: "Even when not using the app, background tracking and cookies collect data on your location, shopping habits, and health metrics to build a complete consumer profile." },
                    { q: "Why is self-esteem affected by 'Likes'?", a: "The brain processes social validation similarly to chemical rewards. Intermittent reinforcement cycles (receiving likes at random times) build addiction patterns similar to gambling." }
                  ].map((faq, i) => (
                    <GlassCard key={i}>
                       <p className="font-bold text-purple-400 mb-2">{faq.q}</p>
                       <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                    </GlassCard>
                  ))}
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      {screen !== 'splash' && (
        <footer className={cn("py-10 text-center opacity-40 text-xs tracking-widest uppercase transition-opacity", screen === 'processing' ? 'opacity-0' : 'opacity-40')}>
          &copy; 2026 Privacy Lens &bull; AI-Powered Behavioral Analytics Studio
        </footer>
      )}
    </div>
  );
}
