import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ShoppingBag, AlertTriangle, Check, Search, Package, Edit2 } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { PantryItem } from '../store/appStore';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const SUGGESTED_ITEMS = [
  { name: 'Onions', category: 'vegetables', unit: 'kg' },
  { name: 'Tomatoes', category: 'vegetables', unit: 'kg' },
  { name: 'Potatoes', category: 'vegetables', unit: 'kg' },
  { name: 'Garlic', category: 'vegetables', unit: 'piece' },
  { name: 'Ginger', category: 'vegetables', unit: 'piece' },
  { name: 'Basmati Rice', category: 'grains', unit: 'kg' },
  { name: 'Toor Dal', category: 'pulses', unit: 'kg' },
  { name: 'Chana Dal', category: 'pulses', unit: 'kg' },
  { name: 'Whole Wheat Flour', category: 'grains', unit: 'kg' },
  { name: 'Turmeric', category: 'spices', unit: 'g' },
  { name: 'Red Chili Powder', category: 'spices', unit: 'g' },
  { name: 'Cumin Seeds', category: 'spices', unit: 'g' },
  { name: 'Mustard Seeds', category: 'spices', unit: 'g' },
  { name: 'Garam Masala', category: 'spices', unit: 'g' },
  { name: 'Salt', category: 'spices', unit: 'g' },
  { name: 'Oil (Refined)', category: 'oils', unit: 'L' },
  { name: 'Mustard Oil', category: 'oils', unit: 'L' },
  { name: 'Ghee', category: 'oils', unit: 'g' },
  { name: 'Eggs', category: 'proteins', unit: 'dozen' },
  { name: 'Paneer', category: 'proteins', unit: 'g' },
  { name: 'Milk', category: 'dairy', unit: 'L' },
  { name: 'Curd', category: 'dairy', unit: 'g' },
  { name: 'Butter', category: 'dairy', unit: 'g' },
];

const CATEGORY_ICONS: Record<string, string> = {
  vegetables: '🥦', grains: '🌾', pulses: '🫘', spices: '🌶️',
  oils: '🫒', proteins: '🥩', dairy: '🥛', other: '📦',
};

const CATEGORY_COLORS: Record<string, string> = {
  vegetables: 'bg-green-500/15 border-green-500/20 text-green-400',
  grains: 'bg-yellow-500/15 border-yellow-500/20 text-yellow-400',
  pulses: 'bg-amber-500/15 border-amber-500/20 text-amber-400',
  spices: 'bg-red-500/15 border-red-500/20 text-red-400',
  oils: 'bg-orange-500/15 border-orange-500/20 text-orange-400',
  proteins: 'bg-purple-500/15 border-purple-500/20 text-purple-400',
  dairy: 'bg-blue-500/15 border-blue-500/20 text-blue-400',
  other: 'bg-white/8 border-white/12 text-white/50',
};

function getItemIcon(name: string, category: string) {
  const n = name.toLowerCase();
  if (n.includes('onion')) return '🧅';
  if (n.includes('tomato')) return '🍅';
  if (n.includes('potato')) return '🥔';
  if (n.includes('garlic')) return '🧄';
  if (n.includes('ginger')) return '🫚';
  if (n.includes('egg')) return '🥚';
  if (n.includes('milk')) return '🥛';
  if (n.includes('butter')) return '🧈';
  if (n.includes('paneer') || n.includes('cheese')) return '🧀';
  if (n.includes('salt')) return '🧂';
  return CATEGORY_ICONS[category] || '📦';
}

