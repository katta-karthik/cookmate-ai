import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Camera, Sparkles, ChefHat, Clock, ArrowRight, Trophy, Zap, Flame } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { COOKING_MODES } from '../data/recipes';
import type { Recipe } from '../store/appStore';
import Button from '../components/ui/Button';

import { getAllRecipes } from '../lib/api';

export default function HomeView() {
  const { userProfile, setView, detectedIngredients } = useAppStore();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHomeRecipes = async () => {
      try {
        const data = await getAllRecipes();
        setRecipes(data);
      } catch (err) {
        setRecipes([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHomeRecipes();
  }, []);

  const greeting = getGreeting();
  
  const featuredRecipes = useMemo(() => recipes.slice(0, 4), [recipes]);
  const quickRecipes = useMemo(() => 
    recipes.filter((r) => (Number(r.prepTime || 0) + Number(r.cookTime || 0)) <= 20).slice(0, 6), 
    [recipes]
  );

  return (
    <div className="space-y-10 pb-24 lg:pb-10">
      {/* Hero Section */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden border border-white/8 p-8"
          style={{
            background: 'radial-gradient(ellipse at 0% 0%, rgba(255,107,0,0.15) 0%, rgba(255,107,0,0.05) 40%, transparent 70%), linear-gradient(135deg, #111 0%, #0a0a0a 100%)',
          }}
        >
          <div className="absolute top-4 right-8 w-64 h-64 rounded-full bg-orange-500/6 blur-3xl pointer-events-none" />

          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-white/60 text-sm font-medium">
                👋 {greeting}, {userProfile.name || 'Chef'}
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl md:text-4xl text-white mb-2 leading-tight">
              What shall we cook{' '}
              <span className="gradient-text">today?</span>
            </h1>
            <p className="text-white/40 mb-8 max-w-md">
              Scan your kitchen, get personalized recipes, and cook with real-time AI guidance.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button size="lg" onClick={() => setView('scan')} icon={<Camera size={18} />} className="flex-1 sm:flex-none">
                Scan My Kitchen
              </Button>
              <Button size="lg" variant="secondary" onClick={() => setView('recipes')} icon={<Sparkles size={18} />} className="flex-1 sm:flex-none">
                Browse Recipes
              </Button>
            </div>
          </div>

          <div className="absolute top-6 right-6 text-4xl floating pointer-events-none hidden sm:block">🍛</div>
          <div className="absolute bottom-6 right-24 text-2xl floating pointer-events-none hidden sm:block" style={{ animationDelay: '1s' }}>🥘</div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { icon: '🔥', value: userProfile.cookingStreak, label: 'Day Streak', color: 'text-orange-400' },
            { icon: '🍽️', value: userProfile.totalMealsCooked, label: 'Meals Made', color: 'text-green-400' },
            { icon: '⭐', value: userProfile.xp, label: 'XP Points', color: 'text-yellow-400' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-white/8 bg-white/4 p-4 text-center"
            >
              <div className="text-xl mb-1">{stat.icon}</div>
              <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-white/40 mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Scan CTA */}
      {detectedIngredients.length === 0 && (
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div
            className="rounded-2xl border border-orange-500/20 p-6 cursor-pointer group"
            style={{ background: 'linear-gradient(135deg, rgba(255,107,0,0.08) 0%, rgba(255,107,0,0.02) 100%)' }}
            onClick={() => setView('scan')}
          >
            <div className="flex items-center gap-5">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center flex-shrink-0 shadow-lg shadow-orange-900/30"
              >
                <Camera size={28} className="text-white" />
              </motion.div>
              <div className="flex-1">
                <h3 className="font-display font-bold text-xl text-white mb-1">Scan Your Ingredients 📸</h3>
                <p className="text-white/50 text-sm">
                  Point your camera at your kitchen — AI detects everything and suggests personalized recipes instantly.
                </p>
              </div>
              <ArrowRight size={20} className="text-orange-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.section>
      )}

      {/* Detected Ingredients Summary */}
      {detectedIngredients.length > 0 && (
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-lg text-white">Your Pantry</h2>
            <button onClick={() => setView('scan')} className="text-sm text-orange-400 hover:text-orange-300 font-medium">Update</button>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/4 p-4">
            <div className="flex flex-wrap gap-2 mb-4">
              {detectedIngredients.slice(0, 8).map((ing) => (
                <span key={ing.id} className="ingredient-pill">
                  {getCategoryEmoji(ing.name, ing.category)} {ing.name}
                </span>
              ))}
              {detectedIngredients.length > 8 && (
                <span className="ingredient-pill text-white/40">+{detectedIngredients.length - 8} more</span>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => setView('recipes')} iconRight={<ArrowRight size={14} />}>
              See matching recipes
            </Button>
          </div>
        </motion.section>
      )}

      {/* Cooking Modes */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-white">Cook By Mood</h2>
          <span className="text-xs text-white/30 font-medium">9 modes</span>
        </div>
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {COOKING_MODES.map((mode) => (
            <motion.button
              key={mode.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                useAppStore.getState().setFilters({ mode: mode.id as 'quick' });
                setView('recipes');
              }}
              className="flex-shrink-0 flex flex-col items-center gap-2 px-4 py-4 rounded-xl border border-white/8 bg-white/4 hover:bg-orange-500/10 hover:border-orange-500/30 transition-all group min-w-[90px]"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{mode.icon}</span>
              <span className="text-xs font-semibold text-white/70 text-center leading-tight">{mode.description}</span>
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* Featured Recipes */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl text-white">🔥 Popular Today</h2>
          <button onClick={() => setView('recipes')} className="text-sm text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1">
            See all <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {isLoading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 rounded-2xl bg-white/5 animate-pulse border border-white/8" />
            ))
          ) : (
            featuredRecipes.map((recipe, i) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={i} />
            ))
          )}
        </div>
      </motion.section>

      {/* Quick Meals */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="flex items-center gap-2 mb-4">
          <Zap size={18} className="text-yellow-400" />
          <h2 className="font-display font-bold text-xl text-white">Under 20 Minutes</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {isLoading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="flex-shrink-0 w-48 h-32 rounded-xl bg-white/5 animate-pulse border border-white/8" />
            ))
          ) : (
            quickRecipes.map((recipe) => (
              <QuickRecipeCard key={recipe.id} recipe={recipe} />
            ))
          )}
        </div>
      </motion.section>

      {/* Cook with AI Banner */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <div
          className="rounded-2xl p-6 border border-white/8 cursor-pointer group"
          style={{ background: 'linear-gradient(135deg, rgba(88,28,135,0.4) 0%, rgba(15,15,15,0.8) 100%)' }}
          onClick={() => setView('cook')}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
              <ChefHat size={24} className="text-purple-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-display font-bold text-xl text-white">Cook with AI</h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-400 font-bold border border-purple-500/30">LIVE</span>
              </div>
              <p className="text-white/50 text-sm">Step-by-step guidance, live photo validation, timer alerts. Your AI sous-chef.</p>
            </div>
            <ArrowRight size={20} className="text-purple-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </motion.section>

      {/* Weekly Challenge */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <div className="rounded-2xl border border-yellow-500/20 p-5"
          style={{ background: 'linear-gradient(135deg, rgba(234,179,8,0.08) 0%, transparent 100%)' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <Trophy size={20} className="text-yellow-400" />
            <span className="font-semibold text-white">Weekly Challenge</span>
            <span className="ml-auto text-xs text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full border border-yellow-400/20">Active</span>
          </div>
          <p className="text-white/60 text-sm mb-4">
            Cook 5 different regional Indian recipes this week and earn the <strong className="text-yellow-400">India Explorer</strong> badge! 🇮🇳
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full gradient-bg rounded-full" style={{ width: `${(userProfile.totalMealsCooked % 5) * 20}%` }} />
            </div>
            <span className="text-xs text-white/40">{userProfile.totalMealsCooked % 5}/5</span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

function RecipeCard({ recipe, index }: { recipe: Recipe; index: number }) {
  const { setSelectedRecipe, setView } = useAppStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      onClick={() => { setSelectedRecipe(recipe); setView('recipes'); }}
      className="rounded-2xl border border-white/8 bg-white/4 overflow-hidden cursor-pointer group"
    >
      <div className="h-32 relative overflow-hidden bg-white/5">
        <div className="absolute inset-0" style={{ background: getRecipeGradient(recipe.cuisine) }} />

        
        <img 
          src={recipe.image || ''} 
          alt={recipe.name}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
          onLoad={(e) => (e.currentTarget.style.opacity = '1')}
          style={{ opacity: 0 }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        {!recipe.isAIGenerated && (
          <span className="absolute top-3 left-3 text-[10px] px-2 py-0.5 rounded-full bg-black/50 text-white/80 border border-white/10 z-10">
            {recipe.diet === 'veg' ? 'Veg' : recipe.diet === 'egg' ? 'Egg' : 'Non-Veg'}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display font-bold text-white text-base leading-tight group-hover:text-orange-300 transition-colors mb-1">
          {recipe.name}
        </h3>
        <p className="text-white/40 text-xs line-clamp-2 mb-3">{recipe.description}</p>
        <div className="flex items-center gap-3 text-xs text-white/40">
          <span className="flex items-center gap-1"><Clock size={11} /> {Number(recipe.prepTime || 10) + Number(recipe.cookTime || 20)}m</span>
          <span>·</span>
          <span>{recipe.difficulty}</span>
          <span>·</span>
          <span>{recipe.calories} kcal</span>
          {recipe.successScore && <><span>·</span><span className="text-green-400">{recipe.successScore}% ✓</span></>}
        </div>
      </div>
    </motion.div>
  );
}

function QuickRecipeCard({ recipe }: { recipe: Recipe }) {
  const { setSelectedRecipe, setView } = useAppStore();
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => { setSelectedRecipe(recipe); setView('recipes'); }}
      className="flex-shrink-0 w-48 rounded-xl border border-white/8 bg-white/4 overflow-hidden cursor-pointer"
    >
      <div className="h-24 relative overflow-hidden bg-white/5">
        <div className="absolute inset-0" style={{ background: getRecipeGradient(recipe.cuisine) }} />

        <img 
          src={recipe.image || ''} 
          alt={recipe.name}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
          onLoad={(e) => (e.currentTarget.style.opacity = '1')}
          style={{ opacity: 0 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-white text-sm leading-tight mb-1">{recipe.name}</h4>
        <div className="flex items-center gap-1 text-xs text-orange-400">
          <Zap size={10} /><span>{Number(recipe.prepTime || 10) + Number(recipe.cookTime || 20)} min</span>
        </div>
      </div>
    </motion.div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Late Night Chef';
}

function getCategoryEmoji(name: string, category: string) {
  const n = name.toLowerCase();
  if (n.includes('onion')) return '🧅';
  if (n.includes('tomato')) return '🍅';
  if (n.includes('potato')) return '🥔';
  if (n.includes('garlic')) return '🧄';
  if (n.includes('ginger')) return '🫚';
  if (n.includes('egg')) return '🥚';
  if (n.includes('milk')) return '🥛';
  if (n.includes('butter')) return '🧈';
  if (n.includes('paneer') || n.includes('cheese')) return '🧀';
  if (n.includes('salt')) return '🧂';

  const map: Record<string, string> = {
    vegetable: '🥦', protein: '💪', grain: '🌾',
    dairy: '🥛', spice: '🌶️', oil: '🫒', other: '📦',
  };
  return map[category] || '🥘';
}

function getRecipeGradient(cuisine: string) {
  const map: Record<string, string> = {
    'North Indian': 'linear-gradient(135deg, #8B1A1A 0%, #CC3300 100%)',
    'Punjabi': 'linear-gradient(135deg, #7C4700 0%, #D4790A 100%)',
    'Mughlai': 'linear-gradient(135deg, #2C1A00 0%, #8B5E00 100%)',
    'South Indian': 'linear-gradient(135deg, #1A4700 0%, #2D7A00 100%)',
    'Indian Street': 'linear-gradient(135deg, #4A1A00 0%, #8B3A00 100%)',
    'Indo-Chinese': 'linear-gradient(135deg, #001A4A 0%, #003D8B 100%)',
    'Fusion': 'linear-gradient(135deg, #1A003D 0%, #6B008B 100%)',
    'Pan-Indian': 'linear-gradient(135deg, #1A1A00 0%, #6B5B00 100%)',
  };
  return map[cuisine] || 'linear-gradient(135deg, #1A1A1A 0%, #333 100%)';
}

function getRecipeEmoji(mealType: string, diet: string) {
  if (diet === 'non-veg' && mealType === 'lunch') return '🍗';
  if (diet === 'non-veg') return '🥩';
  if (mealType === 'breakfast') return '🍳';
  if (mealType === 'lunch') return '🍛';
  if (mealType === 'dinner') return '🥘';
  if (mealType === 'snack') return '🥙';
  return '🍽️';
}
