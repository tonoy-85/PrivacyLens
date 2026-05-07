
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Shield, Brain, Activity, Clock, LogIn, ChevronRight, ChevronLeft, Loader2, AlertTriangle, ShieldCheck, Heart, User, Info, Smartphone, Eye, Bell, Send, Lock, PieChart, BarChart, Sun, Moon, Search, MessageSquare, Download } from 'lucide-react';
import { PieChart as RPieChart, Pie, Cell, ResponsiveContainer, BarChart as RBarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { calculateAddictionScore, calculatePrivacyRisk, generateStaticInsights } from './lib/analysisEngine';
import { getPersonalizedRecommendations } from './services/aiService';
import { UserInput, AddictionLevel, AnalysisResult } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Theme Context ---
const ThemeContext = React.createContext({ 
  isDarkMode: true, 
  toggleTheme: () => {},
  colors: { primary: '#9333ea', accent: '#2563eb' },
  updateColors: (primary: string, accent: string) => {}
});

// --- Components ---

const GlassCard = ({ children, className }: React.PropsWithChildren<{ className?: string }>) => {
  const { isDarkMode } = React.useContext(ThemeContext);
  return (
    <div className={cn(
      "backdrop-blur-xl border rounded-2xl p-6 shadow-2xl transition-all duration-300",
      isDarkMode 
        ? "bg-white/5 border-white/10 text-slate-50 shadow-black/40" 
        : "bg-white/70 border-slate-200 text-slate-900 shadow-slate-200/50",
      className
    )}>
      {children}
    </div>
  );
};

const Button = ({ children, onClick, className, variant = 'primary', disabled = false }: React.PropsWithChildren<{ 
  onClick?: () => void; 
  className?: string; 
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}>) => {
  const { isDarkMode } = React.useContext(ThemeContext);
  const variants = {
    primary: "bg-gradient-to-r from-primary to-accent text-white shadow-[0_0_20px_rgba(var(--primary-rgb,147,51,234),0.3)] transition-all",
    secondary: isDarkMode 
      ? "bg-white/10 hover:bg-white/20 text-white border border-white/10" 
      : "bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200",
    ghost: isDarkMode 
      ? "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white" 
      : "bg-transparent hover:bg-slate-100 text-slate-500 hover:text-slate-900"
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

const Input = ({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) => {
  const { isDarkMode } = React.useContext(ThemeContext);
  return (
    <input 
      {...props}
      className={cn(
        "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all",
        isDarkMode ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-900",
        props.className
      )}
    />
  );
};

const Select = ({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => {
  const { isDarkMode } = React.useContext(ThemeContext);
  return (
    <select 
      {...props}
      className={cn(
        "w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all cursor-pointer",
        isDarkMode ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-900",
        props.className
      )}
    >
      {children}
    </select>
  );
};

// --- App Screens ---

export default function App() {
  const [screen, setScreen] = React.useState<'splash' | 'home' | 'input' | 'processing' | 'result' | 'dashboard' | 'settings' | 'login' | 'register' | 'feedback'>('splash');
  const [user, setUser] = React.useState<{ name: string; email: string } | null>(() => {
    const saved = localStorage.getItem('privacy-lens-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [step, setStep] = React.useState(1);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  // Notification Preferences State
  const [notifications, setNotifications] = React.useState({
    addictionAlerts: true,
    privacyReports: true,
    platformNews: false,
    securityTips: true
  });

  const [dashboardSearch, setDashboardSearch] = React.useState('');
  
  // Custom Colors State
  const [colors, setColors] = React.useState(() => {
    const saved = localStorage.getItem('theme-colors');
    return saved ? JSON.parse(saved) : { primary: '#9333ea', accent: '#2563eb' };
  });

  React.useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  React.useEffect(() => {
    localStorage.setItem('theme-colors', JSON.stringify(colors));
    document.documentElement.style.setProperty('--primary-color', colors.primary);
    document.documentElement.style.setProperty('--accent-color', colors.accent);
  }, [colors]);

  React.useEffect(() => {
    if (user) {
      localStorage.setItem('privacy-lens-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('privacy-lens-user');
    }
  }, [user]);

  // Auth Guard: Redirect to login if user is not authenticated and trying to access protected screens
  React.useEffect(() => {
    const protectedScreens = ['home', 'input', 'processing', 'result', 'dashboard', 'settings'];
    if (!user && protectedScreens.includes(screen)) {
      setScreen('login');
    }
  }, [screen, user]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  const updateColors = (primary: string, accent: string) => setColors({ primary, accent });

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
      const timer = setTimeout(() => {
        if (user) {
          setScreen('home');
        } else {
          setScreen('login');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [screen, user]);

  const handleStart = () => setScreen('input');

  const handleExportData = () => {
    const exportContent = {
      user: user,
      settings: { isDarkMode, colors },
      timestamp: new Date().toISOString(),
      appName: 'PrivacyLens Research Portal'
    };
    const blob = new Blob([JSON.stringify(exportContent, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `privacy-lens-export-${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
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
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors, updateColors }}>
      <div className={cn(
        "min-h-screen font-sans selection:bg-primary/30 overflow-x-hidden transition-colors duration-300",
        isDarkMode ? "bg-slate-950 text-slate-50" : "bg-slate-50 text-slate-900"
      )}>
      {/* Background Gradients */}
      <div className={cn(
        "fixed inset-0 -z-10 pointer-events-none transition-opacity duration-1000",
        isDarkMode 
          ? "bg-[radial-gradient(circle_at_50%_-20%,#3b0764,transparent)] opacity-100" 
          : "bg-[radial-gradient(circle_at_50%_-20%,#e0e7ff,transparent)] opacity-100"
      )} />
      <div className={cn(
        "fixed inset-0 -z-10 pointer-events-none transition-opacity duration-1000",
        isDarkMode 
          ? "bg-[radial-gradient(circle_at_0%_100%,#1e1b4b,transparent)] opacity-100" 
          : "bg-[radial-gradient(circle_at_0%_100%,#f0f9ff,transparent)] opacity-100"
      )} />

      {/* Theme & Settings Toggle Buttons */}
      {screen !== 'splash' && (
        <div className="fixed top-6 right-6 z-50 flex gap-2">
          {user ? (
            <Button 
              variant="secondary" 
              onClick={() => setScreen('settings')} 
              className="px-4 py-3 rounded-full flex items-center gap-2"
            >
              <User className="w-5 h-5" />
              <span className="hidden md:block text-sm font-medium">{user.name.split(' ')[0]}</span>
            </Button>
          ) : (
            <Button 
              variant="secondary" 
              onClick={() => setScreen('login')} 
              className="px-4 py-3 rounded-full flex items-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              <span className="hidden md:block text-sm font-medium">Log In</span>
            </Button>
          )}
          <Button 
            variant="secondary" 
            onClick={() => setScreen('feedback')} 
            className="w-12 h-12 p-0 rounded-full"
            title="Send Feedback"
          >
            <MessageSquare className="w-5 h-5" />
          </Button>
          <Button 
            variant="secondary" 
            onClick={toggleTheme} 
            className="w-12 h-12 p-0 rounded-full"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </Button>
        </div>
      )}
      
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
              className="w-32 h-32 bg-gradient-to-br from-primary to-accent rounded-[2.5rem] flex items-center justify-center shadow-[0_0_50px_var(--primary-color)] shadow-primary/40"
            >
              <Eye className="w-16 h-16 text-white" strokeWidth={2.5} />
            </motion.div>
            <div className="text-center">
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className={cn(
                  "text-4xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r transition-all duration-300",
                  isDarkMode ? "from-white to-slate-400" : "from-slate-900 to-slate-600"
                )}
              >
                Privacy Lens
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 0.8 }}
                className="text-sm font-medium tracking-widest uppercase mt-2 text-primary"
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
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-primary to-transparent"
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
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest mb-8"
            >
              <Brain className="w-4 h-4" /> Final Year Engineering Project
            </motion.div>
            
            <h1 className={cn(
              "text-6xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b transition-all duration-300",
              isDarkMode ? "from-white via-white to-white/60" : "from-slate-900 via-slate-800 to-slate-900/60"
            )}>
              Are You Addicted to <br/>
              <span className="text-primary">Social Media?</span>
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
                <GlassCard key={i} className="hover:border-primary/40 transition-colors">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </GlassCard>
              ))}
            </div>

            <div className="mt-32 w-full text-left">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">Wellbeing Feed</h2>
                  <p className="text-slate-500 mt-1">Real-time insights from our digital health community.</p>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live Updates
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    user: "Alex.Wellness",
                    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
                    content: "Just finished a 48-hour digital detox. The clarity is unbelievable. Remember: silence is the best notification. #DigitalWellbeing #MentalHealth",
                    image: "https://images.unsplash.com/photo-1499209974431-9dac3adaf471?w=800&h=400&fit=crop",
                    time: "2h ago",
                    likes: "2.4k"
                  },
                  {
                    user: "PrivacyForce",
                    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
                    content: "PSA: Double-check your app permissions today! Most apps don't need access to your microphone or contacts. Take back your data. 🛡️",
                    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=400&fit=crop",
                    time: "5h ago",
                    likes: "1.8k"
                  }
                ].map((post, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2 }}
                  >
                    <GlassCard className="p-0 overflow-hidden flex flex-col h-full border-white/5 hover:border-primary/20 group">
                      <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img src={post.avatar} alt={post.user} className="w-10 h-10 rounded-full border border-white/10" referrerPolicy="no-referrer" />
                          <div>
                            <p className="font-bold text-sm">{post.user}</p>
                            <p className="text-[10px] text-slate-500 font-medium">{post.time}</p>
                          </div>
                        </div>
                        <Button variant="ghost" className="p-2 min-h-0 h-auto">
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="px-5 pb-4">
                        <p className="text-sm text-slate-300 leading-relaxed mb-4">{post.content}</p>
                      </div>
                      <div className="relative aspect-video w-full mt-auto overflow-hidden">
                        <img 
                          src={post.image} 
                          alt="Post content" 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-5 flex items-center gap-4 text-xs font-bold">
                          <span className="flex items-center gap-1.5 text-white/90">
                            <Heart className="w-4 h-4 text-pink-500 fill-pink-500" /> {post.likes}
                          </span>
                          <span className="flex items-center gap-1.5 text-white/90">
                            <Brain className="w-4 h-4 text-primary" /> 128 Shares
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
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
                  className="h-full bg-gradient-to-r from-primary to-accent"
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
                        <Input 
                          type="number" 
                          value={input.age} 
                          onChange={e => setInput({...input, age: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm">Gender</label>
                        <Select 
                          value={input.gender}
                          onChange={e => setInput({...input, gender: e.target.value})}
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Non-binary</option>
                          <option>Prefer not to say</option>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm">Primary purpose of using social media?</label>
                    <Select 
                      value={input.purpose}
                      onChange={e => setInput({...input, purpose: e.target.value})}
                    >
                      <option>Entertainment</option>
                      <option>Communication</option>
                      <option>Education</option>
                      <option>News & Information</option>
                      <option>Business/Work</option>
                    </Select>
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
                            input.platform === p 
                              ? "bg-purple-600/20 border-purple-500 text-purple-400" 
                              : isDarkMode 
                                ? "bg-slate-900/50 border-white/5 text-slate-400 hover:border-white/20" 
                                : "bg-slate-100 border-slate-200 text-slate-500 hover:border-slate-300"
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
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Daily Usage Time</label>
                          <Select 
                            value={input.hours}
                            onChange={e => setInput({...input, hours: e.target.value})}
                          >
                            <option>Less than 1 hour</option>
                            <option>1–2 hours</option>
                            <option>3–4 hours</option>
                            <option>More than 4 hours</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Daily Post Count</label>
                          <Select 
                            value={input.dailyPosts}
                            onChange={e => setInput({...input, dailyPosts: e.target.value})}
                          >
                            <option>0</option>
                            <option>1–2</option>
                            <option>3–5</option>
                            <option>More than 5</option>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Do you check social media immediately after waking up?</label>
                        <div className="grid grid-cols-5 gap-2">
                          {['Always', 'Often', 'Sometimes', 'Rarely', 'Never'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, checkWakeUp: v})}
                              className={cn(
                                "py-2 rounded-lg border text-[10px] font-bold uppercase transition-all",
                                input.checkWakeUp === v 
                                  ? "bg-blue-600/20 border-blue-500 text-blue-400" 
                                  : isDarkMode 
                                    ? "bg-slate-900/50 border-white/5 text-slate-500" 
                                    : "bg-slate-100 border-slate-200 text-slate-400"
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
                                "py-2 rounded-lg border text-[10px] font-bold uppercase transition-all",
                                input.eatingUsage === v 
                                  ? "bg-blue-600/20 border-blue-500 text-blue-400" 
                                  : isDarkMode 
                                    ? "bg-slate-900/50 border-white/5 text-slate-500" 
                                    : "bg-slate-100 border-slate-200 text-slate-400"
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
                      <Shield className="w-4 h-4" /> Privacy Awareness
                    </label>
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Data Collection Awareness</label>
                          <Select 
                            value={input.awareness}
                            onChange={e => setInput({...input, awareness: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Somewhat</option>
                            <option>Maybe</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Policy Reading Habits</label>
                          <Select 
                            value={input.readPolicy}
                            onChange={e => setInput({...input, readPolicy: e.target.value})}
                          >
                            <option>Always</option>
                            <option>Sometimes</option>
                            <option>Rarely</option>
                            <option>Never</option>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Know How Data is Used?</label>
                          <Select 
                            value={input.knowDataUse}
                            onChange={e => setInput({...input, knowDataUse: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Partially</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Privacy Concern Level</label>
                          <Select 
                            value={input.privacyConcern}
                            onChange={e => setInput({...input, privacyConcern: e.target.value})}
                          >
                            <option>Very concerned</option>
                            <option>Moderately concerned</option>
                            <option>Slightly concerned</option>
                            <option>Not concerned</option>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Trust Tech Companies?</label>
                          <Select 
                            value={input.trustCompanies}
                            onChange={e => setInput({...input, trustCompanies: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Somewhat</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Is Your Data Secure?</label>
                          <Select 
                            value={input.dataSecurity}
                            onChange={e => setInput({...input, dataSecurity: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Not Sure</option>
                            <option>Sometimes</option>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">App Permissions Access</label>
                        <Select 
                          value={input.appPermissions}
                          onChange={e => setInput({...input, appPermissions: e.target.value})}
                        >
                          <option>Always</option>
                          <option>Sometimes</option>
                          <option>No</option>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      <Heart className="w-4 h-4" /> Behavioral Impact
                    </label>
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Posting Frequency</label>
                          <Select 
                            value={input.postFrequency}
                            onChange={e => setInput({...input, postFrequency: e.target.value})}
                          >
                            <option>Frequently</option>
                            <option>Sometimes</option>
                            <option>Rarely</option>
                            <option>Never</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Faced Privacy Issue?</label>
                          <Select 
                            value={input.privacyIssueFaced}
                            onChange={e => setInput({...input, privacyIssueFaced: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Not Sure</option>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm">Stop due to Privacy?</label>
                          <Select 
                            value={input.stopDueToPrivacy}
                            onChange={e => setInput({...input, stopDueToPrivacy: e.target.value})}
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Maybe</option>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm">Share for Features?</label>
                          <Select 
                            value={input.shareForFeatures}
                            onChange={e => setInput({...input, shareForFeatures: e.target.value})}
                          >
                            <option>Always</option>
                            <option>Sometimes</option>
                            <option>No</option>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm">Does social media affect your self-esteem?</label>
                        <div className="grid grid-cols-2 gap-2">
                          {['Strongly Agree', 'Agree', 'Neutral', 'Disagree', 'Strongly Disagree'].map(v => (
                            <button
                              key={v}
                              onClick={() => setInput({...input, selfEsteemEffect: v})}
                              className={cn(
                                "py-3 rounded-xl border text-xs font-medium transition-all",
                                input.selfEsteemEffect === v 
                                  ? "bg-accent/30 border-accent text-accent" 
                                  : isDarkMode 
                                    ? "bg-slate-900/50 border-white/5 text-slate-400" 
                                    : "bg-slate-100 border-slate-200 text-slate-500"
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
                   <div className={cn(
                     "w-full h-4 rounded-full overflow-hidden border mt-4 transition-all",
                     isDarkMode ? "bg-slate-900 border-white/5" : "bg-slate-200 border-slate-300"
                   )}>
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
                       <Brain className="w-6 h-6 text-primary" /> AI Recommendations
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
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-xs ring-1 ring-primary/20">
                            {i+1}
                          </div>
                          <p className="text-slate-300 text-sm">{rec}</p>
                        </motion.div>
                      ))}
                    </div>
                 </GlassCard>
               </motion.div>

               <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                 <GlassCard className={cn(
                   "h-full relative overflow-hidden group transition-all duration-300",
                   isDarkMode 
                     ? "bg-gradient-to-br from-accent/20 to-primary/20 border-primary/30" 
                     : "bg-gradient-to-br from-blue-50 to-purple-50 border-purple-200"
                 )}>
                    <div className="absolute top-0 right-0 p-4">
                        <ShieldCheck className={cn(
                          "w-20 h-20 transition-colors",
                          isDarkMode ? "text-white/5 group-hover:text-white/10" : "text-slate-900/5 group-hover:text-slate-900/10"
                        )} />
                    </div>
                    <h3 className="text-xl font-bold mb-6">Security Awareness</h3>
                    <div className="space-y-6">
                       <div>
                         <p className={cn("font-bold text-sm mb-2", isDarkMode ? "text-white" : "text-slate-900")}>Common Privacy Mistake</p>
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
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
              <div>
                <h2 className="text-4xl font-bold tracking-tight">Digital Wellbeing Dashboard</h2>
                <p className="text-slate-500 mt-2">Aggregated anonymized behavior benchmarks based on sample research data.</p>
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input 
                    placeholder="Search insights..." 
                    className="pl-11" 
                    value={dashboardSearch}
                    onChange={(e) => setDashboardSearch(e.target.value)}
                  />
                </div>
                <Button variant="ghost" onClick={() => setScreen('home')}>
                  Back Home
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
               {[
                 { label: "Avg Usage", value: "4.2h", icon: Clock },
                 { label: "Addiction Rate", value: "68%", icon: Activity },
                 { label: "Privacy Issues", value: "24%", icon: AlertTriangle },
                 { label: "Self-Esteem Impact", value: "42%", icon: Heart }
               ].filter(stat => 
                  stat.label.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                  stat.value.toLowerCase().includes(dashboardSearch.toLowerCase())
               ).map((stat, i) => (
                 <GlassCard key={i} className="flex flex-col items-center justify-center p-8">
                    <stat.icon className="w-8 h-8 text-purple-500 mb-4" />
                    <span className="text-3xl font-black">{stat.value}</span>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-1">{stat.label}</span>
                 </GlassCard>
               ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {"Usage Time vs Risk levels".toLowerCase().includes(dashboardSearch.toLowerCase()) && (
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
                      <Tooltip contentStyle={{ 
                        backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc', 
                        border: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
                        color: isDarkMode ? '#f8fafc' : '#0f172a'
                      }} />
                      <Legend />
                      <Bar dataKey="risk" name="Privacy Risk %" fill="#3b82f6" radius={[4,4,0,0]} />
                      <Bar dataKey="addiction" name="Addiction %" fill="#8b5cf6" radius={[4,4,0,0]} />
                    </RBarChart>
                  </ResponsiveContainer>
                </GlassCard>
              )}

              {"Common Privacy Mistakes".toLowerCase().includes(dashboardSearch.toLowerCase()) && (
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
                      <Tooltip contentStyle={{ 
                        backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc', 
                        border: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`,
                        color: isDarkMode ? '#f8fafc' : '#0f172a'
                      }} />
                      <Legend />
                    </RPieChart>
                  </ResponsiveContainer>
                </GlassCard>
              )}
            </div>
            
            <div className="mt-12">
               <h3 className="text-2xl font-bold mb-6">Privacy Awareness Deep-Dive</h3>
               <div className="space-y-4">
                  {[
                    { q: "How do platforms use my 'Offline Activity'?", a: "Even when not using the app, background tracking and cookies collect data on your location, shopping habits, and health metrics to build a complete consumer profile." },
                    { q: "Why is self-esteem affected by 'Likes'?", a: "The brain processes social validation similarly to chemical rewards. Intermittent reinforcement cycles (receiving likes at random times) build addiction patterns similar to gambling." }
                  ].filter(faq => 
                    faq.q.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                    faq.a.toLowerCase().includes(dashboardSearch.toLowerCase())
                  ).map((faq, i) => (
                    <GlassCard key={i}>
                       <p className="font-bold text-purple-400 mb-2">{faq.q}</p>
                       <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                    </GlassCard>
                  ))}
               </div>
            </div>
          </motion.div>
        )}

        {screen === 'settings' && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-2xl mx-auto px-6 pt-32 pb-24"
          >
            <div className="mb-12">
              <h2 className="text-4xl font-bold tracking-tight mb-2">Settings</h2>
              <p className="text-slate-500">Customize your Privacy Lens experience and notification preferences.</p>
            </div>

            <GlassCard className="space-y-8">
              <div>
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-purple-500" /> Notification Preferences
                </h3>
                
                <div className="space-y-6">
                  {[
                    { id: 'addictionAlerts', label: 'Addiction Risk Alerts', desc: 'Get notified when your behavioral patterns suggest high digital dependence.', icon: AlertTriangle },
                    { id: 'privacyReports', label: 'Weekly Privacy Reports', desc: 'Receive a summary of your digital vulnerability trends.', icon: Shield },
                    { id: 'securityTips', label: 'Real-time Security Tips', desc: 'Proactive advice based on platform updates and data leaks.', icon: Lock },
                    { id: 'platformNews', label: 'Platform Policy Updates', desc: 'Alerts when your most used apps change their data usage terms.', icon: Info }
                  ].map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors group">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                          <item.icon className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <p className="font-bold text-sm mb-1">{item.label}</p>
                          <p className="text-xs text-slate-500 leading-relaxed max-w-sm">{item.desc}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setNotifications({...notifications, [item.id]: !notifications[item.id as keyof typeof notifications]})}
                        className={cn(
                          "w-12 h-6 rounded-full relative transition-colors duration-300",
                          notifications[item.id as keyof typeof notifications] ? "bg-purple-600" : "bg-slate-800"
                        )}
                      >
                        <motion.div 
                          animate={{ x: notifications[item.id as keyof typeof notifications] ? 26 : 2 }}
                          className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-lg"
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-blue-500" /> Device Integration
                </h3>
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Background Analysis</p>
                      <p className="text-[10px] text-blue-400/60 font-semibold tracking-wider uppercase">Beta Feature</p>
                    </div>
                  </div>
                  <Button variant="secondary" className="text-xs py-1.5 px-3">Connect Device</Button>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Sun className="w-5 h-5 text-yellow-500" /> Appearance & Branding
                </h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Primary Color</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="color" 
                          value={colors.primary} 
                          onChange={(e) => updateColors(e.target.value, colors.accent)}
                          className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-none appearance-none"
                        />
                        <Input 
                          value={colors.primary} 
                          onChange={(e) => updateColors(e.target.value, colors.accent)}
                          className="text-xs font-mono py-2"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Accent Color</label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="color" 
                          value={colors.accent} 
                          onChange={(e) => updateColors(colors.primary, e.target.value)}
                          className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-none appearance-none"
                        />
                        <Input 
                          value={colors.accent} 
                          onChange={(e) => updateColors(colors.primary, e.target.value)}
                          className="text-xs font-mono py-2"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { p: '#9333ea', a: '#2563eb', name: 'Default' },
                      { p: '#059669', a: '#0891b2', name: 'Emerald' },
                      { p: '#e11d48', a: '#ea580c', name: 'Sunset' },
                      { p: '#4f46e5', a: '#7c3aed', name: 'Indigo' },
                      { p: '#0ea5e9', a: '#6366f1', name: 'Ocean' }
                    ].map(preset => (
                      <button
                        key={preset.name}
                        onClick={() => updateColors(preset.p, preset.a)}
                        className="px-3 py-1.5 rounded-lg border border-white/10 text-[10px] font-bold uppercase hover:bg-white/5 transition-colors theme-transition flex items-center gap-2"
                      >
                        <div className="flex gap-1">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: preset.p }} />
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: preset.a }} />
                        </div>
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Download className="w-5 h-5 text-emerald-500" /> Data Portability
                </h3>
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-6">
                  <p className="text-sm text-slate-400 mb-4">
                    As part of our commitment to data transparency, you can export all your 
                    input data and generated research insights in machine-readable format.
                  </p>
                  <Button variant="secondary" className="w-full gap-2" onClick={handleExportData}>
                    <Download className="w-4 h-4" /> Export Research Data (.json)
                  </Button>
                </div>
              </div>
            </GlassCard>

            <div className="mt-8 flex flex-col items-center gap-4">
              <Button onClick={() => setScreen('home')} variant="ghost">
                Back to Home
              </Button>
              {user && (
                <button 
                  onClick={() => { setUser(null); setScreen('home'); }}
                  className="text-red-500 text-sm font-medium hover:underline flex items-center gap-2"
                >
                  <LogIn className="rotate-180 w-4 h-4" /> Log Out
                </button>
              )}
            </div>
          </motion.div>
        )}

        {screen === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="min-h-screen flex items-center justify-center p-6"
          >
            <GlassCard className="w-full max-w-md p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary/20">
                  <Shield className="text-white w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold">Welcome Back</h2>
                <p className="text-slate-500 text-sm mt-1">Sign in to track your privacy health over time</p>
              </div>

              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                // Simulation login
                setUser({ name: 'Guest Researcher', email: 'guest@example.com' });
                setScreen('home');
              }}>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
                  <Input type="email" placeholder="name@example.com" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
                  <Input type="password" placeholder="••••••••" required />
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded bg-slate-800 border-white/10" />
                    <span className="text-xs text-slate-500">Remember me</span>
                  </label>
                  <button type="button" className="text-xs text-primary hover:underline">Forgot password?</button>
                </div>

                <Button className="w-full py-4 text-lg" onClick={() => {
                  // Simulation login with persistence
                  const userData = { name: 'Guest Researcher', email: 'guest@example.com' };
                  setUser(userData);
                  setScreen('home');
                }}>Sign In</Button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-sm text-slate-500">Don't have an account?</p>
                <button 
                  onClick={() => setScreen('register')}
                  className="mt-2 text-primary font-bold hover:underline"
                >
                  Create Research Account
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <Button variant="ghost" className="w-full" onClick={() => setScreen('splash')}>
                  Return to Welcome
                </Button>
              </div>
            </GlassCard>
          </motion.div>
        )}
        {screen === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="min-h-screen flex items-center justify-center p-6"
          >
            <GlassCard className="w-full max-w-md p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-accent/20">
                  <Brain className="text-white w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold">Join the Study</h2>
                <p className="text-slate-500 text-sm mt-1">Create an account to participate in our digital wellbeing research</p>
              </div>

              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                // Simulation registration
                setUser({ name: 'Researcher Alpha', email: 'alpha@example.com' });
                setScreen('home');
              }}>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Full Name</label>
                  <Input type="text" placeholder="John Doe" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
                  <Input type="email" placeholder="name@example.com" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
                  <Input type="password" placeholder="••••••••" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
                  <Input type="password" placeholder="••••••••" required />
                </div>
                
                <div className="py-2">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" className="mt-1 rounded bg-slate-800 border-white/10" required />
                    <span className="text-[10px] text-slate-500 leading-tight">
                      I agree to the <button type="button" className="text-primary hover:underline">Privacy Policy</button> and consent to my anonymized data being used for academic research.
                    </span>
                  </label>
                </div>

                <Button className="w-full py-4 text-lg" onClick={() => {
                  // Simulation registration with persistence
                  const userData = { name: 'Researcher Alpha', email: 'alpha@example.com' };
                  setUser(userData);
                  setScreen('home');
                }}>Create Account</Button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-sm text-slate-500">Already have an account?</p>
                <button 
                  onClick={() => setScreen('login')}
                  className="mt-2 text-primary font-bold hover:underline"
                >
                  Log In Instead
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
        {screen === 'feedback' && (
          <motion.div
            key="feedback"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="min-h-screen flex items-center justify-center p-6"
          >
            <GlassCard className="w-full max-w-xl p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-primary" /> User Feedback
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">Help us improve the research tool</p>
                </div>
                <Button variant="ghost" onClick={() => setScreen('home')} className="w-10 h-10 p-0 rounded-full">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </div>

              <form className="space-y-6" onSubmit={(e) => {
                e.preventDefault();
                alert('Feedback submitted! Thank you for helping our research.');
                setScreen('home');
              }}>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Feedback Type</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['Bug Report', 'Feature Request', 'General Comment'].map(type => (
                      <button
                        key={type}
                        type="button"
                        className="py-3 px-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-[10px] font-bold uppercase transition-all focus:ring-2 focus:ring-primary/40 focus:border-primary"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Message</label>
                  <textarea 
                    className={cn(
                      "w-full min-h-[150px] border rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all",
                      isDarkMode ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    )}
                    placeholder="Tell us what you encountered or what you'd like to see..."
                    required
                  />
                </div>

                {user && (
                  <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Posting as</p>
                      <p className="text-sm font-bold">{user.name}</p>
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  <Button className="w-full py-4 text-lg gap-2">
                    <Send className="w-5 h-5" /> Submit Feedback
                  </Button>
                </div>
              </form>
            </GlassCard>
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
    </ThemeContext.Provider>
  );
}
