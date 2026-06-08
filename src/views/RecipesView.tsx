import { useState, useMemo, useEffect, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Clock, Flame, Star, Heart, ChefHat, Sparkles,
  ArrowRight, X, Check, UtensilsCrossed, Zap, Users, BarChart3, Plus, ShoppingBag
} from 'lucide-react';
import React from 'react';
import { useAppStore } from '../store/appStore';
import type { Recipe, Ingredient } from '../store/appStore';
import { COOKING_MODES } from '../data/recipes';
import { generateAIRecipes, getMatchingRecipes, getAllRecipes } from '../lib/api';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

export default function RecipesView() {
  const {
    detectedIngredients,
    selectedRecipe,
    setSelectedRecipe,
    setView,
    filters,
    setFilters,
    isGeneratingRecipes,
    setIsGeneratingRecipes,
    userProfile,
    backendUrl,
    favoriteRecipes,
    toggleFavorite,
    startCookingSession,
    shoppingList,
    addToShoppingList,
    pantryItems,
  } = useAppStore();

  const [verifiedRecipes, setVerifiedRecipes] = useState<Recipe[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [aiRecipes, setAiRecipes] = useState<Recipe[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'verified' | 'ai'>('verified');
  const [showFilters, setShowFilters] = useState(false);
  const [aiRecipeCount, setAiRecipeCount] = useState(3);

  const fetchRecipes = async () => {
    setIsFetching(true);
    setFetchError(null);
    try {
      const data = await getAllRecipes(filters);
      setVerifiedRecipes(data);
    } catch (err) {
      setFetchError('Failed to connect to the database. Please try again later.');
      setVerifiedRecipes([]);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [filters]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('generate') === 'true' && detectedIngredients.length > 0) {
      // We don't auto-generate anymore so the user can pick their count (1-5)
      // Just clean up the URL
      window.history.replaceState({}, '', '/recipes');
      
      // Focus the generator section
      const el = document.getElementById('ai-generator-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [detectedIngredients.length]); // Only on mount


  const filteredRecipes = useMemo(() => {
    const ingredientsToMatch = detectedIngredients.length > 0 ? detectedIngredients : pantryItems.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category as any,
      inPantry: true
    }));

    let base = ingredientsToMatch.length > 0
      ? getMatchingRecipes(ingredientsToMatch, verifiedRecipes, filters)
      : verifiedRecipes;

    if (searchQuery) {
      base = base.filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.tags.some((t) => t.includes(searchQuery.toLowerCase()))
      );
    }

    if (filters.mealType !== 'any') base = base.filter((r) => r.mealType === filters.mealType);
    if (filters.diet !== 'any') base = base.filter((r) => r.diet === filters.diet);
    if (filters.maxTime < 120) base = base.filter((r) => r.prepTime + r.cookTime <= filters.maxTime);
    if (filters.difficulty !== 'any') base = base.filter((r) => r.difficulty === filters.difficulty);
    if (filters.mode) base = base.filter((r) => r.tags.includes(filters.mode!));

    return base;
  }, [detectedIngredients, pantryItems, verifiedRecipes, searchQuery, filters]);

  const handleGenerateAI = async () => {
    const ingredientsToUse = detectedIngredients.length > 0 ? detectedIngredients : pantryItems.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category as any,
      inPantry: true
    }));

    if (ingredientsToUse.length === 0) {
      toast('Please scan ingredients or add to pantry first!', {
        icon: '📸',
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
      });
      setView('scan');
      return;
    }

    setIsGeneratingRecipes(true);
    const toastId = toast.loading('🥘 AI is brainstorming recipes for you...', {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
    });

    try {
      const recipes = await generateAIRecipes(
        ingredientsToUse,
        {
          skillLevel: userProfile.skillLevel,
          diet: userProfile.diet,
          maxTime: filters.maxTime,
          spiceLevel: userProfile.spiceLevel,
          mode: filters.mode
        },
        backendUrl,
        aiRecipeCount
      );
      setAiRecipes(recipes);
      setActiveTab('ai');
      toast.success('Done! Check out your custom recipes.', {
        id: toastId,
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
      });
    } catch (error) {
      toast.error('Failed to generate recipes. Try again later.', {
        id: toastId,
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(239,68,68,0.3)' },
      });
    } finally {
      setIsGeneratingRecipes(false);
    }
  };

  if (selectedRecipe) {
    return (
      <RecipeDetailView
        recipe={selectedRecipe}
        onBack={() => setSelectedRecipe(null)}
        onStartCooking={() => {
          startCookingSession(selectedRecipe.id);
          setView('cook');
        }}
        isFavorite={favoriteRecipes.includes(selectedRecipe.id)}
        onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
        detectedIngredients={detectedIngredients}
        addToShoppingList={addToShoppingList}
        shoppingList={shoppingList}
      />
    );
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-white mb-2">Recipes</h1>
        <p className="text-white/40">
          {detectedIngredients.length > 0
            ? `${filteredRecipes.length} recipes match your ${detectedIngredients.length} ingredients`
            : `${verifiedRecipes.length} verified Indian recipes`}
        </p>
      </motion.div>

      {/* AI Generation CTA */}
      <motion.div id="ai-generator-section" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div
          className="rounded-2xl border border-purple-500/20 p-5"
          style={{ background: 'linear-gradient(135deg, rgba(88,28,135,0.25) 0%, rgba(15,15,15,0.8) 100%)' }}
        >
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
              <Sparkles size={22} className="text-purple-400" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-bold text-white mb-0.5">Generate AI Recipes</h3>
              <p className="text-white/40 text-sm">Personalized recipes based on your ingredients & preferences</p>
            </div>
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    onClick={() => setAiRecipeCount(num)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                      aiRecipeCount === num ? 'gradient-bg text-white' : 'text-white/40 hover:text-white/60'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Recipe Count</p>
            </div>

            <Button 
              onClick={handleGenerateAI} 
              loading={isGeneratingRecipes} 
              icon={isGeneratingRecipes ? null : <Sparkles size={20} className="text-purple-400" />}
              className="w-full sm:w-auto bg-purple-600 hover:bg-purple-500 border-none shadow-lg shadow-purple-900/20"
            >
              Generate
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Tab Toggle */}
      <div className="flex gap-2 p-1 bg-white/4 rounded-xl border border-white/8">
        <button
          onClick={() => setActiveTab('verified')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'verified' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
          }`}
        >
          ✅ Verified ({filteredRecipes.length})
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'ai' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'text-white/40 hover:text-white/70'
          }`}
        >
          ✨ AI Generated ({aiRecipes.length})
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search recipes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-orange-500/40 focus:bg-orange-500/5 transition-all"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center gap-2 ${
            showFilters ? 'bg-orange-500/15 border-orange-500/40 text-orange-400' : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Filter size={16} />
          Filter
        </button>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-5 p-5 rounded-2xl bg-white/4 border border-white/8"
          >
            {/* Meal Type */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Meal Type</p>
              <div className="flex flex-wrap gap-2">
                {['any', 'breakfast', 'lunch', 'dinner', 'snack'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilters({ mealType: type as 'any' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                      filters.mealType === type ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {type === 'any' ? 'All Meals' : type}
                  </button>
                ))}
              </div>
            </div>

            {/* Diet */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Diet Type</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'any', label: 'All' },
                  { id: 'veg', label: '🟢 Veg' },
                  { id: 'egg', label: '🟡 Egg' },
                  { id: 'non-veg', label: '🔴 Non-Veg' },
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setFilters({ diet: d.id as 'any' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      filters.diet === d.id ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Time */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Max Cook Time: {filters.maxTime === 120 ? 'Any' : `${filters.maxTime} min`}</p>
              <div className="flex gap-2">
                {[15, 20, 30, 45, 60, 120].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilters({ maxTime: t })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      filters.maxTime === t ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {t === 120 ? 'Any' : `${t}m`}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Difficulty</p>
              <div className="flex gap-2">
                {['any', 'beginner', 'intermediate', 'advanced'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setFilters({ difficulty: d as 'any' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                      filters.difficulty === d ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {d === 'any' ? 'All Levels' : d}
                  </button>
                ))}
              </div>
            </div>

            {/* Cooking Modes */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Cooking Mode</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters({ mode: null })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    !filters.mode ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                  }`}
                >
                  All
                </button>
                {COOKING_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setFilters({ mode: mode.id as any })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      filters.mode === mode.id ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {mode.icon} {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Indian Regions */}
            <div>
              <p className="text-xs font-semibold text-white/50 mb-3">Indian Regions</p>
              <div className="flex flex-wrap gap-2">
                {['any', 'Andhra', 'Assamese', 'Awadhi', 'Bengali', 'Bihari', 'Goan', 'Gujarati', 'Karnataka', 'Kashmiri', 'Kerala', 'Maharashtrian', 'Odia', 'Punjabi', 'Rajasthani', 'Tamil Nadu', 'Telangana'].map((region) => (
                  <button
                    key={region}
                    onClick={() => setFilters({ region })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      filters.region === region ? 'gradient-bg border-orange-500/40 text-white' : 'border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    {region === 'any' ? 'All Regions' : region}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => { setFilters({ mealType: 'any', diet: 'any', maxTime: 120, difficulty: 'any', mode: null, region: 'any' }); setShowFilters(false); }}
              className="text-xs text-orange-400 hover:text-orange-300 font-medium"
            >
              Clear All Filters
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recipe Grid */}
      <AnimatePresence mode="wait">
        {activeTab === 'verified' ? (
          <motion.div key="verified" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {isFetching ? (
              <div className="flex flex-col items-center justify-center py-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-10 h-10 border-2 border-orange-500/20 border-t-orange-500 rounded-full mb-4"
                />
                <p className="text-white/40 text-sm font-medium">Fetching authentic recipes...</p>
              </div>
            ) : fetchError ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-4">⚠️</div>
                <h3 className="font-display font-bold text-xl text-white mb-2">Connection Error</h3>
                <p className="text-red-400/80 text-sm mb-4">{fetchError}</p>
                <Button onClick={fetchRecipes} variant="secondary">
                  Retry Connection
                </Button>
              </div>
            ) : filteredRecipes.length === 0 ? (

              <div className="text-center py-16">
                <div className="text-4xl mb-4">🔍</div>
                <h3 className="font-display font-bold text-xl text-white mb-2">No recipes found</h3>
                <p className="text-white/40 text-sm">Try adjusting your filters or scan more ingredients</p>
                <Button className="mt-6" onClick={() => setFilters({ mealType: 'any', diet: 'any', maxTime: 120, difficulty: 'any', mode: null })}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRecipes.map((recipe, i) => {
                  const ingredientsToMatch = detectedIngredients.length > 0 ? detectedIngredients : pantryItems.map(p => ({
                    id: p.id,
                    name: p.name,
                    category: p.category as any,
                    inPantry: true
                  }));
                  let matchPercentage = 0;
                  if (ingredientsToMatch.length > 0) {
                    const has = ingredientsToMatch.map(ing => ing.name.toLowerCase());
                    const matchedCount = recipe.ingredients.filter(ing => 
                      has.some(h => ing.name.toLowerCase().includes(h) || h.includes(ing.name.toLowerCase().split(' ')[0]))
                    ).length;
                    matchPercentage = Math.round((matchedCount / recipe.ingredients.length) * 100);
                  }

                  return (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      index={i}
                      isFavorite={favoriteRecipes.includes(recipe.id)}
                      onToggleFavorite={() => toggleFavorite(recipe.id)}
                      onSelect={() => setSelectedRecipe(recipe)}
                      matchPercentage={matchPercentage > 0 ? matchPercentage : undefined}
                    />
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="ai" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {aiRecipes.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-4 floating">✨</div>
                <h3 className="font-display font-bold text-xl text-white mb-2">No AI recipes yet</h3>
                <p className="text-white/40 text-sm mb-6">Scan your ingredients and generate personalized recipes</p>
                <Button onClick={handleGenerateAI} loading={isGeneratingRecipes} icon={<Sparkles size={16} />}>
                  Generate Now
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-purple-500/10 border border-purple-500/20 px-4 py-3">
                  <p className="text-sm text-purple-300 font-medium">
                    ✨ These recipes were generated specifically for your {detectedIngredients.length} ingredients and{' '}
                    {userProfile.skillLevel} skill level.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiRecipes.map((recipe, i) => {
                    const ingredientsToMatch = detectedIngredients.length > 0 ? detectedIngredients : pantryItems.map(p => ({
                      id: p.id,
                      name: p.name,
                      category: p.category as any,
                      inPantry: true
                    }));
                    let matchPercentage = 0;
                    if (ingredientsToMatch.length > 0) {
                      const has = ingredientsToMatch.map(ing => ing.name.toLowerCase());
                      const matchedCount = recipe.ingredients.filter(ing => 
                        has.some(h => ing.name.toLowerCase().includes(h) || h.includes(ing.name.toLowerCase().split(' ')[0]))
                      ).length;
                      matchPercentage = Math.round((matchedCount / recipe.ingredients.length) * 100);
                    }

                    return (
                      <RecipeCard
                        key={recipe.id}
                        recipe={recipe}
                        index={i}
                        isFavorite={favoriteRecipes.includes(recipe.id)}
                        onToggleFavorite={() => toggleFavorite(recipe.id)}
                        onSelect={() => setSelectedRecipe(recipe)}
                        matchPercentage={matchPercentage > 0 ? matchPercentage : undefined}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecipeCard({
  recipe, index, isFavorite, onToggleFavorite, onSelect, matchPercentage
}: {
  recipe: Recipe; index: number; isFavorite: boolean; onToggleFavorite: () => void; onSelect: () => void; matchPercentage?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-white/8 bg-white/4 overflow-hidden cursor-pointer group"
      onClick={onSelect}
    >
      {/* Header */}
      <div className="h-40 relative overflow-hidden bg-white/5">
        <div className="absolute inset-0" style={{ background: getRecipeGradient(recipe.cuisine) }} />

        
        <img 
          src={recipe.image || ''} 
          alt={recipe.name}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
          onLoad={(e) => (e.currentTarget.style.opacity = '1')}
          style={{ opacity: 0 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />



        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isFavorite ? 'bg-red-500/30 text-red-400' : 'bg-black/40 text-white/50 hover:text-red-400'
          }`}
        >
          <Heart size={14} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
          <div className="flex gap-2">
            {!recipe.isAIGenerated && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-black/50 text-white/80 border border-white/10">
                {recipe.diet === 'veg' ? 'Veg' : recipe.diet === 'egg' ? 'Egg' : 'Non-Veg'}
              </span>
            )}
            {recipe.isAIGenerated && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/60 text-white border border-purple-400/30">✨ AI</span>
            )}
          </div>
          {matchPercentage !== undefined && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full border shadow-lg font-bold ${
              matchPercentage >= 80 ? 'bg-green-500/90 text-white border-green-400/50 shadow-green-900/50' : 
              matchPercentage >= 50 ? 'bg-yellow-500/90 text-white border-yellow-400/50 shadow-yellow-900/50' : 
              'bg-red-500/90 text-white border-red-400/50 shadow-red-900/50'
            }`}>
              {matchPercentage}% Match
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-display font-bold text-white text-base leading-tight group-hover:text-orange-300 transition-colors">
              {recipe.name}
            </h3>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 bg-yellow-500/10 px-2 py-1 rounded-lg">
            <Star size={11} fill="currentColor" className="text-yellow-400" />
            <span className="text-xs text-yellow-400 font-semibold">{Number(recipe.rating || 5.0).toFixed(1)}</span>
          </div>
        </div>

        <p className="text-white/40 text-xs line-clamp-2 mb-4">{recipe.description || 'No description available.'}</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: <Clock size={11} />, value: `${Number(recipe.prepTime || 10) + Number(recipe.cookTime || 20)}m`, label: 'Time' },
            { icon: <Flame size={11} />, value: Number(recipe.calories || 350), label: 'kcal' },
            { icon: <BarChart3 size={11} />, value: recipe.difficulty === 'beginner' ? 'Easy' : recipe.difficulty === 'intermediate' ? 'Med' : 'Hard', label: 'level' },
          ].map((stat) => (
            <div key={stat.label} className="text-center rounded-lg bg-white/4 border border-white/6 py-2">
              <div className="flex items-center justify-center gap-0.5 text-white/40 mb-0.5">{stat.icon}</div>
              <p className="text-white text-xs font-bold">{stat.value}</p>
              <p className="text-white/30 text-[10px]">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(recipe.tags || []).slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/6 border border-white/8 text-white/50 capitalize">
              {tag}
            </span>
          ))}
        </div>

        {/* Action */}
        <div className="flex items-center gap-2">
          <Button size="sm" className="flex-1" icon={<UtensilsCrossed size={13} />} onClick={onSelect}>
            View Recipe
          </Button>
          <div className="flex items-center gap-1.5 text-xs text-white/40">
            <Zap size={11} />
            <span>{recipe.prepTime + recipe.cookTime} min</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function RecipeDetailView({
  recipe, onBack, onStartCooking, isFavorite, onToggleFavorite, detectedIngredients, addToShoppingList, shoppingList
}: {
  recipe: Recipe; 
  onBack: () => void; 
  onStartCooking: () => void; 
  isFavorite: boolean; 
  onToggleFavorite: () => void;
  detectedIngredients: Ingredient[];
  addToShoppingList: (item: string) => void;
  shoppingList: string[];
}) {
  const [activeSection, setActiveSection] = useState<'ingredients' | 'steps'>('ingredients');
  const [showSubstitutes, setShowSubstitutes] = useState<string | null>(null);

  const missingIngredients = useMemo(() => {
    const has = detectedIngredients.map(i => i.name.toLowerCase());
    return recipe.ingredients.filter(ing => 
      !has.some(h => ing.name.toLowerCase().includes(h) || h.includes(ing.name.toLowerCase().split(' ')[0]))
    );
  }, [recipe.ingredients, detectedIngredients]);

  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="pb-24 lg:pb-10">
      {/* Back button */}
      <button onClick={onBack} className="flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors text-sm font-medium">
        <ArrowRight size={16} className="rotate-180" /> Back to Recipes
      </button>

      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden mb-6 h-96 shadow-2xl shadow-black/50 bg-white/5">
        <div className="absolute inset-0" style={{ background: getRecipeGradient(recipe.cuisine) }} />


        
        <img 
          src={recipe.image || ''} 
          alt={recipe.name}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
          onLoad={(e) => (e.currentTarget.style.opacity = '1')}
          style={{ opacity: 0 }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />



        <div className="absolute bottom-5 left-5 right-5">
          <div className="flex items-center gap-2 mb-2">
            {!recipe.isAIGenerated && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-black/50 text-white/80 border border-white/10">
                {recipe.diet === 'veg' ? 'Veg' : recipe.diet === 'egg' ? 'Egg' : 'Non-Veg'}
              </span>
            )}
            {recipe.regionSpecific && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/40 text-orange-200 border border-orange-500/30">
                {recipe.regionSpecific}
              </span>
            )}
          </div>
          <h1 className="font-display font-bold text-2xl text-white">{recipe.name}</h1>
        </div>
        <button
          onClick={onToggleFavorite}
          className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            isFavorite ? 'bg-red-500/40 text-red-400' : 'bg-black/40 text-white/60 hover:text-red-400'
          }`}
        >
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {[
          { icon: '⏱️', value: `${Number(recipe.prepTime || 10) + Number(recipe.cookTime || 20)}m`, label: 'Total Time' },
          { icon: '🔥', value: recipe.calories || 350, label: 'Calories' },
          { icon: '💪', value: `${recipe.protein || 12}g`, label: 'Protein' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white/4 border border-white/8 p-3 text-center">
            <div className="text-lg mb-1">{stat.icon}</div>
            <p className="text-white font-bold text-sm">{stat.value}</p>
            <p className="text-white/30 text-[10px] mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      <p className="text-white/60 text-sm leading-relaxed mb-6">{recipe.description || 'No description available for this recipe.'}</p>

      {/* Missing Ingredients Alert */}
      {missingIngredients.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <ShoppingBag size={16} className="text-orange-400" />
            <h3 className="text-sm font-bold text-orange-400 uppercase tracking-wider">Missing {missingIngredients.length} Ingredients</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {missingIngredients.map(ing => (
              <div key={ing.name} className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-full pl-3 pr-1 py-1">
                <span className="text-xs text-white/70">{ing.name}</span>
                <button 
                  onClick={() => {
                    addToShoppingList(ing.name);
                    toast.success(`Added ${ing.name} to shopping list!`);
                  }}
                  disabled={shoppingList.includes(ing.name)}
                  className={`p-1 rounded-full transition-all ${shoppingList.includes(ing.name) ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/40 hover:bg-white/20 hover:text-white'}`}
                >
                  {shoppingList.includes(ing.name) ? <Check size={12} /> : <Plus size={12} />}
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-white/4 rounded-xl border border-white/8 mb-6">
        {(['ingredients', 'steps'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSection(tab)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all capitalize ${
              activeSection === tab ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {tab === 'ingredients' ? `🛒 Ingredients (${(recipe.ingredients || []).length})` : `📋 Steps (${(recipe.steps || []).length})`}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeSection === 'ingredients' ? (
          <motion.div key="ingredients" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2 mb-8">
            {(recipe.ingredients || []).map((ing, i) => (
              <Fragment key={`ing-${i}`}>
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
                    ing?.optional ? 'bg-white/2 border-white/5' : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${ing?.optional ? 'bg-white/20' : 'bg-orange-400'}`} />
                    <span className={`text-sm font-medium ${ing?.optional ? 'text-white/40' : 'text-white'}`}>{ing?.name || 'Unknown Ingredient'}</span>
                    {ing?.optional && <span className="text-[10px] text-white/25 border border-white/10 px-1.5 py-0.5 rounded">optional</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-white/50">{ing?.quantity || 'To taste'}</span>
                    {missingIngredients.some(m => m.name === ing.name) && (
                      <button 
                        onClick={() => setShowSubstitutes(showSubstitutes === ing.name ? null : ing.name)}
                        className="text-[10px] font-bold text-purple-400 hover:text-purple-300 uppercase tracking-tighter"
                      >
                        Substitute?
                      </button>
                    )}
                  </div>
                </motion.div>
              
              {showSubstitutes === ing.name && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mx-4 mb-2 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-200"
                >
                  <p className="font-bold mb-1 uppercase tracking-widest text-[9px] text-purple-400">AI Suggested Substitutes</p>
                  {ing.name.toLowerCase().includes('paneer') ? 'Try Tofu, Halloumi, or extra thick Curd cubes.' : 
                   ing.name.toLowerCase().includes('chicken') ? 'Try Soya Chunks, Mushroom, or Jackfruit.' :
                   ing.name.toLowerCase().includes('cream') ? 'Try Coconut Milk or Cashew Paste.' :
                   'You can likely skip this or use a similar vegetable available in your pantry.'}
                </motion.div>
              )}
            </Fragment>
          ))}
        </motion.div>
        ) : (
          <motion.div key="steps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4 mb-8">
            {(recipe.steps || []).map((step, i) => (
              <motion.div
                key={step?.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                    {step?.id || (i + 1)}
                  </div>
                  {i < (recipe.steps || []).length - 1 && <div className="w-0.5 h-full bg-gradient-to-b from-orange-500/40 to-transparent mt-2 min-h-[2rem]" />}
                </div>
                <div className="flex-1 pb-4">
                  <div className="rounded-xl bg-white/4 border border-white/8 p-4">
                    <p className="text-white text-sm leading-relaxed mb-3">{step?.instruction || 'No instruction provided.'}</p>
                    {step?.duration && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-lg mr-2">
                        <Clock size={11} /> {Math.round(Number(step.duration) / 60)} min
                      </span>
                    )}
                    {step?.temperature && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-lg mr-2">
                        🌡️ {step.temperature}
                      </span>
                    )}
                    {step?.tip && (
                      <div className="mt-3 flex items-start gap-2 text-xs text-yellow-400/80 bg-yellow-500/8 border border-yellow-500/15 rounded-lg p-3">
                        <span className="text-sm flex-shrink-0">💡</span>
                        <p>{step.tip}</p>
                      </div>
                    )}
                    {step?.expectedResult && (
                      <div className="mt-2 flex items-start gap-2 text-xs text-green-400/80 bg-green-500/8 border border-green-500/15 rounded-lg p-3">
                        <Check size={12} className="flex-shrink-0 mt-0.5" />
                        <p>Expected: {step.expectedResult}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Start Cooking CTA */}
      <div className="sticky bottom-20 lg:bottom-0 py-4 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/95 to-transparent">
        <Button size="xl" className="w-full" onClick={onStartCooking} icon={<ChefHat size={20} />} iconRight={<ArrowRight size={18} />}>
          Cook with AI Guidance
        </Button>
        <p className="text-center text-xs text-white/25 mt-2">Step-by-step AI coaching + live photo validation</p>
      </div>
    </motion.div>
  );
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
