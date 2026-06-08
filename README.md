# 🍳 CookMate AI — Smart Indian Cooking Assistant

CookMate AI is a premium, interactive web application designed to assist home cooks in preparing authentic Indian dishes. Powered by a combination of a robust metadata backend and a advanced Multimodal Computer Vision AI, CookMate AI scans your pantry ingredients, suggests tailored recipes, guides you step-by-step through the cooking process, validates your food's visual progress in real-time, and rescues you from any kitchen crises.

---

## 🏗️ System Architecture

CookMate AI operates on a multi-tiered architecture that seamlessly integrates a modern frontend, a metadata database service, and a specialized vision language model server:

```mermaid
graph TD
    A[React 19 Frontend - Vite] -->|Fetch Predefined Recipes & DB Match| B[Node.js + Express Backend]
    B -->|Query / Store Recipes| C[(MongoDB Atlas)]
    A -->|Configured ngrok Tunnel URL| D[AI Vision Server - Qwen2.5-VL]
    D -->|Ingredient Scanning / Vision Check / Crisis Solver| A
```

1. **Frontend (Client)**: A highly interactive single-page application built with **React 19**, **Vite**, **TypeScript**, and styled with **Tailwind CSS** & **Framer Motion**.
2. **Metadata & Recipe Backend**: An **Express.js** API server connected to **MongoDB Atlas** that manages static recipes, user data, searches, and fast database-driven ingredient matching.
3. **AI Vision Server (Qwen-VL)**: A **Flask** API server running a quantized **Qwen2.5-VL-3B-Instruct** vision-language model. This is typically run on a GPU-enabled environment (like Google Colab) and exposed via **ngrok** to provide zero-configuration remote access to vision capability.

---

## ✨ Key Features

*   **🥗 Intelligent Pantry & Ingredient Scanner**  
    Snap a photo of your countertop ingredients. The Qwen-VL model will detect the ingredients and automatically populate your digital pantry.
*   **🍛 Authentic AI Recipe Generator**  
    Generate completely new, customized Indian recipes based on your pantry contents and precise preferences (Diet, Skill Level, Maximum Cooking Time, Spice Level, and Cooking Mode).
*   **⏱️ Interactive Smart Cooking Mode**  
    Cook with confidence. Enjoy automated stage timers, smart culinary tips, and expected visual outcomes for every step of the recipe.
*   **🧑‍🍳 Visual Cooking Coach (Real-Time Validation)**  
    Unsure if your food is cooked? Upload a progress photo of your pan. The AI Coach visually inspects the food, detects burns/under-cooking, gives immediate warnings (⚠️), or suggests next steps (✅).
*   **🚨 Kitchen Crisis Solver**  
    Salty dal? Burnt gravy? Describe your issue mid-recipe, and our virtual Master Chef gives you immediate corrective actions to rescue the dish.
*   **📅 Regional Filters & Meal Planner**  
    Filter recipes by Indian micro-cuisines (North, South, East, West, etc.) and plan your daily meals.

---

## 🛠️ Step-by-Step Setup Guide

