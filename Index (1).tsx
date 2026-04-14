import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import { FlaskConical, BarChart3, Brain, BookOpen, LineChart, Zap, History, Beaker, Calculator, SlidersHorizontal, BarChart2, DollarSign, Sparkles, ArrowDown, ChevronRight, ChevronDown, Menu, X, LayoutGrid, Sun, Moon } from 'lucide-react';
import HeroLanding from '@/components/HeroLanding';
import { DEFAULT_INGREDIENTS, DEFAULT_SENSORY, calculateMetrics, calculateQualityScore, generateDiagnostics } from '@/lib/chocolate-calculations';
import type { Ingredient, SensoryData } from '@/lib/chocolate-calculations';
import FormulationModule from '@/components/FormulationModule';
import SensoryModule from '@/components/SensoryModule';
import DiagnosticsModule from '@/components/DiagnosticsModule';
import VisualizationModule from '@/components/VisualizationModule';
import PredictiveModule from '@/components/PredictiveModule';
import HistoryModule from '@/components/HistoryModule';
import DOEModule from '@/components/DOEModule';
import StatisticsModule from '@/components/StatisticsModule';
import ProfilerModule from '@/components/ProfilerModule';
import DistributionModule from '@/components/DistributionModule';
import EconomicModule from '@/components/EconomicModule';

const TABS = [
  { id: 'formulation', label: 'Formulation', icon: FlaskConical, desc: 'Composition & Ingrédients' },
  { id: 'sensory', label: 'Sensoriel', icon: BarChart3, desc: 'Évaluation Sensorielle' },
  { id: 'doe', label: 'DOE', icon: Beaker, desc: "Plans d'Expériences" },
  { id: 'statistics', label: 'Statistiques', icon: Calculator, desc: 'Analyse Statistique' },
  { id: 'profiler', label: 'Profileur', icon: SlidersHorizontal, desc: 'Profil Sensoriel' },
  { id: 'distribution', label: 'Distribution', icon: BarChart2, desc: 'Analyse de Distribution' },
  { id: 'visualization', label: 'Visualisation', icon: LineChart, desc: 'Graphiques Avancés' },
  { id: 'predictive', label: 'Prédictif', icon: Zap, desc: 'Modèles Prédictifs' },
  { id: 'analysis', label: 'Analyse', icon: Brain, desc: 'Diagnostics Qualité' },
  { id: 'economic', label: 'Économique', icon: DollarSign, desc: 'Étude Économique' },
  { id: 'history', label: 'Historique', icon: History, desc: 'Historique des Essais' },
  { id: 'science', label: 'Science', icon: BookOpen, desc: 'Bases Scientifiques' },
] as const;

type TabId = (typeof TABS)[number]['id'];

// Scroll-triggered animation wrapper
function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }: {
  children: React.ReactNode; className?: string; delay?: number; direction?: 'up' | 'left' | 'right' | 'scale'
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  const variants = {
    up: { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } },
    left: { hidden: { opacity: 0, x: -40 }, visible: { opacity: 1, x: 0 } },
    right: { hidden: { opacity: 0, x: 40 }, visible: { opacity: 1, x: 0 } },
    scale: { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1 } },
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants[direction]}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Module groups for distributed navigation
const MODULE_GROUPS = [
  {
    id: 'formulation',
    label: 'Formulation',
    icon: Beaker,
    position: 'left' as const,
    tabs: ['formulation', 'sensory', 'doe'] as TabId[],
  },
  {
    id: 'analyse',
    label: 'Analyse',
    icon: Calculator,
    position: 'left' as const,
    tabs: ['statistics', 'profiler', 'distribution'] as TabId[],
  },
  {
    id: 'resultats',
    label: 'Résultats',
    icon: LineChart,
    position: 'right' as const,
    tabs: ['visualization', 'predictive', 'analysis'] as TabId[],
  },
  {
    id: 'outils',
    label: 'Outils',
    icon: BookOpen,
    position: 'right' as const,
    tabs: ['economic', 'history', 'science'] as TabId[],
  },
];