export default function PantryView() {
  const { pantryItems, addPantryItem, removePantryItem, updatePantryItem, setView, shoppingList, removeFromShoppingList, clearShoppingList } = useAppStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);
  const [activeTab, setActiveTab] = useState<'pantry' | 'shopping'>('pantry');
  const [search, setSearch] = useState('');
  const [newItem, setNewItem] = useState({ name: '', quantity: '', unit: 'piece', category: 'vegetables' });

  const filteredItems = pantryItems.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, PantryItem[]>);

  const handleAdd = () => {
    if (!newItem.name.trim()) return;
    addPantryItem({
      id: `pantry-${Date.now()}`,
      name: newItem.name.trim(),
      quantity: newItem.quantity || '1',
      unit: newItem.unit,
      category: newItem.category,
      addedAt: new Date(),
      expiryDays: 7,
    });
    setNewItem({ name: '', quantity: '', unit: 'piece', category: 'vegetables' });
    setShowAddForm(false);
    toast.success('Added to pantry!', {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const handleUpdate = () => {
    if (!editingItem || !editingItem.name.trim()) return;
    updatePantryItem(editingItem.id, editingItem);
    setEditingItem(null);
    toast.success('Updated successfully!', {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const handleQuickAdd = (item: typeof SUGGESTED_ITEMS[0]) => {
    addPantryItem({
      id: `pantry-${Date.now()}`,
      name: item.name,
      quantity: '1',
      unit: item.unit,
      category: item.category,
      addedAt: new Date(),
      expiryDays: 7,
    });
    toast.success(`${item.name} added!`, {
      style: { background: '#1a1a1a', color: '#fff', border: '1px solid rgba(34,197,94,0.3)' },
    });
  };

  const suggestionsToShow = SUGGESTED_ITEMS.filter(
    (s) => !pantryItems.find((p) => p.name.toLowerCase() === s.name.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-24 lg:pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white mb-2">My Pantry</h1>
          <p className="text-white/40">{pantryItems.length} items tracked</p>
        </div>
        <Button size="md" onClick={() => setShowAddForm(!showAddForm)} icon={<Plus size={16} />}>
          Add Item
        </Button>
      </motion.div>

      {/* Tab Toggle */}
      <div className="flex gap-2 p-1 bg-white/4 rounded-xl border border-white/8">
        <button
          onClick={() => setActiveTab('pantry')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'pantry' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
          }`}
        >
          📦 My Pantry ({pantryItems.length})
        </button>
        <button
          onClick={() => setActiveTab('shopping')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'shopping' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : 'text-white/40 hover:text-white/70'
          }`}
        >
          🛒 Shopping List ({shoppingList.length})
        </button>
      </div>

      {activeTab === 'pantry' ? (
        <>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: '📦', value: pantryItems.length, label: 'Total Items' },
          { icon: '⚠️', value: pantryItems.filter((i) => (i.expiryDays || 7) <= 2).length, label: 'Expiring Soon' },
          { icon: '✅', value: pantryItems.filter((i) => (i.expiryDays || 7) > 5).length, label: 'Well Stocked' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-white/8 bg-white/4 p-4 text-center">
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl border border-white/10 bg-white/4 p-5 space-y-4"
          >
            <h3 className="font-bold text-white">Add New Item</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Item name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="col-span-2 bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-orange-500/40 transition-all"
              />
              <input
                type="text"
                placeholder="Quantity"
                value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                className="bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-orange-500/40 transition-all"
              />
              <select
                value={newItem.unit}
                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                className="bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-orange-500/40 transition-all cursor-pointer appearance-none"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'white\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
              >
                {['kg', 'g', 'L', 'ml', 'piece', 'dozen', 'packet', 'bunch'].map((u) => (
                  <option key={u} value={u} className="bg-[#1a1a1a] text-white">{u}</option>
                ))}
              </select>
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="col-span-2 bg-white/6 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-orange-500/40 transition-all cursor-pointer appearance-none"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'white\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
              >
                {Object.keys(CATEGORY_ICONS).map((c) => (
                  <option key={c} value={c} className="bg-[#1a1a1a] text-white">{CATEGORY_ICONS[c]} {c}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleAdd} disabled={!newItem.name.trim()} className="flex-1">Add to Pantry</Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      {pantryItems.length > 0 && (
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search pantry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-orange-500/40 transition-all"
          />
        </div>
      )}

      {/* Pantry Items */}
      {pantryItems.length === 0 ? (
        <div className="text-center py-16">
          <Package size={48} className="text-white/20 mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl text-white mb-2">Pantry is empty</h3>
          <p className="text-white/40 text-sm mb-6">Start tracking your kitchen ingredients for smarter recipe suggestions</p>
          <Button onClick={() => setShowAddForm(true)} icon={<Plus size={16} />}>Add First Item</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedItems).map(([category, items]) => (
            <motion.div key={category} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">{CATEGORY_ICONS[category] || '📦'}</span>
                <span className="font-semibold text-white/70 capitalize">{category}</span>
                <span className="text-xs text-white/30">({items.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border group ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.other}`}
                  >
                    <Check size={14} className="flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      <p className="text-xs opacity-60">{item.quantity} {item.unit}</p>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingItem(item)}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        onClick={() => removePantryItem(item.id)}
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-500/20 text-red-400 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>

                    {(item.expiryDays || 7) <= 2 && (
                      <AlertTriangle size={14} className="text-yellow-400 flex-shrink-0" />
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md bg-[#1a1a1a] border border-white/10 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Edit Ingredient</h3>
                <button onClick={() => setEditingItem(null)} className="text-white/40 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1.5 block">Name</label>
                  <input
                    type="text"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1.5 block">Quantity</label>
                    <input
                      type="text"
                      value={editingItem.quantity}
                      onChange={(e) => setEditingItem({ ...editingItem, quantity: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1.5 block">Unit</label>
                    <select
                      value={editingItem.unit}
                      onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500/50 appearance-none"
                    >
                      {['kg', 'g', 'L', 'ml', 'piece', 'dozen', 'packet', 'bunch', 'unit'].map((u) => (
                        <option key={u} value={u} className="bg-[#1a1a1a]">{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1.5 block">Category</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500/50 appearance-none"
                  >
                    {Object.keys(CATEGORY_ICONS).map((c) => (
                      <option key={c} value={c} className="bg-[#1a1a1a]">{CATEGORY_ICONS[c]} {c}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button onClick={handleUpdate} className="flex-1">Save Changes</Button>
                  <Button variant="ghost" onClick={() => setEditingItem(null)}>Cancel</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Suggested items to add */}
      {suggestionsToShow.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag size={18} className="text-orange-400" />
            <h2 className="font-display font-bold text-xl text-white">Suggested Essentials</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {suggestionsToShow.slice(0, 9).map((item) => (
              <motion.button
                key={item.name}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuickAdd(item)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-white/8 bg-white/4 hover:bg-orange-500/8 hover:border-orange-500/25 transition-all text-left"
              >
                <span className="text-base">{getItemIcon(item.name, item.category)}</span>
                <div>
                  <p className="text-sm font-medium text-white/80">{item.name}</p>
                  <p className="text-xs text-white/30">Quick add</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Use pantry for recipes */}
      {pantryItems.length > 0 && (
        <div
          className="rounded-2xl border border-orange-500/20 p-5 cursor-pointer"
          style={{ background: 'linear-gradient(135deg, rgba(255,107,0,0.08) 0%, rgba(255,107,0,0.02) 100%)' }}
          onClick={() => setView('recipes')}
        >
          <div className="flex items-center gap-3">
            <div className="text-3xl">🍳</div>
            <div className="flex-1">
              <h3 className="font-bold text-white">Cook With Your Pantry</h3>
              <p className="text-white/50 text-sm">Find recipes you can make with {pantryItems.length} tracked items</p>
            </div>
            <div className="text-orange-400">→</div>
          </div>
        </div>
      )}
      </>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-white">To Buy</h2>
            {shoppingList.length > 0 && (
              <button onClick={clearShoppingList} className="text-xs text-white/30 hover:text-white transition-colors">Clear All</button>
            )}
          </div>
          
          {shoppingList.length === 0 ? (
            <div className="text-center py-16 border border-white/5 bg-white/2 rounded-3xl">
              <ShoppingBag size={48} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/40 text-sm">Your shopping list is empty.</p>
              <Button variant="ghost" size="sm" className="mt-4" onClick={() => setView('recipes')}>Browse Recipes</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {shoppingList.map((item) => (
                <motion.div
                  key={item}
                  layout
                  className="flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-md border border-white/20 flex items-center justify-center cursor-pointer hover:bg-orange-500/20"
                         onClick={() => {
                           addPantryItem({
                             id: `pantry-${Date.now()}`,
                             name: item,
                             quantity: '1',
                             unit: 'unit',
                             category: 'other',
                             addedAt: new Date()
                           });
                           removeFromShoppingList(item);
                           toast.success(`Moved ${item} to pantry!`);
                         }}>
                    </div>
                    <span className="text-sm text-white font-medium">{item}</span>
                  </div>
                  <button onClick={() => removeFromShoppingList(item)} className="text-white/20 hover:text-white">
                    <X size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
