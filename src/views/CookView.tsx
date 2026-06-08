import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  Camera, ChefHat, Check, Clock, ArrowRight, Mic, MicOff,
  Trophy, Star, RotateCcw, Upload, Flame, Sparkles, Volume2,
  CheckCircle2, AlertCircle, Info, X,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { Recipe } from '../store/appStore';
import { getCookingHelp, validateCookingStep } from '../lib/api';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import WebcamCapture from '../components/ui/WebcamCapture';

// Voice Command Recognition Type
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export default function CookView() {
  const { activeCookingSession, selectedRecipe, recipes } = useAppStore();
  const [forceLanding, setForceLanding] = useState(false);

  // Reset forceLanding if the recipe changes or a new session starts
  useEffect(() => {
    setForceLanding(false);
  }, [activeCookingSession?.recipeId]);

  if (activeCookingSession && !activeCookingSession.isComplete && !forceLanding) {
    // Check verified recipes first, then the currently selected recipe (could be AI)
    const recipe = recipes.find((r) => r.id === activeCookingSession.recipeId) || 
                   (selectedRecipe?.id === activeCookingSession.recipeId ? selectedRecipe : null);
    
    if (recipe) {
      return <CookingMode recipe={recipe} onExit={() => setForceLanding(true)} />;
    }
  }

  return <CookLanding onResume={() => setForceLanding(false)} />;
}

