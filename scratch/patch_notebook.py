import json

with open('c:/Users/katta/Downloads/ai-indian-cooking-assistant/model.ipynb', 'r', encoding='utf-8') as f:
    nb = json.load(f)

for cell in nb['cells']:
    if cell['cell_type'] == 'code':
        new_source = []
        for line in cell['source']:
            if "keywords = data.get('keywords', [])" in line:
                new_source.append(line)
                new_source.append("        recipe = data.get('recipe', 'a dish')\n")
            elif 'Current Step: "{step_text}"' in line:
                new_source.append('        Recipe: "{recipe}"\n')
                new_source.append(line)
            elif "1. Look very closely" in line:
                new_source.append("        1. Check if the image resembles the current step of {recipe}. Do not assume the food is wrong just because it doesn't look like a final, polished dish.\n")
                new_source.append(line.replace("1.", "2."))
            elif "2. Compare the ACTUAL" in line:
                new_source.append(line.replace("2.", "3."))
            elif "3. If it is severely" in line:
                new_source.append(line.replace("3.", "4."))
            elif "4. If it looks perfectly" in line:
                new_line = line.replace("4.", "5.")
                new_line = new_line.replace('(e.g. "The pesarattu is perfectly spread, it is the right time to sprinkle onions")', 'for {recipe}')
                new_source.append(new_line)
            else:
                new_source.append(line)
        cell['source'] = new_source

with open('c:/Users/katta/Downloads/ai-indian-cooking-assistant/model.ipynb', 'w', encoding='utf-8') as f:
    json.dump(nb, f, indent=1)

print("Updated model.ipynb successfully.")
