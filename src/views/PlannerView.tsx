import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus, ChefHat, Clock, Trash2, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/appStore';

import Button from '../components/ui/Button';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
const MEAL_EMOJIS: Record<string, string> = { breakfast: '☀️', lunch: '☀️', dinner: '🌙' };

type MealPlan = Record<string, Record<string, string | null>>;

const defaultPlan: MealPlan = DAYS.reduce((acc, day) => {
  acc[day] = { breakfast: null, lunch: null, dinner: null };
  return acc;
}, {} as MealPlan);

export default function PlannerView() {
  const { setView, startCookingSession, setSelectedRecipe, recipes } = useAppStore();
  const [mealPlan, setMealPlan] = useState<MealPlan>(defaultPlan);
  const [selectedCell, setSelectedCell] = useState<{ day: string; meal: string } | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const handleCellClick = (day: string, meal: string) => {
    setSelectedCell({ day, meal });
    setShowPicker(true);
  };

  const handleAssignRecipe = (recipeId: string) => {
    if (!selectedCell) return;
    setMealPlan((prev) => ({
      ...prev,
      [selectedCell.day]: {
        ...prev[selectedCell.day],
        [selectedCell.meal]: recipeId,
      },
    }));
    setShowPicker(false);
    setSelectedCell(null);
  };

  const handleRemove = (day: string, meal: string) => {
    setMealPlan((prev) => ({
      ...prev,
      [day]: { ...prev[day], [meal]: null },
    }));
  };

  const handleAutoGenerate = () => {
    const shuffled = [...recipes].sort(() => Math.random() - 0.5);
    const newPlan: MealPlan = {};
    let idx = 0;
    DAYS.forEach((day) => {
      newPlan[day] = {};
      MEALS.forEach((meal) => {
        const filtered = shuffled.filter((r) => r.mealType === meal || r.mealType === 'any');
        newPlan[day][meal] = (filtered[idx % filtered.length] || shuffled[idx % shuffled.length]).id;
        idx++;
      });
    });
    setMealPlan(newPlan);
  };

  const totalCalories = Object.values(mealPlan).reduce((total, day) => {
    return total + Object.values(day).reduce((dayTotal, recipeId) => {
      if (!recipeId) return dayTotal;
      const recipe = recipes.find((r) => r.id === recipeId);
      return dayTotal + (recipe?.calories || 0);
    }, 0);
  }, 0);

  const plannedMeals = Object.values(mealPlan).flatMap((day) =>
    Object.values(day).filter(Boolean)
  ).length;

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-2">Meal Planner</h1>
          <p className="text-white/40">Plan your week. Eat with intention.</p>
        </div>
        <Button size="md" onClick={handleAutoGenerate} icon={<Sparkles size={16} />} variant="secondary">
          Auto Plan
        </Button>
      </motion.div>

      {/* Weekly stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: '📅', value: `${plannedMeals}/21`, label: 'Meals Planned' },
          { icon: '🔥', value: `${Math.round(totalCalories / 7)}`, label: 'Avg Daily kcal' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-white/8 bg-white/4 p-4 text-center">
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-lg font-bold text-white">{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="overflow-x-auto scrollbar-hide">
          <div className="min-w-[600px]">
            {/* Day headers */}
            <div className="grid grid-cols-8 gap-2 mb-3">
              <div className="text-xs text-white/30 font-semibold uppercase text-center">Meal</div>
              {DAYS.map((day) => (
                <div key={day} className="text-xs text-white/50 font-bold text-center py-2 rounded-lg bg-white/4 border border-white/6">
                  {day}
                </div>
              ))}
            </div>

            {/* Meal rows */}
            {MEALS.map((meal) => (
              <div key={meal} className="grid grid-cols-8 gap-2 mb-2">
                {/* Meal label */}
                <div className="flex items-center gap-2 text-xs text-white/40 font-semibold capitalize py-3 px-2">
                  <span>{MEAL_EMOJIS[meal]}</span>
                  <span className="hidden sm:block">{meal}</span>
                </div>

                {/* Day cells */}
                {DAYS.map((day) => {
                  const recipeId = mealPlan[day]?.[meal];
                  const recipe = recipeId ? recipes.find((r) => r.id === recipeId) : null;

                  return (
                    <motion.div
                      key={day}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleCellClick(day, meal)}
                      className={`relative rounded-xl border cursor-pointer transition-all min-h-[70px] flex flex-col items-center justify-center text-center p-2 ${
                        recipe
                          ? 'border-orange-500/25 bg-orange-500/8 hover:bg-orange-500/12'
                          : 'border-white/6 bg-white/3 hover:border-orange-500/20 hover:bg-orange-500/5'
                      }`}
                    >
                      {recipe ? (
                        <>
                          <div className="text-lg mb-1">
                            {recipe.mealType === 'breakfast' ? '🍳' : recipe.mealType === 'lunch' ? '🍛' : '🥘'}
                          </div>
                          <p className="text-[10px] text-white/70 font-medium leading-tight line-clamp-2">{recipe.name}</p>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRemove(day, meal); }}
                            className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white/10 flex items-center justify-center hover:bg-red-500/30 transition-colors opacity-0 hover:opacity-100 group-hover:opacity-100"
                          >
                            <Trash2 size={8} className="text-white" />
                          </button>
                        </>
                      ) : (
                        <Plus size={16} className="text-white/20" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Recipe Picker Modal */}
      {showPicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowPicker(false)}
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#111] p-6 max-h-[80vh] overflow-y-auto"
          >
            <h3 className="font-display font-bold text-xl text-white mb-4">
              Choose {selectedCell?.meal} for {selectedCell?.day}
            </h3>
            <div className="space-y-2">
              {recipes.filter((r) => !selectedCell || r.mealType === selectedCell.meal || r.mealType === 'any').slice(0, 8).map((recipe) => (
                <button
                  key={recipe.id}
                  onClick={() => handleAssignRecipe(recipe.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-white/8 bg-white/4 hover:bg-orange-500/8 hover:border-orange-500/25 transition-all text-left"
                >
                  <span className="text-2xl">
                    {recipe.mealType === 'breakfast' ? '🍳' : recipe.mealType === 'lunch' ? '🍛' : recipe.mealType === 'snack' ? '🥙' : '🥘'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{recipe.name}</p>
                    <p className="text-xs text-white/40">{recipe.prepTime + recipe.cookTime} min · {recipe.calories} kcal</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Today's Plan */}
      {plannedMeals > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="font-display font-bold text-xl text-white mb-4">Today's Menu</h2>
          <div className="space-y-3">
            {MEALS.map((meal) => {
              const today = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
              const recipeId = mealPlan[today]?.[meal];
              const recipe = recipeId ? recipes.find((r) => r.id === recipeId) : null;

              if (!recipe) return null;

              return (
                <div key={meal} className="flex items-center gap-4 p-4 rounded-xl border border-white/8 bg-white/4">
                  <div className="text-2xl">{MEAL_EMOJIS[meal]}</div>
                  <div className="flex-1">
                    <p className="text-xs text-white/40 capitalize">{meal}</p>
                    <p className="font-semibold text-white">{recipe.name}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-white/40">
                      <Clock size={11} /> {recipe.prepTime + recipe.cookTime} min
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSelectedRecipe(recipe);
                      startCookingSession(recipe.id);
                      setView('cook');
                    }}
                    icon={<ChefHat size={13} />}
                  >
                    Cook
                  </Button>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
