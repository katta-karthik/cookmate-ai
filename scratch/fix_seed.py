import json
import re

with open('c:/Users/katta/Downloads/ai-indian-cooking-assistant/backend/seed_final.js', 'r', encoding='utf-8') as f:
    content = f.read()

with open('c:/Users/katta/Downloads/ai-indian-cooking-assistant/scratch/updates.json', 'r', encoding='utf-8') as f:
    updates = json.load(f)

for update in updates:
    rid = update['id']
    ingredients_str = "    ingredients: [\n"
    for ing in update['ingredients']:
        opt = ", optional: true" if ing.get("optional") else ""
        ingredients_str += f"      {{ name: {repr(ing['name'])}, quantity: {repr(ing['quantity'])}{opt} }},\n"
    ingredients_str += "    ],\n"

    steps_str = "    steps: [\n"
    for step in update['steps']:
        vk = repr(step['validationKeywords'])
        steps_str += f"      {{ id: {step['id']}, instruction: {repr(step['instruction'])}, duration: {step['duration']}, tip: {repr(step['tip'])}, expectedResult: {repr(step['expectedResult'])}, validationKeywords: {vk} }},\n"
    steps_str += "    ]\n  }," 

    # We want to match from `id: 'r005'` all the way to the closing `  },`
    # and replace the `ingredients` and `steps` parts.
    # Because it's currently garbled, we will capture everything before `ingredients: [`
    # and then discard the rest of the object up to `\n  },`
    
    # Regex: find the id, match anything lazily until `ingredients: [\n`, then match everything up to `\n  },`
    pattern = r"(id:\s*'" + rid + r"',[\s\S]*?)ingredients:\s*\[[\s\S]*?\n  \},"
    
    def replacer(match):
        return match.group(1) + ingredients_str + steps_str
        
    new_content, count = re.subn(pattern, replacer, content, count=1)
    if count == 0:
        print(f"Failed to fix {rid}")
    else:
        print(f"Fixed {rid}")
    content = new_content

with open('c:/Users/katta/Downloads/ai-indian-cooking-assistant/backend/seed_final.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("Finished fixing seed_final.js")
