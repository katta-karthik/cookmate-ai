import json

api_cell_source = """# 3. API Server Setup
from flask import Flask, request, jsonify, make_response
from flask_cors import CORS
import base64
from PIL import Image
import io
from pyngrok import ngrok
import json
import re
import time
import os
import uuid

app = Flask(__name__)
CORS(app, resources={r\"/*\": {\"origins\": \"*\"}})

def decode_image(base64_value, max_size=(1024, 1024)):\n    try:\n        if not base64_value: return None\n        if ',' in base64_value:\n            base64_value = base64_value.split(',', 1)[1]\n        image_data = base64.b64decode(base64_value)\n        image = Image.open(io.BytesIO(image_data)).convert('RGB')\n        image.thumbnail(max_size)\n        return image\n    except Exception as e:\n        print(f\"Decode Error: {e}\")\n        return None\n\ndef cleanup_gpu():\n    import gc\n    import torch\n    gc.collect()\n    if torch.cuda.is_available():\n        torch.cuda.empty_cache()\n\ndef extract_json(text, fallback):\n    try:\n        text = text.strip()\n        json_match = re.search(r'```(?:json)?\\\\s*([\\\\s\\\\S]*?)\\\\s*```', text)\n        data = None\n        if json_match:\n            try: data = json.loads(json_match.group(1))\n            except: pass\n        if data is None:\n            match = re.search(r'(\\\\{[\\\\s\\\\S]*\\\\})|(\\\\[[\\\\s\\\\S]*\\\\])', text)\n            if match:\n                try: data = json.loads(match.group(0))\n                except: pass\n        if data is None: data = json.loads(text)\n        return data\n    except Exception as e:\n        print(f\"JSON Parse Error: {e}\")\n        return fallback\n\ndef run_qwen(messages, max_new_tokens=1500):\n    try:\n        text = processor.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)\n        image_inputs, video_inputs = process_vision_info(messages)\n        inputs = processor(text=[text], images=image_inputs, videos=video_inputs, padding=True, return_tensors='pt').to(device)\n        with torch.no_grad():\n            generated_ids = model.generate(**inputs, max_new_tokens=max_new_tokens)\n        output_text = processor.batch_decode(\n            [out_ids[len(in_ids):] for in_ids, out_ids in zip(inputs.input_ids, generated_ids)],\n            skip_special_tokens=True\n        )[0]\n        del inputs, generated_ids\n        cleanup_gpu()\n        return output_text.strip()\n    except Exception as e:\n        print(f\"AI Run Error: {e}\")\n        cleanup_gpu()\n        return \"\"\n\n@app.route('/ping', methods=['GET', 'OPTIONS'])\ndef ping():\n    if request.method == 'OPTIONS': return make_response('', 200)\n    return jsonify({'status': 'alive', 'brand': 'CookMate AI'})\n\n@app.route('/analyze-ingredients', methods=['POST', 'OPTIONS'])\ndef analyze_ingredients():\n    if request.method == 'OPTIONS': return make_response('', 200)\n    data = request.json or {}\n    try:\n        image = decode_image(data.get('image'))\n        if not image: return jsonify({'ingredients': []})\n        messages = [\n            {'role': 'system', 'content': 'You are a master Indian chef.'},\n            {'role': 'user', 'content': [\n                {'type': 'image', 'image': image},\n                {'type': 'text', 'text': 'List all food ingredients you see. Return JSON object: {\"ingredients\": [\"item1\", \"item2\"]}'}\n            ]}\n        ]\n        output = run_qwen(messages, max_new_tokens=500)\n        payload = extract_json(output, [])\n        if isinstance(payload, list): ingredients = payload\n        elif isinstance(payload, dict): ingredients = payload.get('ingredients', [])\n        else: ingredients = []\n        return jsonify({'ingredients': ingredients})\n    except Exception as e:\n        print(f\"Analyze Error: {e}\")\n        return jsonify({'error': str(e)}), 500\n\n@app.route('/generate-recipes', methods=['POST', 'OPTIONS'])\ndef generate_recipes():\n    if request.method == 'OPTIONS': return make_response('', 200)\n    data = request.json or {}\n    ingredients = data.get('ingredients', [])\n    count = data.get('count', 3)\n    if not ingredients: return jsonify({'recipes': []})\n    \n    prompt = f\"\"\"\n    Act as a Master Indian Chef. Create exactly {count} unique and delicious recipes.\n    BASE INGREDIENTS (scanned): {', '.join(ingredients)}.\n    \n    INSTRUCTIONS:\n    1. Do NOT limit yourself only to the scanned ingredients.\n    2. Suggest adding necessary Indian spices (turmeric, cumin, masala), aromatics (ginger, garlic, onion), and oils.\n    3. Feel free to suggest adding a main protein (paneer, chicken) or extra vegetables if it makes the dish better.\n    4. Provide clear, professional instructions.\n    \n    RETURN FORMAT: Strictly JSON object with 'recipes' array.\n    Each recipe MUST have: id, name, description, cuisine, mealType, diet, difficulty, prepTime, cookTime, servings, calories, protein, tags, \n    ingredients (array of {{name, quantity, optional}}), and steps (array of {{id, instruction, tip, expectedResult}}).\n    \"\"\"\n    \n    try:\n        messages = [\n            {'role': 'system', 'content': 'You are CookMate AI. You create creative, authentic Indian recipes in strict JSON format.'},\n            {'role': 'user', 'content': prompt}\n        ]\n        output = run_qwen(messages, max_new_tokens=2500)\n        payload = extract_json(output, {'recipes': []})\n        if isinstance(payload, list): recipes = payload\n        else: recipes = payload.get('recipes', [])\n        for r in recipes:\n            r['id'] = r.get('id', str(uuid.uuid4()))\n            r['isAIGenerated'] = True\n        print(f\"Generated {len(recipes)} creative recipes.\")\n        return jsonify({'recipes': recipes})\n    except Exception as e:\n        print(f\"Generation Error: {e}\")\n        return jsonify({'error': str(e)}), 500\n\n@app.route('/validate-step', methods=['POST', 'OPTIONS'])\ndef validate_step():\n    if request.method == 'OPTIONS': return make_response('', 200)\n    data = request.json or {}\n    try:\n        image = decode_image(data.get('image'))\n        step_text = data.get('step', '')\n        \n        coach_prompt = f\"\"\"\n        Look at the photo. The user is on this step: \"{step_text}\".\n        \n        TASKS:\n        1. CRITICAL ADVICE: If food is burning or browning too fast, tell them to STOP/REDUCE heat immediately. NEVER suggest increasing time if it looks overcooked.\n        2. VISUAL FEEDBACK: Describe what you see (color, texture, size).\n        3. PLAIN TEXT: Do NOT use any markdown like **stars** or bold text.\n        \n        FORMAT:\n        - ✅ or ⚠️ followed by one short, Logical sentence of advice.\n        - Then a brief description of why.\n        \"\"\"\n        \n        messages = [\n            {'role': 'system', 'content': 'You are a logical Indian Cooking Coach. You provide clean, plain-text visual feedback.'},\n            {'role': 'user', 'content': [\n                {'type': 'image', 'image': image},\n                {'type': 'text', 'text': coach_prompt}\n            ]}\n        ]\n        feedback = run_qwen(messages, max_new_tokens=200)\n        # Clean up any remaining stars just in case\n        feedback = feedback.replace('**', '').replace('*', '')\n        return jsonify({'feedback': feedback})\n    except Exception as e:\n        print(f\"Validation Error: {e}\")\n        return jsonify({'feedback': 'Looking good, stay alert!'})\n\nprint(\"Logical Chef Coach Logic Loaded.\")\n"""

