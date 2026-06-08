const fs = require('fs');

const content = fs.readFileSync('C:/Users/katta/Downloads/ai-indian-cooking-assistant/backend/seed_final.js', 'utf8');

// The file has: const recipes = [ ... ];
const match = content.match(/const recipes = (\[[\s\S]*?\]);\n\n/);
if (match) {
  // A bit hacky to eval it, but since it's local code it's fine.
  // Wait, some ES6 syntax might cause issues if we eval it raw if there are imports, but we only eval the array.
  let recipesStr = match[1];
  try {
    const recipes = eval(recipesStr);
    const shortRecipes = recipes.filter(r => r.steps && r.steps.length <= 3);
    shortRecipes.forEach(r => {
      console.log(`${r.name}: ${r.steps.length} steps`);
    });
  } catch(e) {
    console.error("Eval failed", e);
  }
} else {
  console.log("Could not find recipes array");
}
