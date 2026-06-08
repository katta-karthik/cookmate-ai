import { Ingredient, Recipe } from '../store/appStore';


const INDIAN_INGREDIENTS_MAP: Record<string, { category: Ingredient['category'] }> = {
  onion: { category: 'vegetable' },
  tomato: { category: 'vegetable' },
  potato: { category: 'vegetable' },
  garlic: { category: 'vegetable' },
  ginger: { category: 'vegetable' },
  spinach: { category: 'vegetable' },
  capsicum: { category: 'vegetable' },
  carrot: { category: 'vegetable' },
  brinjal: { category: 'vegetable' },
  cauliflower: { category: 'vegetable' },
  peas: { category: 'vegetable' },
  chicken: { category: 'protein' },
  egg: { category: 'protein' },
  paneer: { category: 'protein' },
  fish: { category: 'protein' },
  rice: { category: 'grain' },
  atta: { category: 'grain' },
  flour: { category: 'grain' },
  dal: { category: 'protein' },
  milk: { category: 'dairy' },
  curd: { category: 'dairy' },
  butter: { category: 'dairy' },
  oil: { category: 'oil' },
  ghee: { category: 'oil' },
  salt: { category: 'spice' },
  turmeric: { category: 'spice' },
  cumin: { category: 'spice' },
  coriander: { category: 'spice' },
  'red chili': { category: 'spice' },
  'garam masala': { category: 'spice' },
};

export async function analyzeIngredients(
  imageBase64: string,
  backendUrl: string
): Promise<string[]> {
  if (!backendUrl) {
    throw new Error('AI Backend not connected. Please set your Colab URL in Profile settings.');
  }

  const response = await fetch(`${backendUrl}/analyze-ingredients`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify({ image: imageBase64 }),
  });
  
  if (!response.ok) {
    throw new Error('AI analysis failed. Check your backend status.');
  }
  
  const data = await response.json();
  return data.ingredients || [];
}

function mapIngredientsFromAPI(names: string[]): Ingredient[] {
  return names.map((name, idx) => {
    const lower = name.toLowerCase();
    const info = INDIAN_INGREDIENTS_MAP[lower] || { category: 'other' as Ingredient['category'] };
    return {
      id: `ing-${idx}-${Date.now()}`,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      category: info.category,
      inPantry: true,
    };
  });
}

export async function generateAIRecipes(
  ingredients: Ingredient[],
  preferences: {
    skillLevel: string;
    diet: string;
    maxTime: number;
    spiceLevel: string;
    mode?: string | null;
  },
  backendUrl: string,
  count: number = 3
): Promise<Recipe[]> {
  if (!backendUrl) {
    throw new Error('AI Backend not connected. Accurate recipe generation requires the AI model.');
  }

  const response = await fetch(`${backendUrl}/generate-recipes`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify({
      ingredients: ingredients.map((i) => i.name),
      preferences,
      count,
    }),
  });

  if (!response.ok) {
    throw new Error('AI recipe generation failed.');
  }
  
  const data = await response.json();
  return data.recipes || [];
}

export async function validateCookingStep(
  stepImage: string,
  stepDescription: string,
  expectedResult: string,
  validationKeywords: string[],
  recipeName: string,
  backendUrl: string
): Promise<string> {
  if (!backendUrl) {
    throw new Error('AI Backend not connected. Visual step validation requires the AI model.');
  }

  const response = await fetch(`${backendUrl}/validate-step`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify({
      image: stepImage,
      step: stepDescription,
      expected: expectedResult,
      keywords: validationKeywords,
      recipe: recipeName,
    }),
  });

  if (!response.ok) {
    throw new Error('AI step validation failed.');
  }

  const data = await response.json();
  return data.feedback;
}

export async function getCookingHelp(
  issue: string,
  currentStep: string,
  recipeName: string,
  backendUrl: string
): Promise<string> {
  if (!backendUrl) {
    throw new Error('AI Backend not connected. Cooking help requires the AI model.');
  }

  const response = await fetch(`${backendUrl}/solve-crisis`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify({
      issue,
      step: currentStep,
      recipe: recipeName,
    }),
  });

  if (!response.ok) {
    throw new Error('AI crisis solving failed.');
  }

  const data = await response.json();
  return data.solution;
}

export function getMatchingRecipes(
  ingredients: Ingredient[],
  recipes: Recipe[],
  filters: { mealType: string; diet: string; maxTime: number; difficulty: string; mode: string | null }
): Recipe[] {
  const ingNames = ingredients.map((i) => i.name.toLowerCase());

  return recipes.filter((recipe) => {
    if (filters.mealType !== 'any' && recipe.mealType !== filters.mealType) return false;
    if (filters.diet !== 'any' && recipe.diet !== filters.diet) return false;
    if (recipe.prepTime + recipe.cookTime > filters.maxTime) return false;
    if (filters.difficulty !== 'any' && recipe.difficulty !== filters.difficulty) return false;
    if (filters.mode && !recipe.tags.includes(filters.mode)) return false;

    // Check ingredient match
    const recipeIngLower = recipe.ingredients
      .filter((i) => !i.optional)
      .map((i) => i.name.toLowerCase());
    
    const matchCount = recipeIngLower.filter((rIng) =>
      ingNames.some((uIng) => rIng.includes(uIng) || uIng.includes(rIng.split(' ')[0]))
    ).length;

    // If user has very few ingredients, show any recipe that matches at least one
    if (ingNames.length <= 2) return matchCount >= 1;
    
    // Otherwise, require a reasonable percentage or a solid count
    return matchCount >= Math.min(2, recipeIngLower.length * 0.2);
  }).sort((a, b) => {
    // Calculate match percentage for A
    const aIngLower = a.ingredients.filter((i) => !i.optional).map((i) => i.name.toLowerCase());
    const aMatchCount = aIngLower.filter((rIng) => ingNames.some((uIng) => rIng.includes(uIng) || uIng.includes(rIng.split(' ')[0]))).length;
    const aPercent = aIngLower.length > 0 ? (aMatchCount / aIngLower.length) * 100 : 0;

    // Calculate match percentage for B
    const bIngLower = b.ingredients.filter((i) => !i.optional).map((i) => i.name.toLowerCase());
    const bMatchCount = bIngLower.filter((rIng) => ingNames.some((uIng) => rIng.includes(uIng) || uIng.includes(rIng.split(' ')[0]))).length;
    const bPercent = bIngLower.length > 0 ? (bMatchCount / bIngLower.length) * 100 : 0;

    // Primary Sort: Match Percentage (descending)
    if (Math.abs(bPercent - aPercent) > 0.1) {
      return bPercent - aPercent;
    }
    
    // Secondary Sort: Rating
    return (b.rating * 10 + (b.successScore || 80)) - (a.rating * 10 + (a.successScore || 80));
  });
}

export async function getAllRecipes(filters?: any): Promise<Recipe[]> {
  const backendApiUrl = 'http://localhost:5000/api';
  
  try {
    const params = new URLSearchParams();
    if (filters) {
      if (filters.region && filters.region !== 'any') params.append('region', filters.region);
      if (filters.diet && filters.diet !== 'any') params.append('diet', filters.diet);
      if (filters.mealType && filters.mealType !== 'any') params.append('mealType', filters.mealType);
      if (filters.difficulty && filters.difficulty !== 'any') params.append('difficulty', filters.difficulty);
    }

    const response = await fetch(`${backendApiUrl}/recipes?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch recipes');
    return await response.json();
  } catch (err) {
    console.warn('Backend recipes fetch failed:', err);
    throw err;
  }
}
