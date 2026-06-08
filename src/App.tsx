import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useAppStore } from './store/appStore';
import Navbar from './components/layout/Navbar';
import OnboardingFlow from './components/onboarding/OnboardingFlow';
import HomeView from './views/HomeView';
import ScanView from './views/ScanView';
import RecipesView from './views/RecipesView';
import CookView from './views/CookView';
import PantryView from './views/PantryView';
import PlannerView from './views/PlannerView';
import ProfileView from './views/ProfileView';
import { getAllRecipes } from './lib/api';

const VIEW_TITLES: Record<string, string> = {
  home: 'Home',
  scan: 'Scan Ingredients',
  recipes: 'Recipes',
  cook: 'Cook with AI',
  pantry: 'My Pantry',
  planner: 'Meal Planner',
  profile: 'Profile',
};

const VIEWS = {
  home: HomeView,
  scan: ScanView,
  recipes: RecipesView,
  cook: CookView,
  pantry: PantryView,
  planner: PlannerView,
  profile: ProfileView,
};

export default function App() {
  const { currentView, setView, isOnboarded, theme, setRecipes } = useAppStore();
  const validViews = ['home', 'scan', 'recipes', 'cook', 'pantry', 'planner', 'profile'];

  useEffect(() => {
    getAllRecipes()
      .then(setRecipes)
      .catch(() => setRecipes([]));
  }, [setRecipes]);

  useEffect(() => {
    const path = window.location.pathname.replace('/', '') || 'home';
    if (validViews.includes(path) && path !== currentView) {
      setView(path as any);
    }

    const handlePopState = () => {
      const newPath = window.location.pathname.replace('/', '') || 'home';
      if (validViews.includes(newPath)) {
        setView(newPath as any);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setView]);

  useEffect(() => {
    const currentPath = window.location.pathname.replace('/', '') || 'home';
    if (currentPath !== currentView && isOnboarded) {
      window.history.pushState(null, '', `/${currentView}`);
    }
    document.title = `CookMate AI — ${VIEW_TITLES[currentView] || 'Smart Kitchen'}`;
  }, [currentView, isOnboarded]);

  if (!isOnboarded) {
    return (
      <>
        <OnboardingFlow />
        <Toaster position="top-center" />
      </>
    );
  }

  const CurrentViewComponent = VIEWS[currentView as keyof typeof VIEWS] || HomeView;

  return (
    <div className={`min-h-screen bg-[#0a0a0a] text-white${theme === 'light' ? ' light' : ''}`}>
      {/* Background pattern */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,107,0,0.03) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(255,107,0,0.02) 0%, transparent 50%)',
        }} />
        <div className="absolute inset-0 noise-bg" />
      </div>

      {/* Sidebar */}
      <Navbar />

      {/* Main Content */}
      <main className="lg:pl-64 pt-14 lg:pt-0 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-6 lg:py-8 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            >
              <CurrentViewComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a1a1a',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '500',
          },
        }}
      />
    </div>
  );
}
