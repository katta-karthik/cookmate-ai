import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Settings, Trophy, Flame, Star, ChefHat, Globe, Bell,
  Wifi, WifiOff, CheckCircle2, Edit3, Save, LogOut, Heart
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const BADGE_DEFINITIONS = [
  { id: 'first-cook', emoji: '🍳', name: 'First Cook', desc: 'Cooked your first meal' },
  { id: 'streak-3', emoji: '🔥', name: 'On Fire', desc: '3 day cooking streak' },
  { id: 'veggie-hero', emoji: '🥦', name: 'Veggie Hero', desc: 'Cooked 5 vegetarian meals' },
  { id: 'india-explorer', emoji: '🗺️', name: 'India Explorer', desc: 'Tried 5 regional recipes' },
  { id: 'quick-cook', emoji: '⚡', name: 'Speed Chef', desc: 'Made 3 meals in under 15 minutes' },
  { id: 'protein-king', emoji: '💪', name: 'Protein King', desc: 'Tracked protein for 7 days' },
];

export default function ProfileView() {
  const { userProfile, updateProfile, backendUrl, setBackendUrl, setOnboarded, favoriteRecipes, theme, setTheme, recipes } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ ...userProfile });
  const [ngrokUrl, setNgrokUrl] = useState(backendUrl);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'success' | 'fail'>('none');

  const favoriteRecipesList = recipes.filter((r) => favoriteRecipes.includes(r.id));
  const earnedBadges = userProfile.badges;
  const mealsToNextBadge = 10 - (userProfile.totalMealsCooked % 10);

  const handleSave = () => {
    updateProfile(editData);
    setEditing(false);
    toast.success('Profile updated!', {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const testConnection = async () => {
    if (!ngrokUrl.trim()) {
      toast.error('Enter a backend URL first');
      return;
    }
    setTestingConnection(true);
    setConnectionStatus('none');
    try {
      const url = ngrokUrl.trim().replace(/\/$/, '');
      const response = await fetch(`${url}/ping`, { 
        headers: { 'ngrok-skip-browser-warning': 'true' },
        signal: AbortSignal.timeout(5000) 
      });
      if (response.ok) {
        setConnectionStatus('success');
        setBackendUrl(url);
        toast.success('✅ Backend connected!', {
          style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
        });
      } else {
        setConnectionStatus('fail');
        toast.error('Backend responded with error');
      }
    } catch {
      setConnectionStatus('fail');
      toast.error('Connection failed. Check your ngrok URL.', {
        style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(239,68,68,0.3)' },
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const xpToNextLevel = 500 - (userProfile.xp % 500);
  const currentLevel = Math.floor(userProfile.xp / 500) + 1;

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display font-bold text-3xl text-white">Profile</h1>
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:text-white text-sm font-medium transition-all"
          >
            <Edit3 size={15} /> {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {/* Profile Card */}
        <div className="rounded-3xl border border-white/8 p-6"
          style={{ background: 'radial-gradient(ellipse at 0% 0%, rgba(255,107,0,0.12) 0%, rgba(15,15,15,0.95) 60%)' }}
        >
          <div className="flex items-center gap-5 mb-5">
            <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-orange-900/30">
              {userProfile.name ? userProfile.name[0].toUpperCase() : '👨‍🍳'}
            </div>
            <div className="flex-1">
              {editing ? (
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  className="bg-white/8 border border-white/15 rounded-xl px-4 py-2 text-white font-bold text-xl w-full focus:outline-none focus:border-orange-500/50"
                  placeholder="Your name"
                />
              ) : (
                <h2 className="font-display font-bold text-2xl text-white">{userProfile.name || 'Chef'}</h2>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full border text-orange-400 border-orange-500/30 bg-orange-500/10">
                  Level {currentLevel} Chef
                </span>
                <span className="text-xs text-white/40">{userProfile.xp} XP</span>
              </div>
            </div>
          </div>

          {/* XP Progress */}
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs text-white/40 mb-2">
              <span>Level {currentLevel}</span>
              <span>{xpToNextLevel} XP to Level {currentLevel + 1}</span>
            </div>
            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${((userProfile.xp % 500) / 500) * 100}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full gradient-bg rounded-full"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '🔥', value: userProfile.cookingStreak, label: 'Streak' },
              { icon: '🍽️', value: userProfile.totalMealsCooked, label: 'Cooked' },
              { icon: '❤️', value: favoriteRecipes.length, label: 'Saved' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white/6 border border-white/8 p-3 text-center">
                <div className="text-xl">{s.icon}</div>
                <div className="text-lg font-bold text-white">{s.value}</div>
                <div className="text-xs text-white/40">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Preferences */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="font-display font-bold text-xl text-white mb-4">Preferences</h2>
        <div className="rounded-2xl border border-white/8 bg-white/4 divide-y divide-white/6">
          {[
            {
              label: 'Skill Level',
              value: userProfile.skillLevel,
              options: ['beginner', 'intermediate', 'advanced'],
              key: 'skillLevel',
              icon: '👨‍🍳',
            },
            {
              label: 'Diet Type',
              value: userProfile.diet,
              options: ['veg', 'egg', 'non-veg', 'any'],
              key: 'diet',
              icon: '🥗',
            },
            {
              label: 'Spice Level',
              value: userProfile.spiceLevel,
              options: ['mild', 'medium', 'hot', 'extra-hot'],
              key: 'spiceLevel',
              icon: '🌶️',
            },
            {
              label: 'Cooking Style',
              value: userProfile.budget === 'low' ? 'Quick' : userProfile.budget === 'high' ? 'Gourmet' : 'Standard',
              options: ['low', 'medium', 'high'],
              key: 'budget',
              icon: '👨‍🍳',
            },
          ].map((pref) => (
            <div key={pref.key} className="flex items-center gap-4 px-5 py-4">
              <span className="text-xl">{pref.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">{pref.label}</p>
                <p className="text-xs text-white/40 capitalize">{pref.value}</p>
              </div>
              {editing ? (
                <select
                  value={editData[pref.key as keyof typeof editData] as string}
                  onChange={(e) => setEditData({ ...editData, [pref.key]: e.target.value })}
                  className="bg-white/8 border border-white/15 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-orange-500/50"
                >
                  {pref.options.map((o) => (
                    <option key={o} value={o} className="bg-[#111] capitalize">{o}</option>
                  ))}
                </select>
              ) : (
                <span className="text-xs px-2 py-1 rounded-lg bg-white/8 text-white/60 capitalize border border-white/8">{pref.value}</span>
              )}
            </div>
          ))}
        </div>

        {editing && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
            <Button size="md" onClick={handleSave} icon={<Save size={16} />} className="w-full">
              Save Changes
            </Button>
          </motion.div>
        )}
      </motion.div>

      {/* Badges */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="font-display font-bold text-xl text-white mb-4">Badges</h2>
        <div className="grid grid-cols-3 gap-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = earnedBadges.includes(badge.id) || userProfile.totalMealsCooked > 0;
            return (
              <motion.div
                key={badge.id}
                whileHover={{ scale: 1.03 }}
                className={`rounded-2xl border p-4 text-center transition-all ${
                  earned
                    ? 'border-yellow-500/30 bg-yellow-500/8'
                    : 'border-white/6 bg-white/3 opacity-40'
                }`}
              >
                <div className="text-3xl mb-2">{badge.emoji}</div>
                <p className="text-xs font-bold text-white">{badge.name}</p>
                <p className="text-[10px] text-white/40 mt-0.5">{badge.desc}</p>
                {earned && <div className="mt-2 text-[10px] text-yellow-400">✓ Earned</div>}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Favorite Recipes */}
      {favoriteRecipesList.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center gap-2 mb-4">
            <Heart size={18} className="text-red-400" />
            <h2 className="font-display font-bold text-xl text-white">Saved Recipes</h2>
          </div>
          <div className="space-y-2">
            {favoriteRecipesList.map((recipe) => (
              <div key={recipe.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/8 bg-white/4">
                <span className="text-xl">{recipe.mealType === 'breakfast' ? '🍳' : recipe.mealType === 'lunch' ? '🍛' : '🥘'}</span>
                <div className="flex-1">
                  <p className="font-semibold text-white text-sm">{recipe.name}</p>
                  <p className="text-xs text-white/40">{recipe.prepTime + recipe.cookTime} min · {recipe.difficulty}</p>
                </div>
                <Star size={14} fill="currentColor" className="text-yellow-400" />
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Backend Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="font-display font-bold text-xl text-white mb-2">AI Backend</h2>
        <p className="text-white/40 text-sm mb-4">Connect your Google Colab ngrok URL for real AI inference.</p>
        <div className="rounded-2xl border border-white/8 bg-white/4 p-5 space-y-4">
          <div className="flex items-center gap-2 mb-3">
            {backendUrl ? (
              <><Wifi size={16} className="text-green-400" /><span className="text-sm text-green-400 font-medium">Connected to Colab AI</span></>
            ) : (
              <><WifiOff size={16} className="text-white/30" /><span className="text-sm text-white/40">Not connected — using offline mode</span></>
            )}
          </div>

          <input
            type="text"
            placeholder="https://xxxx.ngrok-free.app"
            value={ngrokUrl}
            onChange={(e) => setNgrokUrl(e.target.value)}
            className="w-full bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-orange-500/40 transition-all font-mono"
          />

          {connectionStatus === 'success' && (
            <div className="flex items-center gap-2 text-sm text-green-400">
              <CheckCircle2 size={14} />
              <span>Connection successful!</span>
            </div>
          )}
          {connectionStatus === 'fail' && (
            <p className="text-sm text-red-400">Connection failed. Check your ngrok URL and Colab status.</p>
          )}

          <Button size="md" onClick={testConnection} loading={testingConnection} className="w-full" variant="secondary">
            {testingConnection ? 'Testing...' : 'Test & Connect'}
          </Button>

          <div className="bg-white/4 rounded-xl p-4 border border-white/6">
            <p className="text-xs font-semibold text-white/50 mb-2">Setup Instructions:</p>
            <ol className="space-y-1.5 text-xs text-white/35">
              <li>1. Open the CookMate.ipynb Colab notebook</li>
              <li>2. Run all cells to start the AI server</li>
              <li>3. Copy the ngrok URL from the last cell output</li>
              <li>4. Paste it above and click Test & Connect</li>
            </ol>
          </div>
        </div>
      </motion.div>

      {/* App Settings */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h2 className="font-display font-bold text-xl text-white mb-4">App Settings</h2>
        <div className="rounded-2xl border border-white/8 bg-white/4 divide-y divide-white/6">

          <div className="flex items-center gap-4 px-5 py-4">
            <Bell size={18} className="text-white/40" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Meal Reminders</p>
              <p className="text-xs text-white/40">Get notified at meal times</p>
            </div>
            <span className="text-xs text-white/30">Coming Soon</span>
          </div>
          <div className="flex items-center gap-4 px-5 py-4">
            <Settings size={18} className="text-white/40" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Theme</p>
              <p className="text-xs text-white/40 capitalize">{theme}</p>
            </div>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`relative w-12 h-6 rounded-full border transition-all ${
                theme === 'light' ? 'bg-orange-500 border-orange-500' : 'bg-white/10 border-white/20'
              }`}
            >
              <motion.div
                animate={{ x: theme === 'light' ? 24 : 4 }}
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Reset */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <button
          onClick={() => { setOnboarded(false); window.location.reload(); }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/8 text-red-400 text-sm font-medium hover:bg-red-500/15 transition-all"
        >
          <LogOut size={16} /> Reset & Re-onboard
        </button>
      </motion.div>
    </div>
  );
}