nb_content = {
 "cells": [
  { "cell_type": "markdown", "id": "1", "metadata": {}, "source": ["# CookMate AI: Colab Qwen-VL Backend\n"] },
  { "cell_type": "code", "execution_count": None, "id": "2", "metadata": {}, "outputs": [], "source": [
    "!pip install -q transformers torch torchvision qwen-vl-utils accelerate flask flask-cors pyngrok bitsandbytes\n",
    "!pip install -q git+https://github.com/huggingface/transformers.git\n"
  ]},
  { "cell_type": "code", "execution_count": None, "id": "3", "metadata": {}, "outputs": [], "source": [
    "import torch\n",
    "from transformers import Qwen2_5_VLForConditionalGeneration, AutoProcessor, BitsAndBytesConfig\n",
    "from qwen_vl_utils import process_vision_info\n",
    "import os\n",
    "import gc\n",
    "device = \"cuda\" if torch.cuda.is_available() else \"cpu\"\n",
    "model_id = \"Qwen/Qwen2.5-VL-3B-Instruct\"\n",
    "quantization_config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.float16, bnb_4bit_quant_type=\"nf4\", bnb_4bit_use_double_quant=True)\n",
    "model = Qwen2_5_VLForConditionalGeneration.from_pretrained(model_id, device_map=\"auto\", quantization_config=quantization_config)\n",
    "processor = AutoProcessor.from_pretrained(model_id)\n",
    "print(\"Model Ready!\")\n"
  ]},
  { "cell_type": "code", "execution_count": None, "id": "4", "metadata": {}, "outputs": [], "source": [api_cell_source] },
  { "cell_type": "code", "execution_count": None, "id": "5", "metadata": {}, "outputs": [], "source": [
    "from pyngrok import ngrok\n",
    "import os\n",
    "auth_token = os.environ.get('NGROK_AUTH_TOKEN') or \"PASTE_YOUR_TOKEN_HERE\"\n",
    "if auth_token != \"PASTE_YOUR_TOKEN_HERE\": ngrok.set_auth_token(auth_token)\n",
    "public_url = ngrok.connect(5000).public_url\n",
    "print(f\" * API URL: {public_url}\")\n",
    "app.run(port=5000)\n"
  ]}
 ],
 "metadata": { "kernelspec": { "display_name": "Python 3", "language": "python", "name": "python3" }, "language_info": { "name": "python", "version": "3.10.12" } },
 "nbformat": 4, "nbformat_minor": 5
}

with open(r'c:\\Users\\katta\\Downloads\\ai-indian-cooking-assistant\\model.ipynb', 'w', encoding='utf-8') as f:
    json.dump(nb_content, f, indent=1)

print("Notebook patched with LOGICAL CHEF fix!")
