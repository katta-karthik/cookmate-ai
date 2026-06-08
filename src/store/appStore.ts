import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'any';
export type DietType = 'veg' | 'non-veg' | 'egg' | 'any';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type CookingMode = 'quick' | 'healthy' | 'budget' | 'hostel' | 'gym' | 'diabetic' | 'leftover' | 'festival' | 'mom';
export type AppView = 'home' | 'scan' | 'recipes' | 'cook' | 'pantry' | 'planner' | 'profile';

export interface Ingredient {
  id: string;
  name: string;
  quantity?: string;
  category: 'protein' | 'vegetable' | 'grain' | 'dairy' | 'spice' | 'oil' | 'other';
  inPantry: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  image?: string;
  description: string;
  cuisine: string;
  mealType: MealType;
  diet: DietType;
  difficulty: SkillLevel;
  prepTime: number;
  cookTime: number;
  servings: number;
  calories: number;
  protein: number;
  tags: string[];
  ingredients: { name: string; quantity: string; optional?: boolean }[];
  steps: CookingStep[];
  rating: number;
  reviews: number;
  isAIGenerated?: boolean;
  successScore?: number;
  regionSpecific?: string;
  isFavorite?: boolean;
  budget?: 'low' | 'medium' | 'high';
}

export interface CookingStep {
  id: number;
  instruction: string;
  duration?: number;
  tip?: string;
  expectedResult?: string;
  imageHint?: string;
  temperature?: string;
  validationKeywords?: string[];
}

export interface PantryItem {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  category: string;
  expiryDays?: number;
  addedAt: Date;
}

export interface CookingSession {
  recipeId: string;
  currentStep: number;
  startedAt: Date;
  completedSteps: number[];
  stepImages: Record<number, string>;
  stepFeedback: Record<number, string>;
  isComplete: boolean;
}

export interface UserProfile {
  name: string;
  skillLevel: SkillLevel;
  diet: DietType;
  spiceLevel: 'mild' | 'medium' | 'hot' | 'extra-hot';
  healthGoal?: string;
  budget: 'low' | 'medium' | 'high';
  cookingStreak: number;
  totalMealsCooked: number;
  xp: number;
  badges: string[];
  preferredLanguage: 'en';
  voiceCommandsEnabled: boolean;
  autoNextEnabled: boolean;
  photoValidationEnabled: boolean;
}

interface AppState {
  // View
  currentView: AppView;
  theme: 'dark' | 'light';
  
  // Onboarding
  isOnboarded: boolean;
  userProfile: UserProfile;
  
  // Ingredients
  detectedIngredients: Ingredient[];
  uploadedImage: string | null;
  isAnalyzing: boolean;
  
  // Recipes
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  isGeneratingRecipes: boolean;
  filters: {
    mealType: MealType;
    diet: DietType;
    maxTime: number;
    difficulty: SkillLevel | 'any';
    mode: CookingMode | null;
    region: string | 'any';
  };
  
  // Cooking Session
  activeCookingSession: CookingSession | null;
  isValidatingStep: boolean;
  stepValidationResult: string | null;
  
  // Pantry
  pantryItems: PantryItem[];
  
  // API
  backendUrl: string;
  
  // Favorites
  favoriteRecipes: string[];
  
  // Cooking Help (Crisis Solver)
  isHelpLoading: boolean;
  helpResponse: string | null;
  
  // Shopping List
  shoppingList: string[];
  
