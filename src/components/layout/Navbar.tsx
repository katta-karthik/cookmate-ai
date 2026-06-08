import { motion } from 'framer-motion';
import { ChefHat, Home, Camera, BookOpen, UtensilsCrossed, ShoppingBasket, Calendar, User, Settings } from 'lucide-react';
import { useAppStore, AppView } from '../../store/appStore';
import { cn } from '../../utils/cn';

const NAV_ITEMS: { view: AppView; icon: React.ReactNode; label: string }[] = [
  { view: 'home', icon: <Home size={20} />, label: 'Home' },
  { view: 'scan', icon: <Camera size={20} />, label: 'Scan' },
  { view: 'recipes', icon: <BookOpen size={20} />, label: 'Recipes' },
  { view: 'cook', icon: <UtensilsCrossed size={20} />, label: 'Cook' },
  { view: 'pantry', icon: <ShoppingBasket size={20} />, label: 'Pantry' },
  { view: 'planner', icon: <Calendar size={20} />, label: 'Planner' },
  { view: 'profile', icon: <User size={20} />, label: 'Profile' },
];

export default function Navbar() {
  const { currentView, setView, userProfile } = useAppStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 flex-col z-40 border-r border-white/6">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0f0f] via-[#0a0a0a] to-[#0f0f0f]" />
        <div className="relative flex flex-col h-full p-5">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10 px-2">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.05 }}
              className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-orange-900/30"
            >
              <ChefHat size={20} className="text-white" />
            </motion.div>
            <div>
              <h1 className="font-display font-bold text-lg text-white leading-none">CookMate AI</h1>
              <p className="text-[11px] text-white/40 mt-0.5">Smart Kitchen</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavItem
                key={item.view}
                view={item.view}
                icon={item.icon}
                label={item.label}
                active={currentView === item.view}
                onClick={() => setView(item.view)}
              />
            ))}
          </nav>

          {/* User Profile Card */}
          <div className="mt-auto">
            <div
              className="flex items-center gap-3 p-3 rounded-xl glass border border-white/6 cursor-pointer hover:border-orange-500/30 transition-all"
              onClick={() => setView('profile')}
            >
              <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center text-sm font-bold text-white">
                {userProfile.name ? userProfile.name[0].toUpperCase() : '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {userProfile.name || 'Set up profile'}
                </p>
                <p className="text-xs text-white/40">{userProfile.xp} XP · {userProfile.cookingStreak}🔥</p>
              </div>
              <Settings size={14} className="text-white/30" />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/6">
        <div className="absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-xl" />
        <div className="relative flex items-center justify-around px-2 py-2 safe-area-bottom">
          {NAV_ITEMS.slice(0, 5).map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-200',
                currentView === item.view
                  ? 'text-orange-400'
                  : 'text-white/40 hover:text-white/70'
              )}
            >
              <motion.div whileTap={{ scale: 0.85 }}>
                {item.icon}
              </motion.div>
              <span className="text-[10px] font-medium">{item.label}</span>
              {currentView === item.view && (
                <motion.div
                  layoutId="mobile-nav-dot"
                  className="absolute bottom-2 w-1 h-1 rounded-full bg-orange-400"
                />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 border-b border-white/6">
        <div className="absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-xl" />
        <div className="relative flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <ChefHat size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">CookMate AI</span>
          </div>
          <button
            onClick={() => setView('profile')}
            className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-sm font-bold text-white"
          >
            {userProfile.name ? userProfile.name[0].toUpperCase() : '?'}
          </button>
        </div>
      </header>
    </>
  );
}

function NavItem({
  view,
  icon,
  label,
  active,
  onClick,
}: {
  view: AppView;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative',
        active
          ? 'text-orange-400 bg-orange-500/10 border border-orange-500/20'
          : 'text-white/50 hover:text-white/90 hover:bg-white/5'
      )}
    >
      {active && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-orange-400 rounded-r-full"
        />
      )}
      {icon}
      {label}
      {view === 'cook' && (
        <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-md bg-orange-500/20 text-orange-400 font-bold">AI</span>
      )}
    </motion.button>
  );
}