function ExpandableModuleSquare({ group, activeTab, setActiveTab }: {
  group: typeof MODULE_GROUPS[number]; activeTab: TabId; setActiveTab: (t: TabId) => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = group.icon;
  const hasActive = group.tabs.includes(activeTab);

  return (
    <div className="relative">
      <motion.button
        onClick={() => setOpen(!open)}
        className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-0.5 border transition-all duration-300 shadow-lg ${
          hasActive
            ? 'bg-foreground text-background border-foreground shadow-foreground/20'
            : 'bg-card/90 backdrop-blur-xl text-muted-foreground border-border/50 hover:border-primary/40 hover:text-foreground shadow-black/5'
        }`}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.92 }}
      >
        <Icon className="w-5 h-5" />
        <span className="text-[8px] font-bold leading-none tracking-tight">{group.label}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[55]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              className={`absolute z-[56] ${group.position === 'left' ? 'left-0' : 'right-0'} top-full mt-2 w-52 bg-card/95 backdrop-blur-2xl border border-border/50 rounded-2xl p-3 shadow-2xl shadow-black/10`}
              initial={{ opacity: 0, scale: 0.7, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -5 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <div className="absolute -top-2 w-full left-0 flex justify-center pointer-events-none">
                {group.position === 'left' ? (
                  <div className="w-3 h-3 rotate-45 bg-card/95 border-l border-t border-border/50 ml-5" />
                ) : (
                  <div className="w-3 h-3 rotate-45 bg-card/95 border-l border-t border-border/50 mr-5 ml-auto" />
                )}
              </div>
              <div className="space-y-1">
                {group.tabs.map((tabId, i) => {
                  const tab = TABS.find(t => t.id === tabId)!;
                  const TabIcon = tab.icon;
                  const isActive = activeTab === tabId;
                  return (
                    <motion.button
                      key={tabId}
                      onClick={() => { setActiveTab(tabId); setOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                      }`}
                      initial={{ opacity: 0, x: group.position === 'left' ? -15 : 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05, type: "spring", stiffness: 400, damping: 25 }}
                      whileHover={{ x: group.position === 'left' ? 4 : -4 }}
                    >
                      <TabIcon className="w-4 h-4" />
                      <div className="text-left">
                        <div className="font-semibold">{tab.label}</div>
                        <div className={`text-[10px] ${isActive ? 'text-background/70' : 'text-muted-foreground/70'}`}>{tab.desc}</div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Index() {
  const [activeTab, setActiveTab] = useState<TabId>('formulation');
  const [showDashboard, setShowDashboard] = useState(false);
  const [ingredients, setIngredients] = useState<Ingredient[]>(DEFAULT_INGREDIENTS);
  const [sensory, setSensory] = useState<SensoryData>(DEFAULT_SENSORY);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, []);

  const metrics = useMemo(() => calculateMetrics(ingredients), [ingredients]);
  const qualityScore = useMemo(() => calculateQualityScore(metrics, sensory), [metrics, sensory]);
  const diagnostics = useMemo(() => generateDiagnostics(metrics, sensory), [metrics, sensory]);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.95]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  if (showDashboard) {
    return (
      <Dashboard
        activeTab={activeTab} setActiveTab={setActiveTab}
        ingredients={ingredients} setIngredients={setIngredients}
        sensory={sensory} setSensory={setSensory}
        metrics={metrics} qualityScore={qualityScore} diagnostics={diagnostics}
        onBack={() => setShowDashboard(false)}
        darkMode={darkMode} toggleDarkMode={toggleDarkMode}
      />
    );
  }

  return (
    <HeroLanding
      onEnterLab={() => setShowDashboard(true)}
      darkMode={darkMode}
      toggleDarkMode={toggleDarkMode}
    />
  );
}


// ==================== DASHBOARD ====================

