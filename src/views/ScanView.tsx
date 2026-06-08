import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, X, Plus, Sparkles, ArrowRight, CheckCircle2, RefreshCw, Edit3, Loader2, ShoppingBag } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { Ingredient } from '../store/appStore';
import { analyzeIngredients } from '../lib/api';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import WebcamCapture from '../components/ui/WebcamCapture';

export default function ScanView() {
  const {
    detectedIngredients,
    setDetectedIngredients,
    addIngredient,
    removeIngredient,
    uploadedImage,
    setUploadedImage,
    isAnalyzing,
    setIsAnalyzing,
    backendUrl,
    setView,
    addPantryItem,
  } = useAppStore();

  const [newIngredient, setNewIngredient] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [showWebcam, setShowWebcam] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(detectedIngredients.length > 0);

  const categorizeIngredient = (name: string): Ingredient['category'] => {
    const n = name.toLowerCase();
    
    const maps: Record<Ingredient['category'], string[]> = {
      vegetable: ['tomato', 'onion', 'potato', 'carrot', 'spinach', 'chili', 'chilli', 'ginger', 'garlic', 'cauliflower', 'cabbage', 'okra', 'bhindi', 'brinjal', 'eggplant', 'beans', 'peas', 'matar', 'broccoli', 'mushroom', 'lemon', 'lime', 'capsicum', 'pepper', 'radish', 'cucumber', 'beetroot', 'pumpkin', 'gourd', 'curry leaves', 'coriander leaves', 'cilantro', 'mint', 'pudina'],
      protein: ['chicken', 'egg', 'paneer', 'tofu', 'mutton', 'fish', 'prawn', 'shrimp', 'lentils', 'dal', 'daal', 'chickpeas', 'chana', 'rajma', 'soy', 'soya', 'meat', 'beef', 'pork', 'turkey'],
      grain: ['rice', 'wheat', 'flour', 'atta', 'maida', 'poha', 'suji', 'semolina', 'oats', 'quinoa', 'bread', 'bun', 'roti', 'naan', 'pasta', 'noodle', 'vermicelli'],
      dairy: ['milk', 'curd', 'yogurt', 'butter', 'ghee', 'cheese', 'cream', 'khoya', 'mawa'],
      spice: ['salt', 'sugar', 'turmeric', 'haldi', 'cumin', 'jeera', 'coriander powder', 'masala', 'cardamom', 'elaichi', 'cinnamon', 'dalchini', 'clove', 'laung', 'black pepper', 'asafoetida', 'hing', 'mustard', 'fenugreek', 'methi', 'saffron', 'kesar', 'bay leaf', 'star anise'],
      oil: ['oil', 'coconut oil', 'mustard oil', 'sunflower oil', 'olive oil', 'vegetable oil'],
      other: []
    };

    for (const [category, keywords] of Object.entries(maps)) {
      if (keywords.some(k => n.includes(k))) return category as Ingredient['category'];
    }
    return 'other';
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        setUploadedImage(base64);
        setIsAnalyzing(true);

        try {
          const toastId = toast.loading('🔍 Analyzing your ingredients with AI...', {
            style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
          });

          const ingredientNames = await analyzeIngredients(base64, backendUrl);
          
          const currentIngredients = useAppStore.getState().detectedIngredients;
          
          const formattedIngredients: Ingredient[] = ingredientNames
            .map((name: string) => ({
              id: `ai-${Math.random().toString(36).substr(2, 9)}`,
              name: name.charAt(0).toUpperCase() + name.slice(1),
              category: categorizeIngredient(name),
              inPantry: true
            }))
            .filter((newIng: Ingredient) => 
              !currentIngredients.some((existingIng: Ingredient) => existingIng.name.toLowerCase() === newIng.name.toLowerCase())
            );

          setDetectedIngredients([...currentIngredients, ...formattedIngredients]);
          setAnalysisComplete(true);

          toast.success(`✅ Found ${formattedIngredients.length} ingredients!`, {
            id: toastId,
            style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
          });
        } catch {
          toast.error('Analysis failed. Please try again.', {
            style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(239,68,68,0.3)' },
          });
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    },
    [backendUrl, setDetectedIngredients, setIsAnalyzing, setUploadedImage]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
  });

  const handleAddIngredient = () => {
    if (!newIngredient.trim()) return;
    const name = newIngredient.trim();
    addIngredient({
      id: `manual-${Date.now()}`,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      category: categorizeIngredient(name),
      inPantry: true,
    });
    setNewIngredient('');
    setShowAddInput(false);
    toast.success('Ingredient added!', {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const CATEGORY_COLORS: Record<Ingredient['category'], string> = {
    vegetable: 'bg-green-500/15 border-green-500/25 text-green-400',
    protein: 'bg-red-500/15 border-red-500/25 text-red-400',
    grain: 'bg-yellow-500/15 border-yellow-500/25 text-yellow-400',
    dairy: 'bg-blue-500/15 border-blue-500/25 text-blue-400',
    spice: 'bg-orange-500/15 border-orange-500/25 text-orange-400',
    oil: 'bg-amber-500/15 border-amber-500/25 text-amber-400',
    other: 'bg-white/8 border-white/12 text-white/60',
  };

  const CATEGORY_EMOJI: Record<Ingredient['category'], string> = {
    vegetable: '🥦', protein: '🥩', grain: '🌾',
    dairy: '🥛', spice: '🌶️', oil: '🫒', other: '📦',
  };

  const QUICK_INGREDIENTS = [
    { name: 'Tomato', emoji: '🍅', category: 'vegetable' },
    { name: 'Onion', emoji: '🧅', category: 'vegetable' },
    { name: 'Potato', emoji: '🥔', category: 'vegetable' },
    { name: 'Carrot', emoji: '🥕', category: 'vegetable' },
    { name: 'Egg', emoji: '🥚', category: 'protein' },
    { name: 'Chicken', emoji: '🍗', category: 'protein' },
    { name: 'Rice', emoji: '🍚', category: 'grain' },
    { name: 'Garlic', emoji: '🧄', category: 'spice' },
    { name: 'Ginger', emoji: '🫚', category: 'spice' },
    { name: 'Paneer', emoji: '🧀', category: 'protein' },
    { name: 'Spinach', emoji: '🥬', category: 'vegetable' },
    { name: 'Green Chili', emoji: '🌶️', category: 'spice' },
  ];

  const handleQuickAdd = (ing: { name: string; emoji: string; category: string }) => {
    if (detectedIngredients.some(i => i.name.toLowerCase() === ing.name.toLowerCase())) {
      toast.error(`${ing.name} already added`);
      return;
    }
    addIngredient({
      id: `quick-${Date.now()}-${ing.name}`,
      name: ing.name,
      category: ing.category as Ingredient['category'],
      inPantry: true,
    });
    setAnalysisComplete(true);
    toast.success(`${ing.emoji} ${ing.name} added!`, {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const groupedIngredients = detectedIngredients.reduce((acc, ing) => {
    if (!acc[ing.category]) acc[ing.category] = [];
    acc[ing.category].push(ing);
    return acc;
  }, {} as Record<string, Ingredient[]>);

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-3xl text-white mb-2">Scan Ingredients</h1>
        <p className="text-white/40">Upload a photo of your kitchen — AI detects everything instantly.</p>
      </motion.div>

      {/* Upload Zone */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        {!uploadedImage && !isAnalyzing ? (
          <div
            {...getRootProps()}
            className={`relative rounded-3xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-orange-500/60 bg-orange-500/8'
                : 'border-white/12 bg-white/3 hover:border-orange-500/40 hover:bg-orange-500/5'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <motion.div
                animate={{ scale: isDragActive ? 1.1 : 1 }}
                className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-orange-900/30"
              >
                <Camera size={36} className="text-white" />
              </motion.div>
              <div>
                <h3 className="font-display font-bold text-xl text-white mb-2">
                  {isDragActive ? 'Drop it here!' : 'Photograph your kitchen'}
                </h3>
                <p className="text-white/40 text-sm">
                  Drag & drop a photo, or click to browse
                </p>
                <p className="text-white/25 text-xs mt-1">PNG, JPG, WEBP up to 10MB</p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="md" icon={<Upload size={16} />}>Choose Photo</Button>
                <div onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="md"
                    variant="secondary"
                    icon={<Camera size={16} />}
                    onClick={() => setShowWebcam(true)}
                  >
                    Take Photo
                  </Button>
                </div>
              </div>
            </div>

            {/* Feature callouts */}
            <div className="mt-8 grid grid-cols-3 gap-3 text-left">
              {[
                { icon: '🫛', title: 'Vegetables', desc: 'Onions, tomatoes, all veggies' },
                { icon: '🥩', title: 'Proteins', desc: 'Chicken, eggs, paneer, dal' },
                { icon: '🌶️', title: 'Spices', desc: 'Masalas, oils, seasonings' },
              ].map((f) => (
                <div key={f.title} className="rounded-xl bg-white/4 border border-white/6 p-3">
                  <div className="text-2xl mb-2">{f.icon}</div>
                  <p className="text-white/70 text-xs font-semibold">{f.title}</p>
                  <p className="text-white/30 text-xs mt-0.5">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : isAnalyzing ? (
          <div className="rounded-3xl border border-white/8 bg-white/3 p-12 text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 rounded-full border-4 border-orange-500/30 border-t-orange-500 mx-auto mb-6"
            />
            <h3 className="font-display font-bold text-xl text-white mb-2">Analyzing your kitchen...</h3>
            <p className="text-white/40 text-sm">AI is identifying ingredients, quantities, and categories</p>
            <div className="mt-6 space-y-2 max-w-xs mx-auto">
              {['Detecting vegetables...', 'Identifying proteins...', 'Spotting spices...'].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.6 }}
                  className="flex items-center gap-3 text-sm text-white/50"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ delay: i * 0.6, duration: 0.5 }}
                    className="w-2 h-2 rounded-full gradient-bg"
                  />
                  {step}
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative rounded-3xl overflow-hidden border border-white/8">
            {uploadedImage && (
              <img src={uploadedImage} alt="Kitchen scan" className="w-full max-h-64 object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-green-400" />
                <span className="text-white font-semibold">Analysis Complete</span>
              </div>
              <button
                onClick={() => { setUploadedImage(null); setAnalysisComplete(false); }}
                title="Scan another photo to add more"
                className="w-8 h-8 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Initial Quick Add (Before Scan) */}
      {!analysisComplete && !isAnalyzing && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-orange-400" />
            <h3 className="font-display font-bold text-lg text-white">Quick Start</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_INGREDIENTS.map((ing) => (
              <motion.button
                key={ing.name}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuickAdd(ing)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/8 bg-white/4 hover:bg-white/8 hover:border-white/20 text-sm text-white/70 transition-all"
              >
                <span>{ing.emoji}</span>
                <span>{ing.name}</span>
              </motion.button>
            ))}
            <button
              onClick={() => { setAnalysisComplete(true); setShowAddInput(true); }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-orange-500/20 bg-orange-500/5 text-orange-400 text-sm font-medium hover:bg-orange-500/10 transition-all"
            >
              <Plus size={16} /> Manual Add
            </button>
          </div>
        </motion.div>
      )}

      {/* Detected Ingredients */}
      <AnimatePresence>
        {analysisComplete && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">
                  {detectedIngredients.length} Ingredients Found
                </h2>
                <p className="text-white/40 text-sm mt-1">Edit, add, or remove ingredients below</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setDetectedIngredients([]); setAnalysisComplete(false); setUploadedImage(null); }}
                  className="text-xs text-white/40 hover:text-white/60 font-medium px-2 py-1"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowAddInput(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 text-sm font-medium hover:bg-orange-500/20 transition-all"
                >
                  <Plus size={16} /> Add
                </button>
              </div>
            </div>

            {/* Add ingredient input */}
            <AnimatePresence>
              {showAddInput && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-3"
                >
                  <input
                    autoFocus
                    type="text"
                    value={newIngredient}
                    onChange={(e) => setNewIngredient(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddIngredient()}
                    placeholder="Type ingredient name..."
                    className="flex-1 bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500/50 focus:bg-orange-500/5 transition-all text-sm"
                  />
                  <Button size="md" onClick={handleAddIngredient} disabled={!newIngredient.trim()}>Add</Button>
                  <Button size="md" variant="ghost" onClick={() => { setShowAddInput(false); setNewIngredient(''); }}>
                    <X size={16} />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
            {/* Quick Add Chips */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-orange-400" />
                <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Quick Add</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_INGREDIENTS.map((ing) => (
                  <motion.button
                    key={ing.name}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuickAdd(ing)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/8 bg-white/4 hover:bg-white/8 hover:border-white/20 text-xs text-white/60 transition-all"
                  >
                    <span>{ing.emoji}</span>
                    <span>{ing.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Grouped ingredients */}
            <div className="space-y-4">
              {Object.entries(groupedIngredients).map(([category, items]) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span>{CATEGORY_EMOJI[category as Ingredient['category']]}</span>
                    <span className="text-sm font-semibold text-white/60 capitalize">{category}</span>
                    <span className="text-xs text-white/30">({items.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {items.map((ing) => (
                      <motion.div
                        key={ing.id}
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-medium ${CATEGORY_COLORS[ing.category]}`}
                      >
                        <span>{ing.name}</span>
                        <button
                          onClick={() => removeIngredient(ing.id)}
                          className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors opacity-50 hover:opacity-100"
                        >
                          <X size={10} />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              <Button
                size="lg"
                onClick={() => setView('recipes')}
                icon={<Sparkles size={18} />}
                iconRight={<ArrowRight size={18} />}
                className="w-full"
              >
                Find Matching Recipes
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  useAppStore.getState().setFilters({ mode: null });
                  window.history.pushState(null, '', '/recipes?generate=true');
                  setView('recipes');
                }}
                icon={<Edit3 size={18} />}
                className="w-full"
              >
                Generate AI Recipes
              </Button>
            </div>

            <div className="pt-2">
              <Button
                size="lg"
                variant="ghost"
                className="w-full border border-white/10 hover:bg-white/5"
                icon={<ShoppingBag size={18} />}
                onClick={() => {
                  detectedIngredients.forEach(ing => {
                    addPantryItem({
                      id: `pantry-${Date.now()}-${ing.id}`,
                      name: ing.name,
                      quantity: '1',
                      unit: 'unit',
                      category: ing.category === 'vegetable' ? 'vegetables' : 
                               ing.category === 'protein' ? 'proteins' :
                               ing.category === 'grain' ? 'grains' :
                               ing.category === 'spice' ? 'spices' :
                               ing.category === 'dairy' ? 'dairy' :
                               ing.category === 'oil' ? 'oils' : 'other',
                      addedAt: new Date()
                    });
                  });
                  toast.success(`Moved all ${detectedIngredients.length} items to pantry!`);
                }}
              >
                Add All to Pantry
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips */}
      {!analysisComplete && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="font-semibold text-white/50 text-sm mb-3">📷 Photo Tips</h3>
          <div className="space-y-2">
            {[
              'Take photo in good lighting — natural light works best',
              'Include as many ingredients as possible in one frame',
              'Clear countertop photos work better than inside-fridge photos',
              'Don\'t worry about perfection — AI handles the rest',
            ].map((tip) => (
              <div key={tip} className="flex items-start gap-3 text-sm text-white/40">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-400/60 mt-2 flex-shrink-0" />
                {tip}
              </div>
            ))}
          </div>
        </motion.div>
      )}
      {/* Webcam Modal */}
      {showWebcam && (
        <WebcamCapture
          onCapture={(file) => {
            setShowWebcam(false);
            onDrop([file]);
          }}
          onCancel={() => setShowWebcam(false)}
        />
      )}
    </div>
  );
}
