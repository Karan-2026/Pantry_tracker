import React, { useState } from "react";
import { PantryItem, CurrencySymbol } from "../types";
import { CATEGORIES } from "../data";
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  Calendar,
  AlertTriangle,
  Minus,
  Sparkles,
  Info,
  ChevronDown
} from "lucide-react";

interface PantryViewProps {
  items: PantryItem[];
  onAddItem: (item: Omit<PantryItem, "id" | "addedDate">) => void;
  onUpdateQty: (id: string, newQty: number) => void;
  onDeleteItem: (id: string) => void;
  onPrepopulate: () => void;
  onEditItem: (item: PantryItem) => void;
}

export default function PantryView({
  items,
  onAddItem,
  onUpdateQty,
  onDeleteItem,
  onPrepopulate,
  onEditItem
}: PantryViewProps) {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isAdding, setIsAdding] = useState(false);
  
  // Expiry styling function
  const getExpiryLabel = (expiryDateStr?: string) => {
    if (!expiryDateStr) return { label: "No Expiry", color: "text-gray-400 bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800" };
    
    const expiry = new Date(expiryDateStr);
    const today = new Date();
    // Normalize both to midnight for accurate day counts
    expiry.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { label: `Expired (${Math.abs(diffDays)}d ago)`, color: "text-red-700 bg-red-50 border-red-100 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900/30 font-semibold" };
    } else if (diffDays === 0) {
      return { label: "Expires Today!", color: "text-red-700 bg-red-50 border-red-100 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900/30 animate-pulse font-semibold" };
    } else if (diffDays <= 3) {
      return { label: `Expiring soon (${diffDays}d)`, color: "text-amber-700 bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900/30" };
    } else {
      return { label: `Good (exp. in ${diffDays}d)`, color: "text-emerald-700 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/30" };
    }
  };

  // Add Item form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState("units");
  const [expiryDate, setExpiryDate] = useState("");

  // Edit Item modal state
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddItem({
      name: name.trim(),
      category,
      quantity: Number(quantity),
      unit,
      expiryDate: expiryDate || undefined
    });
    // Reset Form
    setName("");
    setQuantity(1);
    setExpiryDate("");
    setIsAdding(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    onEditItem(editingItem);
    setEditingItem(null);
  };

  // Filtering Logic
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search kitchen ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2 items-center">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2.5 px-3 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm shadow-md transition-all duration-150 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Item</span>
          </button>
        </div>
      </div>

      {/* Adding Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full border border-gray-150 dark:border-gray-800 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-950 rounded-t-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Add Ingredient to Pantry</h3>
              <button
                onClick={() => setIsAdding(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Ingredient Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sliced Mushrooms, Lemon"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Unit of Measure</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  >
                    <option value="units">units</option>
                    <option value="lbs">lbs</option>
                    <option value="oz">oz</option>
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="cups">cups</option>
                    <option value="loaf">loaf</option>
                    <option value="eggs">eggs</option>
                    <option value="bags">bags</option>
                    <option value="tins">tins</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0.1, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Expiry Date (Opt)</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 text-gray-700 dark:text-gray-300"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                >
                  Add Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Editing Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full border border-gray-150 dark:border-gray-800 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-950 rounded-t-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Edit {editingItem.name}</h3>
              <button
                onClick={() => setEditingItem(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Ingredient Name</label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Category</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Unit of Measure</label>
                  <select
                    value={editingItem.unit}
                    onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  >
                    <option value="units">units</option>
                    <option value="lbs">lbs</option>
                    <option value="oz">oz</option>
                    <option value="g">g</option>
                    <option value="ml">ml</option>
                    <option value="cups">cups</option>
                    <option value="loaf">loaf</option>
                    <option value="eggs">eggs</option>
                    <option value="bags">bags</option>
                    <option value="tins">tins</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    value={editingItem.quantity}
                    onChange={(e) => setEditingItem({ ...editingItem, quantity: Math.max(0.1, Number(e.target.value)) })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Expiry Date</label>
                  <input
                    type="date"
                    value={editingItem.expiryDate || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, expiryDate: e.target.value || undefined })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950 text-gray-700 dark:text-gray-350"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Grid & Table Layout */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-center space-y-4">
          <div className="h-16 w-16 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-full flex items-center justify-center text-2xl">
            🧅
          </div>
          <div className="max-w-md">
            <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">Your pantry is clean but empty!</h4>
            <p className="text-sm text-gray-500 leading-relaxed">
              {searchTerm || selectedCategory !== "All"
                ? "No items match your active dynamic filters. Try clearing your search parameters."
                : "A well-stocked pantry is the heart of beautiful meals. Start by adding a single ingredient, or pre-populate common kitchen supplies instantly with our template!"}
            </p>
          </div>

          {!searchTerm && selectedCategory === "All" && (
            <button
              onClick={onPrepopulate}
              className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-sm py-2 px-5 border border-emerald-100 rounded-xl transition duration-150 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Pre-populate Pantry Essentials</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 tracking-wider">
                  <th className="py-4 px-6">Ingredient</th>
                  <th className="py-4 px-3">Category</th>
                  <th className="py-4 px-3 text-center">In-Stock Quantity</th>
                  <th className="py-4 px-3">Status / Expiry</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {filteredItems.map((item) => {
                  const expiryInfo = getExpiryLabel(item.expiryDate);
                  const matchedCat = CATEGORIES.find((c) => c.name === item.category);
                  const badgeStyle = matchedCat?.color || "bg-gray-50 text-gray-700 border-gray-100";
                  
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-all duration-150">
                      <td className="py-4 px-6">
                        <div className="font-semibold text-gray-900 dark:text-gray-100">{item.name}</div>
                        <div className="text-xs text-gray-400 mt-0.5">Added on {item.addedDate}</div>
                      </td>
                      
                      <td className="py-4 px-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${badgeStyle}`}>
                          {item.category}
                        </span>
                      </td>

                      <td className="py-4 px-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onUpdateQty(item.id, Math.max(0, item.quantity - 1))}
                            className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 p-1.5 rounded-lg text-gray-600 dark:text-gray-300 hover:text-red-650 transition cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-bold min-w-[32px] text-gray-900 dark:text-gray-100">
                            {item.quantity} <span className="text-xs text-gray-400 font-normal">{item.unit}</span>
                          </span>
                          <button
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 p-1.5 rounded-lg text-gray-600 dark:text-gray-300 transition cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${expiryInfo.color}`}>
                          {item.expiryDate && <Calendar className="h-3 w-3 shrink-0" />}
                          <span>{expiryInfo.label}</span>
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingItem(item)}
                            title="Edit fully"
                            className="p-2 border border-gray-150 dark:border-gray-800 border-none hover:bg-gray-150 dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            title="Remove item"
                            className="p-2 border border-gray-150 dark:border-gray-800 border-none hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-gray-400 hover:text-red-650 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs text-gray-500 dark:text-gray-400 gap-2">
            <div className="flex gap-2 items-center">
              <Info className="h-4 w-4 text-emerald-600" />
              <span>Tip: Expired or soon-to-expire ingredients are code-marked to draw visual awareness. Let's make an AI recipe with expiring ingredients first to prevent waste!</span>
            </div>
            <span className="font-semibold">{filteredItems.length} listed ingredients</span>
          </div>
        </div>
      )}
    </div>
  );
}