### 📋 Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   A [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) database cluster
*   An [ngrok](https://ngrok.com/) account (for exposing the GPU model server)

---

### 💾 Step 1: Environment Configuration
Create a `.env` file in the **root** folder of the repository. Populate it with your MongoDB connection string and frontend ports:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/cookmate?retryWrites=true&w=majority
PORT=5000
```

Also, create a `.env` file inside the `backend` folder containing the same database configuration (or let the server automatically read the root configuration):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/cookmate?retryWrites=true&w=majority
```

---

### 🗄️ Step 2: Database & Node Backend Setup

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Seed the database with high-quality Indian recipes:
   ```bash
   node seed_final.js
   ```
4. Start the backend API server:
   ```bash
   npm run dev
   ```
   The backend server will run on `http://localhost:5000` and confirm connection to MongoDB.

---

### 🤖 Step 3: AI Vision Server Setup (Qwen2.5-VL)

Because the visual cooking assistant requires GPU acceleration for real-time inference, it runs using Google Colab or a dedicated GPU server.

1. Open the [model.ipynb](file:///c:/Users/katta/Desktop/New%20folder/ai-indian-cooking-assistant/model.ipynb) notebook.
2. If uploading to Google Colab, connect to a **T4 GPU** runtime (free tier).
3. Ensure your `NGROK_AUTH_TOKEN` is configured. You can retrieve this token from your [ngrok dashboard](https://dashboard.ngrok.com/). You can set it as a Colab secret or paste it directly in the final cell:
   ```python
   auth_token = "YOUR_NGROK_AUTH_TOKEN"
   ```
4. Run all cells in the notebook. This will:
   *   Install PyTorch, Hugging Face Transformers, and model utilities.
   *   Download and load `Qwen/Qwen2.5-VL-3B-Instruct` in 4-bit quantization.
   *   Start a Flask API server on port 5000.
   *   Create an ngrok tunnel and print the public API URL (e.g., `https://xxxx-xx-xx.ngrok-free.app`).

---

### 💻 Step 4: Frontend Web App Setup

1. Open a new terminal in the **root** folder of the repository:
   ```bash
   cd ai-indian-cooking-assistant
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the local URL (usually `http://localhost:5173`).

---

### 🔗 Step 5: Connecting the Frontend to the AI Server

Once the frontend web app is open:
1. Go to the **Profile** tab using the left sidebar navigation.
2. Locate the **AI Backend URL** input field under Developer Settings.
3. Paste the public ngrok URL generated in **Step 3** (e.g., `https://xxxx-xx-xx.ngrok-free.app`).
4. Click **Save / Connect**.
5. Your application is now fully connected! You can now use the scan camera, generate recipes, validate steps, and chat with the AI chef.

---

## 📁 Repository Structure

```
ai-indian-cooking-assistant/
├── backend/                  # Node.js + Express API Backend
│   ├── models/               # Mongoose schemas (Recipe.js)
│   ├── seed_final.js         # Comprehensive Indian recipe dataset seed script
│   ├── server.js             # Main Express server config & endpoints
│   └── package.json          # Backend npm configuration
├── src/                      # React Frontend Source Code
│   ├── components/           # Reusable UI elements (layout, onboarding, cards)
│   ├── data/                 # Static fallback data & maps
│   ├── lib/                  # Helper libraries & client API calls
│   ├── store/                # Frontend state management (Zustand - appStore.ts)
│   ├── views/                # Main app views (Home, Cook, Scan, Pantry, etc.)
│   ├── App.tsx               # Main routing & application wrapper
│   └── index.css             # Stylesheet (Tailwind directives & variables)
├── model.ipynb               # Colab Notebook for hosting the Qwen-VL model server
├── fix_notebook.py           # Helper script to patch server logic inside notebook
├── package.json              # Frontend npm configuration
└── vite.config.ts            # Vite bundler configuration
```

---

## 🧪 API Endpoints

### 💾 Node Metadata Backend (`http://localhost:5000`)
*   `GET /health` - Check backend and database status.
*   `GET /api/recipes` - Retrieve recipes with support for query parameters (`region`, `diet`, `mealType`, `difficulty`, `search`).
*   `GET /api/recipes/:id` - Fetch details for a specific recipe.
*   `POST /api/recipes/match` - Return recipes that match a given list of ingredient names.

### 🧠 AI Engine Backend (ngrok URL)
*   `GET /ping` - Verify the Flask & GPU connection.
*   `POST /analyze-ingredients` - Identifies ingredients present in a base64 image.
*   `POST /generate-recipes` - Generates completely custom recipes from scratch.
*   `POST /validate-step` - Validates the state of cooking based on a step photo.
*   `POST /solve-crisis` - Provides crisis recovery actions for cooking errors.
