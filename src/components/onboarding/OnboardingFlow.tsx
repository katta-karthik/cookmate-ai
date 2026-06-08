import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Flame, Clock, Wallet, Dumbbell, Heart, ArrowRight, Check } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import Button from '../ui/Button';

const STEPS = ['welcome', 'name', 'skill', 'diet', 'goal'] as const;
type Step = typeof STEPS[number];

export default function OnboardingFlow() {
  const { updateProfile, setOnboarded } = useAppStore();
  const [step, setStep] = useState<Step>('welcome');
  const [data, setData] = useState({
    name: '',
    skillLevel: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    diet: 'veg' as 'veg' | 'non-veg' | 'egg' | 'any',
    spiceLevel: 'medium' as 'mild' | 'medium' | 'hot' | 'extra-hot',
    budget: 'medium' as 'low' | 'medium' | 'high',
    healthGoal: '',
  });

  const stepIndex = STEPS.indexOf(step);
  const progress = ((stepIndex) / (STEPS.length - 1)) * 100;

  const next = () => {
    const nextStep = STEPS[stepIndex + 1];
    if (nextStep) setStep(nextStep);
    else finish();
  };

  const finish = () => {
    updateProfile(data);
    setOnboarded(true);
  };

  const slideVariants = {
    enter: { opacity: 0, x: 60, scale: 0.97 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -60, scale: 0.97 },
  };

  return (
    <div className="fixed inset-0 bg-[#0a0a0a] flex items-center justify-center z-50 p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-orange-500/5 blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-orange-500/8 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-orange-500/3 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Progress bar */}
        {step !== 'welcome' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
              <motion.div
                className="h-full gradient-bg rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <p className="text-white/30 text-xs mt-2 text-right">Step {stepIndex} of {STEPS.length - 1}</p>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            {(() => {
              switch (step) {
                case 'welcome':
                  return <WelcomeStep onNext={next} />;
                case 'name':
                  return <NameStep value={data.name} onChange={(name) => setData({ ...data, name })} onNext={next} />;
                case 'skill':
                  return <SkillStep value={data.skillLevel} onChange={(skillLevel) => setData({ ...data, skillLevel })} onNext={next} />;
                case 'diet':
                  return <DietStep diet={data.diet} spice={data.spiceLevel} budget={data.budget} onChange={(updates) => setData({ ...data, ...updates })} onNext={next} />;
                case 'goal':
                  return <GoalStep value={data.healthGoal} onChange={(healthGoal) => setData({ ...data, healthGoal })} onFinish={finish} />;
                default:
                  return null;
              }
            })()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="text-center space-y-8">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="mx-auto w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center shadow-2xl shadow-orange-900/40 floating"
      >
        <ChefHat size={36} className="text-white" />
      </motion.div>

      <div className="space-y-3">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-display font-bold text-4xl text-white"
        >
          Welcome to{' '}
          <span className="gradient-text">CookMate AI</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-white/50 text-lg leading-relaxed"
        >
          Your personal AI chef that knows Indian cooking like your mom does.
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-3 gap-3"
      >
        {[
          { icon: '📸', label: 'Scan Ingredients' },
          { icon: '🍳', label: 'Cook with AI' },
          { icon: '✅', label: 'Live Validation' },
        ].map((item) => (
          <div key={item.label} className="glass rounded-xl p-3 border border-white/8 text-center space-y-2">
            <div className="text-2xl">{item.icon}</div>
            <p className="text-xs text-white/60 font-medium">{item.label}</p>
          </div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button size="xl" onClick={onNext} className="w-full" iconRight={<ArrowRight size={18} />}>
          Get Started — It's Free
        </Button>
        <p className="text-white/25 text-xs mt-3">Personalized for Indian kitchens 🇮🇳</p>
      </motion.div>
    </div>
  );
}

function NameStep({
  value,
  onChange,
  onNext,
}: {
  value: string;
  onChange: (name: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="font-display font-bold text-3xl text-white">What should we call you?</h2>
        <p className="text-white/40">We'll personalize your cooking experience.</p>
      </div>

      <input
        type="text"
        placeholder="Your name..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
        className="w-full bg-white/6 border border-white/10 rounded-xl px-5 py-4 text-white text-xl font-semibold placeholder:text-white/20 focus:outline-none focus:border-orange-500/60 focus:bg-orange-500/5 transition-all"
        onKeyDown={(e) => e.key === 'Enter' && value.trim() && onNext()}
      />

      <Button
        size="xl"
        onClick={onNext}
        disabled={!value.trim()}
        className="w-full"
        iconRight={<ArrowRight size={18} />}
      >
        Continue
      </Button>
    </div>
  );
}

function SkillStep({
  value,
  onChange,
  onNext,
}: {
  value: string;
  onChange: (v: 'beginner' | 'intermediate' | 'advanced') => void;
  onNext: () => void;
}) {
  const skills = [
    {
      id: 'beginner',
      label: 'Beginner',
      emoji: '👋',
      desc: 'I mostly burn toast. Help me start from scratch.',
      color: 'from-green-500/20 to-green-500/5',
      border: 'border-green-500/30',
    },
    {
      id: 'intermediate',
      label: 'Getting There',
      emoji: '🍳',
      desc: 'I can cook basic stuff. Ready for the next level.',
      color: 'from-orange-500/20 to-orange-500/5',
      border: 'border-orange-500/30',
    },
    {
      id: 'advanced',
      label: 'Home Cook Pro',
      emoji: '👨‍🍳',
      desc: 'I know my way around the kitchen. Just need new ideas.',
      color: 'from-purple-500/20 to-purple-500/5',
      border: 'border-purple-500/30',
    },
  ] as const;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="font-display font-bold text-3xl text-white">Your cooking level?</h2>
        <p className="text-white/40">We adapt instructions to match your skills.</p>
      </div>

      <div className="space-y-3">
        {skills.map((skill) => (
          <motion.button
            key={skill.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onChange(skill.id)}
            className={`w-full p-4 rounded-xl border text-left transition-all duration-200 ${
              value === skill.id
                ? `bg-gradient-to-r ${skill.color} ${skill.border}`
                : 'border-white/8 bg-white/4 hover:bg-white/6'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{skill.emoji}</span>
              <div className="flex-1">
                <p className="font-semibold text-white">{skill.label}</p>
                <p className="text-sm text-white/40 mt-0.5">{skill.desc}</p>
              </div>
              {value === skill.id && (
                <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                  <Check size={14} className="text-white" />
                </div>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      <Button size="xl" onClick={onNext} className="w-full" iconRight={<ArrowRight size={18} />}>
        Continue
      </Button>
    </div>
  );
}

function DietStep({
  diet,
  spice,
  budget,
  onChange,
  onNext,
}: {
  diet: string;
  spice: string;
  budget: string;
  onChange: (v: Record<string, string>) => void;
  onNext: () => void;
}) {
  const dietOptions = [
    { id: 'veg', label: '🥦 Pure Veg', color: 'green' },
    { id: 'egg', label: '🥚 Egg + Veg', color: 'yellow' },
    { id: 'non-veg', label: '🍗 Non-Veg', color: 'orange' },
    { id: 'any', label: '🌈 All Good', color: 'purple' },
  ];

  const spiceOptions = [
    { id: 'mild', label: '😌 Mild' },
    { id: 'medium', label: '🌶️ Medium' },
    { id: 'hot', label: '🔥 Hot' },
    { id: 'extra-hot', label: '💀 Extra Hot' },
  ];

  const budgetOptions = [
    { id: 'low', label: '⚡ Quick', desc: 'Under 15 min' },
    { id: 'medium', label: '🥗 Simple', desc: 'Daily home style' },
    { id: 'high', label: '✨ Gourmet', desc: 'Special occasion' },
  ];

  return (
    <div className="space-y-7">
        <h2 className="font-display font-bold text-3xl text-white">Food Preferences</h2>
        <p className="text-white/40">Tell us what you eat and your cooking style.</p>

      <div>
        <p className="text-sm font-semibold text-white/60 mb-3">Diet Type</p>
        <div className="grid grid-cols-2 gap-2">
          {dietOptions.map((d) => (
            <button
              key={d.id}
              onClick={() => onChange({ diet: d.id })}
              className={`p-3 rounded-xl border text-sm font-semibold transition-all ${
                diet === d.id
                  ? 'gradient-bg border-orange-500/40 text-white'
                  : 'border-white/8 bg-white/4 text-white/60 hover:text-white hover:bg-white/8'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-white/60 mb-3 flex items-center gap-2">
          <Flame size={14} className="text-orange-400" /> Spice Level
        </p>
        <div className="grid grid-cols-4 gap-2">
          {spiceOptions.map((s) => (
            <button
              key={s.id}
              onClick={() => onChange({ spiceLevel: s.id })}
              className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                spice === s.id
                  ? 'gradient-bg border-orange-500/40 text-white'
                  : 'border-white/8 bg-white/4 text-white/60 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-white/60 mb-3 flex items-center gap-2">
          <Wallet size={14} className="text-green-400" /> Budget
        </p>
        <div className="grid grid-cols-3 gap-2">
          {budgetOptions.map((b) => (
            <button
              key={b.id}
              onClick={() => onChange({ budget: b.id })}
              className={`p-3 rounded-xl border text-center transition-all ${
                budget === b.id
                  ? 'gradient-bg border-orange-500/40 text-white'
                  : 'border-white/8 bg-white/4 hover:bg-white/8'
              }`}
            >
              <p className="text-sm font-semibold text-white">{b.label}</p>
              <p className="text-[10px] text-white/50 mt-0.5">{b.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <Button size="xl" onClick={onNext} className="w-full" iconRight={<ArrowRight size={18} />}>
        Continue
      </Button>
    </div>
  );
}

function GoalStep({
  value,
  onChange,
  onFinish,
}: {
  value: string;
  onChange: (v: string) => void;
  onFinish: () => void;
}) {
  const goals = [
    { id: 'none', label: '🍽️ Just cooking', desc: 'No specific goal' },
    { id: 'gym', label: '💪 Gym & Fitness', desc: 'High protein, macro tracking', icon: <Dumbbell size={16} /> },
    { id: 'healthy', label: '🥗 Eat Healthy', desc: 'Clean, nutritious meals' },
    { id: 'budget', label: '💰 Save Money', desc: 'Maximum taste, minimum cost' },
    { id: 'diabetic', label: '🩺 Diabetic Diet', desc: 'Low glycemic index meals' },
    { id: 'weightloss', label: '⚖️ Weight Loss', desc: 'Low calorie, filling meals', icon: <Heart size={16} /> },
    { id: 'quick', label: '⚡ Quick Meals', desc: 'Under 20 minutes always', icon: <Clock size={16} /> },
  ];

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h2 className="font-display font-bold text-3xl text-white">Any health goal?</h2>
        <p className="text-white/40">We'll optimize recipes around your goals.</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {goals.map((goal) => (
          <button
            key={goal.id}
            onClick={() => onChange(goal.id)}
            className={`p-3 rounded-xl border text-left transition-all ${
              value === goal.id
                ? 'bg-orange-500/15 border-orange-500/40 text-white'
                : 'border-white/8 bg-white/4 hover:bg-white/6 text-white/70'
            }`}
          >
            <p className="font-semibold text-sm">{goal.label}</p>
            <p className="text-[11px] text-white/40 mt-0.5">{goal.desc}</p>
          </button>
        ))}
      </div>

      <Button
        size="xl"
        onClick={onFinish}
        className="w-full"
        iconRight={<ChefHat size={18} />}
      >
        Start Cooking! 🎉
      </Button>
    </div>
  );
}