function CookLanding({ onResume }: { onResume: () => void }) {
  const { setView, selectedRecipe, setSelectedRecipe, startCookingSession, activeCookingSession, userProfile, updateProfile, recipes } = useAppStore();
  const [showCrisisQuickModal, setShowCrisisQuickModal] = useState(false);
  const [crisisQuery, setCrisisQuery] = useState('');
  
  const recentRecipes = recipes.slice(0, 4);

  const handleSelectAndCook = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    startCookingSession(recipe.id);
    onResume();
  };

  const activeRecipe = activeCookingSession 
    ? (recipes.find(r => r.id === activeCookingSession.recipeId) || 
       (selectedRecipe?.id === activeCookingSession.recipeId ? selectedRecipe : null))
    : null;

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-2">Cook with AI</h1>
          <p className="text-white/40">The Command Center for your interactive kitchen.</p>
        </div>
        <button 
          onClick={() => setShowCrisisQuickModal(true)}
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all flex items-center gap-2"
        >
          <AlertCircle size={18} />
          <span className="hidden sm:inline text-sm font-bold">Crisis Solver</span>
        </button>
      </motion.div>

      {/* Resume Card */}
      {activeCookingSession && activeRecipe && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="relative rounded-3xl overflow-hidden border border-orange-500/30 bg-orange-500/5 p-6">
            <div className="absolute top-0 right-0 p-4">
              <span className="flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
              </span>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-orange-500/20 flex items-center justify-center text-4xl">
                {activeRecipe.mealType === 'breakfast' ? '🍳' : activeRecipe.mealType === 'lunch' ? '🍛' : '🥘'}
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className="text-white font-bold text-xl mb-1">Ongoing: {activeRecipe.name}</h2>
                <p className="text-white/40 text-sm">Step {activeCookingSession.currentStep + 1} of {activeRecipe.steps.length} · {Math.round((activeCookingSession.currentStep / activeRecipe.steps.length) * 100)}% complete</p>
                <div className="mt-4 flex flex-wrap justify-center sm:justify-start gap-3">
                  <Button size="md" onClick={onResume} icon={<ChefHat size={16} />}>Resume Session</Button>
                  <Button size="md" variant="secondary" onClick={() => { if(confirm('Stop and clear current session?')) { useAppStore.getState().completeCookingSession(); } }}>Stop</Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Start */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl text-white">Quick Start</h2>
              <button onClick={() => setView('recipes')} className="text-sm text-orange-400 hover:text-orange-300 font-medium">Browse all</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {recentRecipes.map((recipe) => (
                <motion.div
                  key={recipe.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectAndCook(recipe)}
                  className="flex items-center gap-4 p-4 rounded-xl border border-white/8 bg-white/4 cursor-pointer hover:border-orange-500/30 hover:bg-orange-500/5 transition-all group"
                >
                  <div className="text-2xl">{recipe.mealType === 'breakfast' ? '🍳' : recipe.mealType === 'lunch' ? '🍛' : '🥘'}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm group-hover:text-orange-300 transition-colors">{recipe.name}</h4>
                    <p className="text-white/40 text-xs mt-0.5">{Number(recipe.prepTime || 10) + Number(recipe.cookTime || 20)} min · {(recipe.steps || []).length} steps</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-orange-400">
                    <span>Cook</span>
                    <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Features */}
          <section>
            <h2 className="font-display font-bold text-xl text-white mb-4">Cooking Intelligence</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: '📸', title: 'Live Photo Check', desc: 'AI validates if you\'re on track' },
                { icon: '⏱️', title: 'Smart Timers', desc: 'Auto-calculated step timers' },
                { icon: '🎤', title: 'Voice Guidance', desc: 'Hands-free instructions' },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/6 p-5 bg-white/3">
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <h3 className="font-bold text-white text-sm mb-1">{f.title}</h3>
                  <p className="text-white/40 text-xs">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Settings Panel */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-white/4 p-6 sticky top-6">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles size={18} className="text-orange-400" />
              <h2 className="font-display font-bold text-lg text-white">Kitchen Settings</h2>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Voice Commands</p>
                  <p className="text-xs text-white/40">Hands-free navigation</p>
                </div>
                <button 
                  onClick={() => updateProfile({ voiceCommandsEnabled: !userProfile.voiceCommandsEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors relative ${userProfile.voiceCommandsEnabled ? 'bg-orange-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${userProfile.voiceCommandsEnabled ? 'translate-x-5' : ''}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Auto-Next Steps</p>
                  <p className="text-xs text-white/40">Timer completion advance</p>
                </div>
                <button 
                  onClick={() => updateProfile({ autoNextEnabled: !userProfile.autoNextEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${userProfile.autoNextEnabled ? 'bg-orange-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${userProfile.autoNextEnabled ? 'translate-x-5' : ''}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Photo Validation</p>
                  <p className="text-xs text-white/40">Real-time AI checking</p>
                </div>
                <button 
                  onClick={() => updateProfile({ photoValidationEnabled: !userProfile.photoValidationEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${userProfile.photoValidationEnabled ? 'bg-orange-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${userProfile.photoValidationEnabled ? 'translate-x-5' : ''}`} />
                </button>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs font-bold text-white/30 uppercase tracking-widest mb-3">Active Mic</p>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-white/5">
                  <div className={`w-2 h-2 rounded-full ${userProfile.voiceCommandsEnabled ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-xs text-white/60">{userProfile.voiceCommandsEnabled ? 'Listening for "Next"...' : 'Mic is disabled'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Crisis Modal */}
      <AnimatePresence>
        {showCrisisQuickModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#1a1a1a] border border-white/10 rounded-3xl w-full max-w-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2"><AlertCircle size={20} className="text-red-500" /> Instant Kitchen Help</h3>
                <button onClick={() => { setShowCrisisQuickModal(false); useAppStore.getState().setHelpResponse(null); setCrisisQuery(''); }}><X className="text-white/40 hover:text-white" /></button>
              </div>
              
              {!useAppStore.getState().helpResponse ? (
                <>
                  <p className="text-sm text-white/60 mb-4">Describe any cooking issue (e.g., "Burned my dal", "Salt is too high")</p>
                  <textarea 
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white text-sm min-h-[100px] mb-4 focus:outline-none focus:border-red-500/50"
                    placeholder="What's going wrong?"
                    value={crisisQuery}
                    onChange={(e) => setCrisisQuery(e.target.value)}
                  />
                  <Button 
                    className="w-full bg-red-600 hover:bg-red-500 border-none"
                    loading={useAppStore.getState().isHelpLoading}
                    disabled={!crisisQuery.trim()}
                    onClick={async () => {
                      if (!crisisQuery.trim()) return;
                      useAppStore.getState().setIsHelpLoading(true);
                      try {
                        const solution = await getCookingHelp(
                          crisisQuery,
                          activeCookingSession ? activeRecipe?.steps[activeCookingSession.currentStep]?.instruction || 'General cooking' : 'General kitchen work',
                          activeRecipe?.name || 'Any recipe',
                          useAppStore.getState().backendUrl
                        );
                        useAppStore.getState().setHelpResponse(solution);
                      } catch (err) {
                        toast.error('Crisis solver failed. Please try again.');
                      } finally {
                        useAppStore.getState().setIsHelpLoading(false);
                      }
                    }}
                  >
                    Get Emergency Solution
                  </Button>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
                    <p className="text-sm text-white leading-relaxed">{useAppStore.getState().helpResponse}</p>
                  </div>
                  <Button size="lg" variant="secondary" className="w-full" onClick={() => { useAppStore.getState().setHelpResponse(null); setCrisisQuery(''); }}>
                    I have another issue
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CookingMode({ recipe, onExit }: { recipe: Recipe; onExit: () => void }) {
  const {
    activeCookingSession,
    advanceCookingStep,
    completeCookingSession,
    stepValidationResult,
    setStepValidationResult,
    isValidatingStep,
    setIsValidatingStep,
    addStepImage,
    addStepFeedback,
    backendUrl,
    isHelpLoading,
    helpResponse,
    setHelpResponse,
    setIsHelpLoading,
  } = useAppStore();

  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [stepImage, setStepImage] = useState<string | null>(null);
  const [showValidation, setShowValidation] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [crisisIssue, setCrisisIssue] = useState('');
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showWebcam, setShowWebcam] = useState(false);

  const currentStepIdx = activeCookingSession?.currentStep ?? 0;
  const steps = recipe.steps || [];
  const currentStep = steps[currentStepIdx] || { id: 1, instruction: 'Preparation...' };
  const isLastStep = currentStepIdx === steps.length - 1;
  const progress = steps.length > 0 ? ((currentStepIdx) / steps.length) * 100 : 0;

  useEffect(() => {
    if (currentStep?.duration) {
      setTimer(currentStep.duration);
    }
    setStepValidationResult(null);
    setStepImage(null);
    setShowValidation(false);
  }, [currentStepIdx, currentStep?.duration, setStepValidationResult]);

  useEffect(() => {
    if (!timerRunning || timer === null) return;
    if (timer <= 0) {
      setTimerRunning(false);
      toast('⏰ Time\'s up! Check your cooking.', {
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(255,107,0,0.3)' },
      });
      return;
    }
    const interval = setInterval(() => setTimer((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timer]);

  const speakInstruction = (text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Find high-quality voices (Google, Natural, or Microsoft Premium)
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = 
      voices.find(v => v.name.includes('Google') && v.lang.includes('en-IN')) ||
      voices.find(v => v.name.includes('Google') && v.lang.includes('en-GB')) ||
      voices.find(v => v.name.includes('Natural') && v.lang.includes('en')) ||
      voices.find(v => v.name.includes('Microsoft Online')) ||
      voices.find(v => v.lang.includes('en-IN')) ||
      voices.find(v => v.lang.includes('en-GB'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.rate = 0.9; // Slightly slower for better clarity
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (voiceEnabled && currentStep) {
      setTimeout(() => speakInstruction(currentStep.instruction), 500);
    }
  }, [currentStepIdx, voiceEnabled]);

  // Voice Command Listener
  useEffect(() => {
    if (!voiceEnabled) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
      console.log('Voice Command:', command);

      if (command.includes('next') || command.includes('continue')) {
        handleNext();
        toast.success('Going to next step...', { icon: '🎙️' });
      } else if (command.includes('back') || command.includes('previous')) {
        // Implement back in store if needed, or just toast for now
        toast('Previous step command detected', { icon: '🎙️' });
      } else if (command.includes('repeat') || command.includes('say again')) {
        speakInstruction(currentStep.instruction);
        toast('Repeating instruction...', { icon: '🎙️' });
      } else if (command.includes('help') || command.includes('crisis') || command.includes('emergency')) {
        setShowCrisisModal(true);
        toast('How can I help?', { icon: '🎙️' });
      }
    };

    recognition.start();
    return () => recognition.stop();
  }, [voiceEnabled, currentStepIdx]);

  const handleCrisisSubmit = async () => {
    if (!crisisIssue.trim()) return;
    setIsHelpLoading(true);
    try {
      const solution = await getCookingHelp(
        crisisIssue,
        currentStep.instruction,
        recipe.name,
        backendUrl
      );
      setHelpResponse(solution);
      speakInstruction(solution);
    } catch (err) {
      toast.error('Crisis solver failed. Try again.');
    } finally {
      setIsHelpLoading(false);
    }
  };

  const onDropValidation = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        setStepImage(base64);
        setIsValidatingStep(true);
        setShowValidation(true);

        try {
          const feedback = await validateCookingStep(
            base64,
            currentStep.instruction,
            currentStep.expectedResult || '',
            currentStep.validationKeywords || [],
            recipe.name,
            backendUrl
          );
          setStepValidationResult(feedback);
          addStepFeedback(currentStepIdx, feedback);
          addStepImage(currentStepIdx, base64);

          if (voiceEnabled) speakInstruction(feedback);
        } catch {
          setStepValidationResult('Could not analyze photo. Continue with caution.');
        } finally {
          setIsValidatingStep(false);
        }
      };
      reader.readAsDataURL(file);
    },
    [currentStep, currentStepIdx, backendUrl, voiceEnabled]
  );

  const { getRootProps: getValProps, getInputProps: getValInputProps, isDragActive: isValDrag } = useDropzone({
    onDrop: onDropValidation,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });

  const handleNext = () => {
    if (isLastStep) {
      completeCookingSession();
    } else {
      advanceCookingStep();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const timerPercent = currentStep?.duration ? (timer! / currentStep.duration) * 100 : 100;

  return (
    <div className="pb-24 lg:pb-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-xl text-white leading-tight">{recipe.name}</h1>
          <p className="text-white/40 text-sm mt-0.5">Step {currentStepIdx + 1} of {recipe.steps.length}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onExit}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/6 border border-white/10 text-white/40 hover:text-white transition-all mr-2"
            title="Exit to Command Center"
          >
            <X size={18} />
          </button>
          <button
            onClick={() => { setVoiceEnabled(!voiceEnabled); if (!voiceEnabled && currentStep) speakInstruction(currentStep.instruction); }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
              voiceEnabled ? 'bg-orange-500/20 border-orange-500/40 text-orange-400' : 'bg-white/6 border-white/10 text-white/40'
            }`}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <MicOff size={18} />}
          </button>
          <button
            onClick={() => setShowCrisisModal(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
            title="Kitchen Crisis Help"
          >
            <AlertCircle size={18} />
          </button>
        </div>
      </div>

      {/* Voice Status */}
      {voiceEnabled && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-[10px] text-orange-400 font-bold uppercase tracking-widest">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
          </span>
          Listening for commands: "Next", "Repeat", "Help"
        </motion.div>
      )}

      {/* Progress */}
      <div>
        <div className="h-2 bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full gradient-bg rounded-full"
            initial={{ width: `${(currentStepIdx / recipe.steps.length) * 100}%` }}
            animate={{ width: `${((currentStepIdx + 1) / recipe.steps.length) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-white/30">{recipe.steps.filter((_, i) => i < currentStepIdx).length} done</span>
          <span className="text-xs text-white/30">{recipe.steps.length - currentStepIdx - 1} remaining</span>
        </div>
      </div>

      {/* Step Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIdx}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-3xl border border-white/10 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 100%)' }}
        >
          {/* Step number */}
          <div className="px-6 pt-6 pb-4 border-b border-white/6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center font-bold text-white flex-shrink-0">
                {currentStep.id}
              </div>
              <div>
                <p className="text-xs text-white/40 font-medium uppercase tracking-wide">Current Step</p>
                {currentStep.temperature && (
                  <span className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">
                    🌡️ {currentStep.temperature}
                  </span>
                )}
              </div>
              {currentStep.duration && (
                <div className="ml-auto relative w-14 h-14">
                  <svg className="w-full h-full timer-ring" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                    <circle
                      cx="28" cy="28" r="24"
                      fill="none" stroke={timerRunning ? '#ff6b00' : 'rgba(255,107,0,0.4)'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 24}`}
                      strokeDashoffset={`${2 * Math.PI * 24 * (1 - timerPercent / 100)}`}
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[11px] font-bold text-white">{timer !== null ? formatTime(timer) : `${Math.round(Number(currentStep?.duration || 60) / 60)}m`}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instruction */}
          <div className="px-6 py-5">
            <p className="text-white text-base leading-relaxed font-medium">{currentStep.instruction}</p>
          </div>

          {/* Tips & Expected Result */}
          <div className="px-6 pb-5 space-y-3">
            {currentStep.tip && (
              <div className="flex items-start gap-3 bg-yellow-500/8 border border-yellow-500/15 rounded-xl p-3">
                <Info size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-yellow-200/80 text-sm">{currentStep.tip}</p>
              </div>
            )}
            {currentStep.expectedResult && (
              <div className="flex items-start gap-3 bg-green-500/8 border border-green-500/15 rounded-xl p-3">
                <CheckCircle2 size={16} className="text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-green-400 mb-0.5">Expected Result</p>
                  <p className="text-green-200/80 text-sm">{currentStep.expectedResult}</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Timer Controls */}
      {currentStep.duration && (
        <div className="flex gap-3">
          <Button
            size="md"
            variant={timerRunning ? 'secondary' : 'primary'}
            className="flex-1"
            onClick={() => setTimerRunning(!timerRunning)}
            icon={<Clock size={16} />}
          >
            {timerRunning ? 'Pause Timer' : timer === currentStep.duration ? 'Start Timer' : 'Resume Timer'}
          </Button>
          <button
            onClick={() => { setTimer(currentStep.duration!); setTimerRunning(false); }}
            className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-white/50 hover:text-white transition-all"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      )}

      {/* Photo Validation */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-orange-400" />
          <h3 className="font-bold text-white">Validate This Step</h3>
          <span className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full ml-auto">AI Check</span>
        </div>

        {stepImage ? (
          <div className="relative rounded-2xl overflow-hidden">
            <img src={stepImage} alt="Step validation" className="w-full max-h-48 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <button
              onClick={() => { setStepImage(null); setShowValidation(false); setStepValidationResult(null); }}
              className="absolute bottom-3 right-3 text-xs px-3 py-1.5 rounded-lg bg-white/20 text-white border border-white/20 hover:bg-white/30 transition-all"
            >
              Retake Photo
            </button>
          </div>
        ) : (
          <div
            {...getValProps()}
            className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
              isValDrag ? 'border-orange-500/60 bg-orange-500/8' : 'border-white/12 bg-white/3 hover:border-orange-500/30'
            }`}
          >
            <input {...getValInputProps()} />
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                <Upload size={22} className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">Upload or Capture photo</p>
                <p className="text-white/30 text-xs mt-1">AI will check if this step looks correct</p>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <Button size="sm" icon={<Upload size={14} />}>Upload</Button>
                <div onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Camera size={14} />}
                    onClick={() => setShowWebcam(true)}
                  >
                    Take Photo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Validation Result */}
        <AnimatePresence>
          {showValidation && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="rounded-2xl border overflow-hidden"
              style={{
                borderColor: isValidatingStep ? 'rgba(255,255,255,0.1)' : stepValidationResult?.startsWith('✅') ? 'rgba(34,197,94,0.3)' : 'rgba(234,179,8,0.3)',
                background: isValidatingStep ? 'rgba(255,255,255,0.04)' : stepValidationResult?.startsWith('✅') ? 'rgba(34,197,94,0.06)' : 'rgba(234,179,8,0.06)',
              }}
            >
              {isValidatingStep ? (
                <div className="flex items-center gap-4 p-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 rounded-full border-3 border-orange-500/30 border-t-orange-500 flex-shrink-0"
                    style={{ borderWidth: '3px' }}
                  />
                  <div>
                    <p className="font-semibold text-white">Analyzing your photo...</p>
                    <p className="text-white/40 text-sm">AI is checking color, texture, and consistency</p>
                  </div>
                </div>
              ) : (
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      stepValidationResult?.startsWith('✅') ? 'bg-green-500/20' : 'bg-yellow-500/20'
                    }`}>
                      {stepValidationResult?.startsWith('✅') ? (
                        <CheckCircle2 size={18} className="text-green-400" />
                      ) : (
                        <AlertCircle size={18} className="text-yellow-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white mb-1">AI Feedback</p>
                      <p className="text-white/70 text-sm leading-relaxed">{stepValidationResult}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upcoming Steps Preview */}
      {recipe.steps.length > currentStepIdx + 1 && (
        <div className="rounded-2xl border border-white/6 bg-white/3 p-4">
          <p className="text-xs font-semibold text-white/40 mb-3">COMING UP NEXT</p>
          {recipe.steps.slice(currentStepIdx + 1, currentStepIdx + 3).map((step, i) => (
            <div key={step.id} className={`flex items-center gap-3 text-sm ${i > 0 ? 'mt-2 pt-2 border-t border-white/5' : ''}`}>
              <span className="w-6 h-6 rounded-full bg-white/6 border border-white/10 flex items-center justify-center text-xs font-bold text-white/40 flex-shrink-0">
                {step.id}
              </span>
              <p className="text-white/40 line-clamp-1">{step.instruction}</p>
            </div>
          ))}
          {/* Crisis Solver Modal */}
      <AnimatePresence>
        {showCrisisModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#1a1a1a] border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Kitchen Crisis Solver</h3>
                    <p className="text-white/40 text-xs">AI help for cooking emergencies</p>
                  </div>
                </div>
                <button onClick={() => { setShowCrisisModal(false); setHelpResponse(null); setCrisisIssue(''); }} className="text-white/20 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {!helpResponse ? (
                  <>
                    <p className="text-sm text-white/60">What happened? (e.g. "Too much salt", "Something is burning", "Gravy is too thin")</p>
                    <textarea
                      autoFocus
                      value={crisisIssue}
                      onChange={(e) => setCrisisIssue(e.target.value)}
                      placeholder="Describe your issue..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/50 min-h-[100px] text-sm"
                    />
                    <Button
                      size="lg"
                      className="w-full bg-red-600 hover:bg-red-500 border-none"
                      onClick={handleCrisisSubmit}
                      loading={isHelpLoading}
                      disabled={!crisisIssue.trim()}
                    >
                      Solve My Crisis
                    </Button>
                  </>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
                      <p className="text-sm text-white leading-relaxed">{helpResponse}</p>
                    </div>
                    <Button size="lg" variant="secondary" className="w-full" onClick={() => { setHelpResponse(null); setCrisisIssue(''); }}>
                      I have another issue
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
      )}

      {/* Next Step Button */}
      <div className="sticky bottom-20 lg:bottom-4 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent py-4">
        <Button
          size="xl"
          className="w-full"
          onClick={handleNext}
          icon={isLastStep ? <Trophy size={20} /> : <ArrowRight size={20} />}
        >
          {isLastStep ? '🎉 Complete Cooking!' : `Next: Step ${currentStepIdx + 2}`}
        </Button>
      </div>

      {/* Webcam Modal */}
      {showWebcam && (
        <WebcamCapture
          onCapture={(file) => {
            setShowWebcam(false);
            onDropValidation([file]);
          }}
          onCancel={() => setShowWebcam(false)}
        />
      )}
    </div>
  );
}

function CookComplete({ recipe }: { recipe: Recipe }) {
  const { setView, userProfile } = useAppStore();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center pb-24 lg:pb-10 space-y-8">
      {/* Celebration */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        className="relative"
      >
        <div className="text-8xl floating">🎉</div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4, type: 'spring' }}
          className="absolute -top-2 -right-2 w-10 h-10 rounded-full gradient-bg flex items-center justify-center"
        >
          <Star size={20} className="text-white" fill="white" />
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="space-y-3">
        <h1 className="font-display font-bold text-4xl text-white">You did it!</h1>
        <p className="text-white/50 text-lg">{recipe.name} is ready to eat! 🍽️</p>
      </motion.div>

      {/* Stats earned */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-3 gap-4 w-full max-w-sm"
      >
        {[
          { icon: '⭐', value: '+100', label: 'XP Earned', color: 'text-yellow-400' },
          { icon: '🔥', value: `${userProfile.cookingStreak}`, label: 'Day Streak', color: 'text-orange-400' },
          { icon: '🍽️', value: `${userProfile.totalMealsCooked}`, label: 'Total Meals', color: 'text-green-400' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/8 bg-white/4 p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, type: 'spring' }}
        className="flex items-center gap-3 px-6 py-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/8"
      >
        <Trophy size={24} className="text-yellow-400" />
        <div className="text-left">
          <p className="font-bold text-white text-sm">Badge Unlocked!</p>
          <p className="text-white/50 text-xs">Home Cook — Cooked {userProfile.totalMealsCooked} meals</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="flex flex-col gap-3 w-full max-w-xs"
      >
        <Button size="lg" onClick={() => setView('recipes')} icon={<Sparkles size={18} />} className="w-full">
          Cook Another Recipe
        </Button>
        <Button size="lg" variant="secondary" onClick={() => setView('home')} className="w-full">
          Back to Home
        </Button>
      </motion.div>
    </div>
  );
}