function ModuleNavigator({ activeTab, setActiveTab, isOpen, onClose }: {
  activeTab: TabId; setActiveTab: (t: TabId) => void; isOpen: boolean; onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[60] bg-foreground/20 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Panel */}
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-2xl bg-card/95 backdrop-blur-2xl border border-border/50 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
              initial={{ scale: 0.7, opacity: 0, y: 40, rotateX: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20, rotateX: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              {/* Glow behind panel */}
              <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-accent/10 blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <motion.h2
                      className="font-display text-2xl font-bold text-foreground"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 }}
                    >
                      Modules
                    </motion.h2>
                    <motion.p
                      className="text-sm text-muted-foreground"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      Sélectionnez une section
                    </motion.p>
                  </div>
                  <motion.button
                    onClick={onClose}
                    className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {TABS.map((tab, i) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); onClose(); }}
                        className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300 ${isActive
                          ? 'bg-foreground text-background border-foreground shadow-lg shadow-foreground/10'
                          : 'bg-card/50 border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5'
                          }`}
                        initial={{ opacity: 0, scale: 0.5, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{
                          delay: 0.1 + i * 0.04,
                          type: "spring",
                          stiffness: 400,
                          damping: 20,
                        }}
                        whileHover={{ scale: 1.08, y: -3 }}
                        whileTap={{ scale: 0.92 }}
                      >
                        {isActive && (
                          <motion.div
                            className="absolute inset-0 rounded-2xl bg-foreground"
                            layoutId="activeModuleBg"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                        <span className="relative z-10">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="relative z-10 text-[11px] font-semibold leading-tight text-center">
                          {tab.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Dashboard({ activeTab, setActiveTab, ingredients, setIngredients, sensory, setSensory, metrics, qualityScore, diagnostics, onBack, darkMode, toggleDarkMode }: {
  activeTab: TabId; setActiveTab: (t: TabId) => void;
  ingredients: Ingredient[]; setIngredients: (i: Ingredient[]) => void;
  sensory: SensoryData; setSensory: (s: SensoryData) => void;
  metrics: any; qualityScore: number; diagnostics: any; onBack: () => void;
  darkMode: boolean; toggleDarkMode: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dashReady, setDashReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDashReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  const currentTab = TABS.find(t => t.id === activeTab);

  return (
    <motion.div
      className="min-h-screen bg-background grain-texture overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Animated orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div
          className="orb orb-primary absolute w-[500px] h-[500px] -top-32 -right-32"
          animate={{ x: [0, 30, -20, 0], y: [0, -30, 20, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="orb orb-accent absolute w-[400px] h-[400px] bottom-0 -left-32"
          animate={{ x: [0, -20, 30, 0], y: [0, 20, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Header */}
      <motion.header
        className="sticky top-0 z-50 backdrop-blur-2xl bg-background/60 border-b border-border/30"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          <motion.div className="flex items-center gap-3" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.6 }}>
            <motion.button onClick={onBack} className="flex items-center gap-3" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <motion.div
                className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20"
                whileHover={{ rotate: 10 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <FlaskConical className="w-4 h-4 text-primary-foreground" />
              </motion.div>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-foreground leading-tight">
                  Choco<span className="gradient-text">Lab</span>
                </h1>
                <p className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Analyse & Optimisation</p>
              </div>
            </motion.button>
          </motion.div>

          <div className="flex items-center gap-3">
            {metrics.totalMass > 0 && (
              <motion.div
                className="hidden md:flex items-center gap-3"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
              >
                <motion.div
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/80 backdrop-blur-sm text-xs font-medium border border-border/30"
                  whileHover={{ scale: 1.1, y: -2 }}
                >
                  <span className="text-muted-foreground">Masse</span>
                  <span className="font-mono font-bold text-foreground">{metrics.totalMass.toFixed(0)}g</span>
                </motion.div>
                <motion.div
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border border-border/30 ${qualityScore >= 70 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}
                  whileHover={{ scale: 1.1, y: -2 }}
                >
                  <Sparkles className="w-3 h-3" />
                  <span className="font-mono font-bold">{qualityScore}/100</span>
                </motion.div>
              </motion.div>
            )}

            {/* Dark mode toggle */}
            <motion.button
              onClick={toggleDarkMode}
              className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              whileHover={{ scale: 1.1, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.button>

            {/* Full module navigator button */}
            <motion.button
              onClick={() => setMenuOpen(true)}
              className="relative w-11 h-11 rounded-2xl bg-foreground text-background flex items-center justify-center shadow-xl shadow-foreground/20"
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9, rotate: -5 }}
              animate={dashReady ? {
                boxShadow: ['0 0 0px hsl(var(--primary) / 0)', '0 0 25px hsl(var(--primary) / 0.4)', '0 0 0px hsl(var(--primary) / 0)'],
              } : undefined}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <LayoutGrid className="w-5 h-5" />
              <motion.div
                className="absolute inset-0 rounded-2xl border-2 border-primary"
                animate={{ scale: [1, 1.4, 1.4], opacity: [0.6, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              />
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Module Navigator Panel (full grid popup) */}
      <ModuleNavigator activeTab={activeTab} setActiveTab={setActiveTab} isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Distributed side navigation squares */}
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 hidden md:flex">
        {MODULE_GROUPS.filter(g => g.position === 'left').map((group, i) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.15, type: "spring", stiffness: 300, damping: 25 }}
          >
            <ExpandableModuleSquare group={group} activeTab={activeTab} setActiveTab={setActiveTab} />
          </motion.div>
        ))}
      </div>

      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 hidden md:flex">
        {MODULE_GROUPS.filter(g => g.position === 'right').map((group, i) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.15, type: "spring", stiffness: 300, damping: 25 }}
          >
            <ExpandableModuleSquare group={group} activeTab={activeTab} setActiveTab={setActiveTab} />
          </motion.div>
        ))}
      </div>

      {/* Mobile bottom nav */}
      <motion.nav
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden backdrop-blur-2xl bg-background/80 border-t border-border/30 px-2 py-2"
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <div className="flex justify-around gap-1">
          {MODULE_GROUPS.map(group => {
            const Icon = group.icon;
            const hasActive = group.tabs.includes(activeTab);
            return (
              <ExpandableModuleSquare key={group.id} group={group} activeTab={activeTab} setActiveTab={setActiveTab} />
            );
          })}
        </div>
      </motion.nav>

      {/* Dashboard welcome banner */}
      <AnimatePresence>
        {dashReady && (
          <motion.div
            className="max-w-5xl mx-auto px-6 md:px-20 pt-8 relative z-10"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-2">
              <motion.div
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/8 text-primary text-xs font-semibold"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {currentTab?.label}
              </motion.div>
            </div>
            <motion.h2
              className="font-display text-2xl md:text-3xl font-bold text-foreground mb-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
            >
              {currentTab?.desc}
            </motion.h2>
            <motion.div
              className="h-1 w-16 rounded-full bg-gradient-to-r from-primary to-accent mb-6"
              initial={{ width: 0 }}
              animate={{ width: 64 }}
              transition={{ delay: 1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 md:px-20 py-4 pb-20 md:pb-4 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 40, filter: 'blur(16px)', scale: 0.96 }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
            exit={{ opacity: 0, y: -30, filter: 'blur(16px)', scale: 0.96 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'formulation' && <FormulationModule ingredients={ingredients} onIngredientsChange={setIngredients} metrics={metrics} sensory={sensory} onSensoryChange={setSensory} />}
            {activeTab === 'sensory' && <SensoryModule sensory={sensory} onSensoryChange={setSensory} />}
            {activeTab === 'doe' && <DOEModule />}
            {activeTab === 'statistics' && <StatisticsModule />}
            {activeTab === 'profiler' && <ProfilerModule />}
            {activeTab === 'distribution' && <DistributionModule />}
            {activeTab === 'visualization' && <VisualizationModule currentIngredients={ingredients} currentSensory={sensory} currentMetrics={metrics} currentScore={qualityScore} />}
            {activeTab === 'predictive' && <PredictiveModule ingredients={ingredients} metrics={metrics} />}
            {activeTab === 'analysis' && <DiagnosticsModule diagnostics={diagnostics} qualityScore={qualityScore} />}
            {activeTab === 'economic' && <EconomicModule ingredients={ingredients} metrics={metrics} />}
            {activeTab === 'history' && <HistoryModule currentIngredients={ingredients} currentSensory={sensory} currentScore={qualityScore} onLoadTrial={(ing, sen) => { setIngredients(ing); setSensory(sen); setActiveTab('formulation'); }} />}
            {activeTab === 'science' && <ScienceSection />}
          </motion.div>
        </AnimatePresence>
      </main>
    </motion.div>
  );
}

function ScienceSection() {
  return (
    <div className="space-y-12 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="font-display text-3xl font-bold text-foreground mb-2">Fondements Scientifiques du Chocolat</h2>
        <p className="text-muted-foreground leading-relaxed max-w-2xl">
          Comprendre les bases physico-chimiques, rhéologiques et technologiques qui régissent la fabrication du chocolat, 
          l'utilisation des huiles essentielles et les phénomènes de cristallisation.
        </p>
      </div>

      {/* ═══ SECTION 1: CRISTALLISATION ═══ */}
      <ScrollReveal>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">💎</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">Polymorphisme & Cristallisation des Matières Grasses</h3>
              <p className="text-xs text-muted-foreground">Science de la cristallisation du beurre de cacao</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Le beurre de cacao est un mélange de triacylglycérols (TAG) dont les principaux sont le POP (acide palmitique-oléique-palmitique), 
            le POS (palmitique-oléique-stéarique) et le SOS (stéarique-oléique-stéarique). Ces TAG cristallisent sous <strong className="text-foreground">six formes polymorphiques</strong> distinctes, 
            numérotées de I à VI selon la nomenclature de Wille & Lutton (1966). Chaque forme possède une structure cristalline, 
            un point de fusion et des propriétés mécaniques différentes.
          </p>

          {/* Tableau des formes polymorphiques */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border/50 rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Forme</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Structure</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">T° fusion (°C)</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Stabilité</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Propriétés</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {[
                  ['I (γ)', 'Triclinique', '17.3', '⭐', 'Très instable, transition rapide'],
                  ['II (α)', 'Triclinique', '23.3', '⭐', 'Granuleuse, fond facilement'],
                  ['III (β′₂)', 'Orthorhombique', '25.5', '⭐⭐', 'Intermédiaire, blanchiment rapide'],
                  ['IV (β′₁)', 'Orthorhombique', '27.3', '⭐⭐', 'Ferme mais instable'],
                  ['V (β₂)', 'Triclinique', '33.8', '⭐⭐⭐⭐', 'Brillance, snap, résistance bloom'],
                  ['VI (β₁)', 'Triclinique', '36.3', '⭐⭐⭐⭐⭐', 'Sur-stable, bloom gras'],
                ].map(([forme, structure, tf, stab, prop], i) => (
                  <tr key={i} className={`${forme.includes('V (β₂)') ? 'bg-primary/5 font-medium' : ''} hover:bg-secondary/30 transition-colors`}>
                    <td className="px-4 py-2.5 font-mono text-xs text-foreground">{forme}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{structure}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-foreground">{tf}</td>
                    <td className="px-4 py-2.5">{stab}</td>
                    <td className="px-4 py-2.5 text-muted-foreground text-xs">{prop}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            La <strong className="text-foreground">forme V (β₂)</strong> est la cible du tempérage industriel. Elle confère au chocolat sa brillance caractéristique, 
            sa cassure nette (« snap ») et sa résistance au blanchiment gras (fat bloom). Le passage de la forme V à la forme VI 
            se produit lentement lors d'un stockage prolongé ou à température fluctuante, causant la migration des graisses en surface.
          </p>

          {/* Schéma du processus de tempérage */}
          <div className="bg-secondary/30 rounded-xl p-6 border border-border/30">
            <h4 className="font-display text-sm font-bold text-foreground mb-4">📊 Courbe de Tempérage — Profil Thermique Idéal</h4>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {[
                { step: '1. Fusion', temp: '50°C', desc: 'Destruction de tous les cristaux', color: 'from-red-500/20 to-red-500/5', icon: '🔥' },
                { step: '2. Refroid.', temp: '27°C', desc: 'Nucléation des formes IV et V', color: 'from-blue-500/20 to-blue-500/5', icon: '❄️' },
                { step: '3. Réchauff.', temp: '31-32°C', desc: 'Fusion sélective forme IV', color: 'from-orange-500/20 to-orange-500/5', icon: '🌡️' },
                { step: '4. Maintien', temp: '31°C', desc: 'Croissance cristaux forme V', color: 'from-emerald-500/20 to-emerald-500/5', icon: '✅' },
              ].map((s, i) => (
                <div key={i} className={`rounded-lg p-3 bg-gradient-to-b ${s.color} border border-border/20 text-center`}>
                  <span className="text-lg">{s.icon}</span>
                  <div className="font-mono text-lg font-bold text-foreground mt-1">{s.temp}</div>
                  <div className="text-xs font-semibold text-foreground mt-1">{s.step}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">{s.desc}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground italic">
              Le contrôle précis de chaque phase (±0.5°C) est critique. Un écart de 2°C peut favoriser la forme IV au détriment de la V, 
              résultant en un chocolat terne et sujet au blanchiment.
            </p>
          </div>

          {/* Facteurs influençant la cristallisation */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">🔬 Facteurs de Nucléation</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2"><span className="text-primary">•</span>Vitesse de refroidissement (°C/min)</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Présence de germes cristallins (ensemencement)</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Agitation mécanique (cisaillement)</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Composition en TAG (ratio POP/POS/SOS)</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Impuretés et émulsifiants (lécithine, PGPR)</li>
              </ul>
            </div>
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">⚠️ Défauts de Cristallisation</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2"><span className="text-destructive">•</span><strong className="text-foreground">Fat bloom</strong> — Migration des graisses en surface (forme VI)</li>
                <li className="flex gap-2"><span className="text-destructive">•</span><strong className="text-foreground">Sugar bloom</strong> — Condensation et recristallisation du sucre</li>
                <li className="flex gap-2"><span className="text-destructive">•</span><strong className="text-foreground">Texture granuleuse</strong> — Cristaux de forme II ou III dominants</li>
                <li className="flex gap-2"><span className="text-destructive">•</span><strong className="text-foreground">Perte de snap</strong> — Réseau cristallin insuffisant</li>
              </ul>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 2: RHÉOLOGIE ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌊</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">Rhéologie du Chocolat</h3>
              <p className="text-xs text-muted-foreground">Comportement d'écoulement et viscosité</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Le chocolat fondu est un <strong className="text-foreground">fluide non-newtonien</strong> dont le comportement rhéologique suit le modèle de Casson. 
            Ce modèle, adopté comme référence par l'IOCCC (International Office of Cocoa, Chocolate and Sugar Confectionery), 
            décrit la relation entre la contrainte de cisaillement (τ) et le taux de cisaillement (γ̇) par l'équation :
          </p>

          {/* Équation de Casson */}
          <div className="bg-secondary/30 rounded-xl p-5 border border-border/30 text-center">
            <div className="font-mono text-lg text-foreground mb-2">
              √τ = √τ₀ + √(η<sub>CA</sub> · γ̇)
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4 text-xs text-muted-foreground">
              <div><strong className="text-foreground">τ₀</strong> — Seuil d'écoulement (Pa)</div>
              <div><strong className="text-foreground">η<sub>CA</sub></strong> — Viscosité plastique de Casson (Pa·s)</div>
              <div><strong className="text-foreground">γ̇</strong> — Taux de cisaillement (s⁻¹)</div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            La viscosité apparente du chocolat dépend de multiples facteurs : la <strong className="text-foreground">fraction volumique des solides</strong> (sucre, cacao, lait en poudre), 
            la <strong className="text-foreground">granulométrie</strong> (taille des particules, idéalement 20-25 µm pour une texture lisse), 
            la <strong className="text-foreground">teneur en matières grasses</strong> (minimum 28% pour un enrobage fluide), 
            et la quantité d'<strong className="text-foreground">émulsifiant</strong>. La lécithine de soja à 0.3-0.5% réduit le seuil d'écoulement de 30-40%, 
            tandis que le PGPR agit principalement sur la viscosité plastique.
          </p>

          {/* Tableau des paramètres rhéologiques */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border/50 rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Type de chocolat</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">τ₀ (Pa)</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">η<sub>CA</sub> (Pa·s)</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">MG (%)</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">D₉₀ (µm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {[
                  ['Noir 70%', '0.5-3.0', '0.8-2.0', '38-42', '18-22'],
                  ['Lait 35%', '1.0-5.0', '1.5-3.5', '30-35', '20-25'],
                  ['Blanc', '2.0-8.0', '2.0-4.0', '28-33', '22-28'],
                  ['Enrobage', '0.3-1.5', '0.5-1.2', '40-45', '15-20'],
                  ['Fourrage', '3.0-10.0', '3.0-6.0', '25-30', '25-35'],
                ].map(([type, t0, eta, mg, d90], i) => (
                  <tr key={i} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-foreground">{type}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-muted-foreground">{t0}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-muted-foreground">{eta}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-muted-foreground">{mg}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-muted-foreground">{d90}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted-foreground italic">
            MG = Matières grasses totales ; D₉₀ = Diamètre sous lequel se trouvent 90% des particules. 
            Source : Beckett (2008), "The Science of Chocolate", RSC Publishing.
          </p>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 3: TECHNOLOGIE DE FABRICATION ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏭</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">Technologie de Fabrication du Chocolat</h3>
              <p className="text-xs text-muted-foreground">Du broyage au moulage — les étapes critiques</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            La fabrication du chocolat est un processus complexe impliquant des transformations physiques, chimiques et biochimiques. 
            Chaque étape influence directement la qualité organoleptique du produit fini. La maîtrise de ces opérations unitaires 
            est essentielle pour obtenir un chocolat conforme aux standards de qualité.
          </p>

          {/* Étapes de fabrication */}
          <div className="space-y-3">
            {[
              {
                step: '1',
                title: 'Torréfaction des fèves',
                temp: '120-150°C / 20-40 min',
                desc: 'Développement des précurseurs d\'arômes via les réactions de Maillard (acides aminés + sucres réducteurs). Réduction de l\'humidité de 7% à 1.5%. Formation de plus de 600 composés volatils identifiés.',
                critical: 'Le profil temps-température détermine le ratio composés de Strecker / pyrazines qui définit le profil aromatique final.'
              },
              {
                step: '2',
                title: 'Broyage & Affinage',
                temp: 'Broyeurs à billes / 3-5 bars',
                desc: 'Réduction granulométrique des particules solides (sucre, cacao, lait) de 100-500 µm à 18-25 µm. Au-delà de 25 µm, la langue détecte les particules (seuil de perception tactile). En dessous de 15 µm, la surface spécifique augmente excessivement, exigeant plus de matière grasse.',
                critical: 'L\'objectif est D₉₀ = 20-22 µm pour un compromis optimal texture/coût en matière grasse.'
              },
              {
                step: '3',
                title: 'Conchage',
                temp: '60-80°C / 12-72h',
                desc: 'Opération d\'agitation prolongée sous cisaillement et chaleur. Trois phases : phase sèche (évaporation des acides volatils indésirables : acide acétique, composés amers), phase plastique (développement de la texture), phase liquide (homogénéisation et enrobage des particules par la matière grasse).',
                critical: 'Un conchage insuffisant laisse une astringence résiduelle ; excessif, il volatilise les arômes positifs.'
              },
              {
                step: '4',
                title: 'Tempérage',
                temp: '50°C → 27°C → 31-32°C',
                desc: 'Pré-cristallisation contrôlée du beurre de cacao pour obtenir exclusivement des cristaux de forme V. Utilisation de tempéreuses continues à vis, à bandes ou par ensemencement (technologie Seed). Contrôle par tempérimètre (courbe de solidification).',
                critical: 'L\'indice de tempérage (IT) doit se situer entre 4.5 et 5.5 pour un résultat optimal.'
              },
              {
                step: '5',
                title: 'Moulage & Refroidissement',
                temp: '8-12°C / tunnel 20-30 min',
                desc: 'Coulée dans des moules pré-chauffés (29-30°C), vibration pour éliminer les bulles d\'air, passage en tunnel de refroidissement à gradient contrôlé. Un refroidissement trop rapide cause des tensions internes et un démoulage difficile.',
                critical: 'Le gradient thermique du tunnel doit être progressif : 18°C → 12°C → 8°C → retour à 15°C.'
              },
            ].map((s, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-xl bg-secondary/15 border border-border/20 hover:bg-secondary/25 transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <span className="font-mono text-sm font-bold text-primary">{s.step}</span>
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h4 className="font-display text-sm font-bold text-foreground">{s.title}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary border border-border/30 text-muted-foreground">{s.temp}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                  <p className="text-xs text-primary/80 italic">⚡ {s.critical}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 4: HUILES ESSENTIELLES ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍊</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">Les Huiles Essentielles en Chocolaterie</h3>
              <p className="text-xs text-muted-foreground">Extraction, composition chimique et applications</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Les huiles essentielles (HE) sont des mélanges complexes de composés volatils extraits de matrices végétales par distillation 
            ou expression à froid. En chocolaterie, elles offrent une alternative naturelle aux arômes synthétiques, apportant des notes 
            organoleptiques authentiques et des propriétés fonctionnelles (antioxydantes, antimicrobiennes) qui peuvent prolonger la durée 
            de conservation du produit fini.
          </p>

          {/* Méthodes d'extraction */}
          <div className="bg-secondary/30 rounded-xl p-5 border border-border/30">
            <h4 className="font-display text-sm font-bold text-foreground mb-4">🔧 Méthodes d'Extraction des HE</h4>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { method: 'Hydrodistillation', desc: 'Entraînement à la vapeur d\'eau. Rendement 1-3% pour les agrumes. Peut altérer les composés thermosensibles.', yield: '1-3%', purity: 'Moyenne' },
                { method: 'Expression à froid', desc: 'Pressage mécanique des écorces (méthode traditionnelle pour les agrumes). Conserve l\'intégrité des terpènes.', yield: '0.5-1.5%', purity: 'Haute' },
                { method: 'CO₂ supercritique', desc: 'Extraction à haute pression (200-400 bars, 31°C). Sélectivité élevée, pas de résidu de solvant.', yield: '2-5%', purity: 'Très haute' },
              ].map((m, i) => (
                <div key={i} className="p-4 rounded-lg bg-card/50 border border-border/20">
                  <h5 className="text-xs font-bold text-foreground mb-2">{m.method}</h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-3">{m.desc}</p>
                  <div className="flex gap-3 text-[10px]">
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Rdt: {m.yield}</span>
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">Pureté: {m.purity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Composition chimique détaillée */}
          <div>
            <h4 className="font-display text-sm font-bold text-foreground mb-3">🧪 Composition Chimique de l'HE d'Orange (Citrus sinensis)</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-border/50 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Composé</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Famille chimique</th>
                    <th className="px-4 py-3 text-center font-semibold text-foreground">Teneur (%)</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Rôle organoleptique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {[
                    ['D-Limonène', 'Monoterpène', '90-96', 'Note agrume fraîche, citronnée'],
                    ['Myrcène', 'Monoterpène', '1.5-3.5', 'Note herbacée, terreuse'],
                    ['Linalol', 'Monoterpénol', '0.5-1.5', 'Note florale, lavande'],
                    ['α-Pinène', 'Monoterpène', '0.4-0.8', 'Note résineuse, pin'],
                    ['Décanal', 'Aldéhyde', '0.3-0.7', 'Note aldéhydée, cireuse, orangée'],
                    ['Citral (néral+géranial)', 'Aldéhyde terpénique', '0.1-0.5', 'Note citron intense'],
                    ['Valencène', 'Sesquiterpène', '0.05-0.3', 'Note orange douce typique'],
                    ['Nootkatone', 'Sesquiterpène oxygéné', 'traces', 'Note pamplemousse'],
                  ].map(([comp, famille, teneur, role], i) => (
                    <tr key={i} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-2.5 font-medium text-foreground text-xs">{comp}</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">{famille}</td>
                      <td className="px-4 py-2.5 text-center font-mono text-xs text-foreground">{teneur}</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">{role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paramètres d'incorporation */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">📋 Paramètres d'Incorporation</h4>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li className="flex gap-2"><span className="text-primary font-bold">→</span><strong className="text-foreground">Concentration</strong> : 0.05 à 0.3% (m/m) — au-delà, amertume et piquant</li>
                <li className="flex gap-2"><span className="text-primary font-bold">→</span><strong className="text-foreground">Température</strong> : incorporation à T &lt; 35°C pour limiter la volatilisation</li>
                <li className="flex gap-2"><span className="text-primary font-bold">→</span><strong className="text-foreground">Moment</strong> : après le tempérage, juste avant le moulage</li>
                <li className="flex gap-2"><span className="text-primary font-bold">→</span><strong className="text-foreground">Homogénéisation</strong> : 2-3 min sous agitation douce (50-100 rpm)</li>
                <li className="flex gap-2"><span className="text-primary font-bold">→</span><strong className="text-foreground">Encapsulation</strong> : option maltodextrine/gomme arabique pour libération contrôlée</li>
              </ul>
            </div>
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">🛡️ Propriétés Fonctionnelles des HE</h4>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span><strong className="text-foreground">Antioxydante</strong> : le limonène piège les radicaux libres (IC₅₀ ≈ 12 mg/mL)</li>
                <li className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span><strong className="text-foreground">Antimicrobienne</strong> : activité contre E. coli, S. aureus, A. niger</li>
                <li className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span><strong className="text-foreground">Anti-inflammatoire</strong> : inhibition COX-2 par le limonène</li>
                <li className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span><strong className="text-foreground">Conservation</strong> : +15-30% de durée de vie à 0.2% d'HE</li>
                <li className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span><strong className="text-foreground">Masquage</strong> : atténuation des notes amères de la caroube</li>
              </ul>
            </div>
          </div>

          <p className="text-xs text-muted-foreground italic">
            ⚠️ Attention réglementaire : les HE d'agrumes contiennent des furocoumarines (bergaptène) potentiellement phototoxiques. 
            La norme IFRA limite leur concentration dans les produits à application cutanée. En alimentaire, la réglementation européenne 
            (Règlement CE 1334/2008) encadre l'utilisation des arômes naturels.
          </p>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 5: CAROUBE ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌿</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">La Caroube — Alternative au Cacao</h3>
              <p className="text-xs text-muted-foreground">Composition, propriétés et intégration en formulation</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            La poudre de caroube (<em>Ceratonia siliqua</em> L.) est obtenue par torréfaction et broyage de la pulpe des gousses du caroubier. 
            Contrairement au cacao, elle est naturellement sucrée, pauvre en matières grasses et dépourvue de caféine et de théobromine, 
            ce qui en fait une alternative intéressante pour les consommateurs sensibles aux stimulants ou recherchant des produits à faible teneur en graisses.
          </p>

          {/* Comparaison caroube vs cacao */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-border/50 rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Paramètre</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">Caroube</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">Cacao (10-12% MG)</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Impact formulation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {[
                  ['Sucres totaux (%)', '40-50', '0-2', 'Réduction du sucre ajouté nécessaire'],
                  ['Matières grasses (%)', '0.5-1.5', '10-22', 'Besoin accru en matière grasse externe'],
                  ['Fibres totales (%)', '33-40', '26-33', 'Texture plus dense, rétention d\'eau'],
                  ['Protéines (%)', '3-5', '18-22', 'Réaction de Maillard moins intense'],
                  ['Caféine (mg/100g)', '0', '70-230', 'Zéro stimulant'],
                  ['Théobromine (mg/100g)', '0', '1200-2500', 'Pas d\'amertume alcaloïdique'],
                  ['Tanins (%)', '1.5-3', '4-8', 'Astringence réduite'],
                  ['Calcium (mg/100g)', '350', '130', 'Enrichissement minéral naturel'],
                  ['Énergie (kcal/100g)', '220', '380', 'Réduction calorique significative'],
                ].map(([param, caroube, cacao, impact], i) => (
                  <tr key={i} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-foreground text-xs">{param}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-primary">{caroube}</td>
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-muted-foreground">{cacao}</td>
                    <td className="px-4 py-2.5 text-muted-foreground text-xs">{impact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-secondary/30 rounded-xl p-5 border border-border/30">
            <h4 className="font-display text-sm font-bold text-foreground mb-3">🔄 Stratégies de Substitution</h4>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              La substitution du cacao par la caroube modifie profondément l'équilibre de la matrice chocolatée. 
              Voici les taux de substitution recommandés et leurs effets :
            </p>
            <div className="grid grid-cols-4 gap-3">
              {[
                { rate: '10%', effect: 'Perceptible mais accepté', quality: '⭐⭐⭐⭐', notes: 'Légère note caramel' },
                { rate: '25%', effect: 'Texture modifiée', quality: '⭐⭐⭐', notes: 'Plus sucré, moins amer' },
                { rate: '50%', effect: 'Changement significatif', quality: '⭐⭐', notes: 'Produit hybride' },
                { rate: '100%', effect: 'Produit "caroube"', quality: '⭐', notes: 'Non assimilable au chocolat' },
              ].map((s, i) => (
                <div key={i} className="p-3 rounded-lg bg-card/50 border border-border/20 text-center">
                  <div className="font-mono text-lg font-bold text-primary">{s.rate}</div>
                  <div className="text-[10px] font-semibold text-foreground mt-1">{s.effect}</div>
                  <div className="text-xs mt-1">{s.quality}</div>
                  <div className="text-[10px] text-muted-foreground mt-1 italic">{s.notes}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 6: ANALYSE SENSORIELLE ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👅</span>
            <div>
              <h3 className="font-display text-xl font-bold text-foreground">Analyse Sensorielle du Chocolat</h3>
              <p className="text-xs text-muted-foreground">Méthodologie et descripteurs</p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            L'analyse sensorielle est un outil indispensable pour évaluer la qualité perçue du chocolat. Elle repose sur des panels 
            d'experts entraînés utilisant des descripteurs normalisés (ISO 13299). Le profil sensoriel complet d'un chocolat couvre 
            quatre dimensions : visuelle, tactile (en bouche), gustative et olfactive.
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">📐 Descripteurs Sensoriels Clés</h4>
              <div className="space-y-3">
                {[
                  { cat: 'Apparence', items: 'Brillance, homogénéité, couleur (L*a*b*)' },
                  { cat: 'Texture', items: 'Dureté, snap, fondant, granuleux, collant' },
                  { cat: 'Goût', items: 'Sucré, amer, acide, astringent, umami' },
                  { cat: 'Arôme', items: 'Cacao, fruité, floral, torréfié, épicé, boisé' },
                  { cat: 'Arrière-goût', items: 'Persistance, amertume résiduelle, acidité' },
                ].map((d, i) => (
                  <div key={i} className="flex gap-2 text-xs">
                    <span className="font-bold text-foreground shrink-0 w-24">{d.cat}</span>
                    <span className="text-muted-foreground">{d.items}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-secondary/20 rounded-xl p-5 border border-border/20">
              <h4 className="font-display text-sm font-bold text-foreground mb-3">📊 Méthodes Statistiques</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2"><span className="text-primary">•</span><strong className="text-foreground">ACP</strong> — Analyse en Composantes Principales pour la cartographie sensorielle</li>
                <li className="flex gap-2"><span className="text-primary">•</span><strong className="text-foreground">ANOVA</strong> — Test de différence entre échantillons (p &lt; 0.05)</li>
                <li className="flex gap-2"><span className="text-primary">•</span><strong className="text-foreground">Test de Tukey</strong> — Comparaisons multiples post-hoc</li>
                <li className="flex gap-2"><span className="text-primary">•</span><strong className="text-foreground">QDA</strong> — Profil descriptif quantitatif (Quantitative Descriptive Analysis)</li>
                <li className="flex gap-2"><span className="text-primary">•</span><strong className="text-foreground">Napping®</strong> — Cartographie projective libre</li>
              </ul>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* ═══ SECTION 7: RÉFÉRENCES ═══ */}
      <ScrollReveal delay={0.1}>
        <div className="module-card space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📚</span>
            <h3 className="font-display text-xl font-bold text-foreground">Références Bibliographiques</h3>
          </div>
          <div className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            {[
              'Beckett, S.T. (2008). The Science of Chocolate, 2nd ed. RSC Publishing, Cambridge.',
              'Afoakwa, E.O. (2010). Chocolate Science and Technology. Wiley-Blackwell, Oxford.',
              'Wille, R.L. & Lutton, E.S. (1966). Polymorphism of cocoa butter. JAOCS, 43(8), 491-496.',
              'Lonchampt, P. & Hartel, R.W. (2004). Fat bloom in chocolate and compound coatings. Eur. J. Lipid Sci. Technol., 106, 241-274.',
              'Burt, S. (2004). Essential oils: their antibacterial properties and potential applications in foods. Int. J. Food Microbiol., 94, 223-253.',
              'Yousif, A.K. & Alghzawi, H.M. (2000). Processing and characterization of carob powder. Food Chemistry, 69(3), 283-287.',
              'Stavric, B. (1988). Methylxanthines: toxicity to humans. Food Chem. Toxicol., 26(6), 541-565.',
              'ISO 13299:2016. Sensory analysis — Methodology — General guidance for establishing a sensory profile.',
            ].map((ref, i) => (
              <p key={i} className="pl-4 border-l-2 border-primary/20 hover:border-primary/50 transition-colors">{ref}</p>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