  // Actions
  setView: (view: AppView) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setOnboarded: (value: boolean) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setDetectedIngredients: (ingredients: Ingredient[]) => void;
  addIngredient: (ingredient: Ingredient) => void;
  removeIngredient: (id: string) => void;
  setUploadedImage: (image: string | null) => void;
  setIsAnalyzing: (value: boolean) => void;
  setRecipes: (recipes: Recipe[]) => void;
  setSelectedRecipe: (recipe: Recipe | null) => void;
  setIsGeneratingRecipes: (value: boolean) => void;
  setFilters: (filters: Partial<AppState['filters']>) => void;
  startCookingSession: (recipeId: string) => void;
  advanceCookingStep: () => void;
  completeCookingSession: () => void;
  setStepValidationResult: (result: string | null) => void;
  setIsValidatingStep: (value: boolean) => void;
  addStepImage: (step: number, image: string) => void;
  addStepFeedback: (step: number, feedback: string) => void;
  addPantryItem: (item: PantryItem) => void;
  removePantryItem: (id: string) => void;
  updatePantryItem: (id: string, updates: Partial<PantryItem>) => void;
  setBackendUrl: (url: string) => void;
  toggleFavorite: (recipeId: string) => void;
  setHelpResponse: (response: string | null) => void;
  setIsHelpLoading: (value: boolean) => void;
  deductPantryIngredients: (recipe: Recipe) => void;
  addToShoppingList: (item: string) => void;
  removeFromShoppingList: (item: string) => void;
  clearShoppingList: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, _get) => ({
      currentView: 'home',
      theme: 'dark',
      isOnboarded: false,
      userProfile: {
        name: '',
        skillLevel: 'beginner',
        diet: 'veg',
        spiceLevel: 'medium',
        budget: 'medium',
        cookingStreak: 0,
        totalMealsCooked: 0,
        xp: 0,
        badges: [],
        preferredLanguage: 'en',
        voiceCommandsEnabled: true,
        autoNextEnabled: true,
        photoValidationEnabled: true,
      },
      detectedIngredients: [],
      uploadedImage: null,
      isAnalyzing: false,
      recipes: [],
      selectedRecipe: null,
      isGeneratingRecipes: false,
      filters: {
        mealType: 'any',
        diet: 'any',
        maxTime: 60,
        difficulty: 'any',
        mode: null,
        region: 'any',
      },
      activeCookingSession: null,
      isValidatingStep: false,
      stepValidationResult: null,
      pantryItems: [],
      backendUrl: (import.meta as any).env?.VITE_AI_API_URL || '',
      favoriteRecipes: [],
      isHelpLoading: false,
      helpResponse: null,
      shoppingList: [],

      setView: (view) => set({ currentView: view }),
      setTheme: (theme) => set({ theme }),
      setOnboarded: (value) => set({ isOnboarded: value }),
      updateProfile: (profile) =>
        set((state) => ({ userProfile: { ...state.userProfile, ...profile } })),
      setDetectedIngredients: (ingredients) => set({ detectedIngredients: ingredients }),
      addIngredient: (ingredient) =>
        set((state) => ({ detectedIngredients: [...state.detectedIngredients, ingredient] })),
      removeIngredient: (id) =>
        set((state) => ({
          detectedIngredients: state.detectedIngredients.filter((i) => i.id !== id),
        })),
      setUploadedImage: (image) => set({ uploadedImage: image }),
      setIsAnalyzing: (value) => set({ isAnalyzing: value }),
      setRecipes: (recipes) => set({ recipes }),
      setSelectedRecipe: (recipe) => set({ selectedRecipe: recipe }),
      setIsGeneratingRecipes: (value) => set({ isGeneratingRecipes: value }),
      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),
      startCookingSession: (recipeId) =>
        set({
          activeCookingSession: {
            recipeId,
            currentStep: 0,
            startedAt: new Date(),
            completedSteps: [],
            stepImages: {},
            stepFeedback: {},
            isComplete: false,
          },
        }),
      advanceCookingStep: () =>
        set((state) => {
          if (!state.activeCookingSession) return state;
          const session = state.activeCookingSession;
          return {
            activeCookingSession: {
              ...session,
              currentStep: session.currentStep + 1,
              completedSteps: [...session.completedSteps, session.currentStep],
            },
            stepValidationResult: null,
          };
        }),
      completeCookingSession: () =>
        set((state) => {
          if (!state.activeCookingSession) return state;
          
          // Deduct ingredients from pantry if possible
          const recipe = state.selectedRecipe;
          let updatedPantry = [...state.pantryItems];
          if (recipe) {
            recipe.ingredients.forEach(ing => {
              const pantryIdx = updatedPantry.findIndex(p => p.name.toLowerCase().includes(ing.name.toLowerCase()));
              if (pantryIdx > -1) {
                // Simplified deduction: just remove the item or mark it as low
                // For now, let's keep it in pantry but maybe update quantity in a real app
                // For this demo, we'll just leave it but we have the logic hook here
              }
            });
          }

          return {
            activeCookingSession: null, // Clear session when completed or stopped
            userProfile: {
              ...state.userProfile,
              totalMealsCooked: state.userProfile.totalMealsCooked + 1,
              xp: state.userProfile.xp + 100,
              cookingStreak: state.userProfile.cookingStreak + 1,
            },
          };
        }),
      setHelpResponse: (response) => set({ helpResponse: response }),
      setIsHelpLoading: (value) => set({ isHelpLoading: value }),
      deductPantryIngredients: (recipe) => set((state) => {
        const updatedPantry = state.pantryItems.filter(p => 
          !recipe.ingredients.some(ing => p.name.toLowerCase().includes(ing.name.toLowerCase()))
        );
        return { pantryItems: updatedPantry };
      }),
      addToShoppingList: (item) => set((state) => ({ 
        shoppingList: state.shoppingList.includes(item) ? state.shoppingList : [...state.shoppingList, item] 
      })),
      removeFromShoppingList: (item) => set((state) => ({ 
        shoppingList: state.shoppingList.filter(i => i !== item) 
      })),
      clearShoppingList: () => set({ shoppingList: [] }),
      setStepValidationResult: (result) => set({ stepValidationResult: result }),
      setIsValidatingStep: (value) => set({ isValidatingStep: value }),
      addStepImage: (step, image) =>
        set((state) => {
          if (!state.activeCookingSession) return state;
          return {
            activeCookingSession: {
              ...state.activeCookingSession,
              stepImages: { ...state.activeCookingSession.stepImages, [step]: image },
            },
          };
        }),
      addStepFeedback: (step, feedback) =>
        set((state) => {
          if (!state.activeCookingSession) return state;
          return {
            activeCookingSession: {
              ...state.activeCookingSession,
              stepFeedback: { ...state.activeCookingSession.stepFeedback, [step]: feedback },
            },
          };
        }),
      addPantryItem: (item) =>
        set((state) => ({ pantryItems: [...state.pantryItems, item] })),
      removePantryItem: (id) =>
        set((state) => ({ pantryItems: state.pantryItems.filter((i) => i.id !== id) })),
      updatePantryItem: (id, updates) =>
        set((state) => ({
          pantryItems: state.pantryItems.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        })),
      setBackendUrl: (url) => set({ backendUrl: url }),
      toggleFavorite: (recipeId) =>
        set((state) => ({
          favoriteRecipes: state.favoriteRecipes.includes(recipeId)
            ? state.favoriteRecipes.filter((id) => id !== recipeId)
            : [...state.favoriteRecipes, recipeId],
        })),
    }),
    {
      name: 'cookmate-storage',
      partialize: (state) => ({
        theme: state.theme,
        isOnboarded: state.isOnboarded,
        userProfile: state.userProfile,
        pantryItems: state.pantryItems,
        backendUrl: state.backendUrl,
        favoriteRecipes: state.favoriteRecipes,
        shoppingList: state.shoppingList,
        activeCookingSession: state.activeCookingSession,
        selectedRecipe: state.selectedRecipe,
      }),
    }
  )
);
