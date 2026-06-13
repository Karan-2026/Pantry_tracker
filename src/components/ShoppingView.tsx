import React, { useState } from "react";
import { ShoppingItem, CurrencySymbol, PantryItem } from "../types";
import { CATEGORIES } from "../data";
import { Plus, Trash, CheckCircle2, Circle, Coins, ArrowRightLeft, Sparkles, AlertCircle, ShoppingCart } from "lucide-react";

interface ShoppingViewProps {
  items: ShoppingItem[];
  currencySymbol: CurrencySymbol;
  onAddItem: (item: Omit<ShoppingItem, "id" | "isCompleted">) => void;
  onToggleComplete: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onTransferToPantry: (id: string, customQty?: number) => void;
}

export default function ShoppingView({
  items,
  currencySymbol,
  onAddItem,
  onToggleComplete,
  onDeleteItem,
  onTransferToPantry,
}: ShoppingViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Pantry Staples");
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState("units");
  const [estimatedPrice, setEstimatedPrice] = useState(2.99);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddItem({
      name: name.trim(),
      category,
      quantity,
      unit,
      estimatedPrice: Number(estimatedPrice),
    });
    setName("");
    setQuantity(1);
    setEstimatedPrice(2.99);
    setIsAdding(false);
  };

  // Calculations for Expense tracker
  const totalCost = items.reduce((sum, item) => sum + (item.estimatedPrice * item.quantity), 0);
  const activeCost = items
    .filter((item) => !item.isCompleted)
    .reduce((sum, item) => sum + (item.estimatedPrice * item.quantity), 0);
  const completedCost = items
    .filter((item) => item.isCompleted)
    .reduce((sum, item) => sum + (item.estimatedPrice * item.quantity), 0);

  const completedCount = items.filter((item) => item.isCompleted).length;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Dynamic Expense Tracker & Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 flex items-center justify-center text-xl shrink-0">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Est. Budget</p>
            <h4 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-mono">
              {currencySymbol}
              {totalCost.toFixed(2)}
            </h4>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 flex items-center justify-center text-xl shrink-0">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Pending Shop</p>
            <h4 className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono">
              {currencySymbol}
              {activeCost.toFixed(2)}
            </h4>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center text-xl shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Bought / Carted</p>
            <h4 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {currencySymbol}
              {completedCost.toFixed(2)}
            </h4>
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex justify-between items-center bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base flex items-center gap-2">
          <span>Weekly Grocery List</span>
          <span className="text-xs text-gray-500 font-normal">
            ({completedCount}/{items.length} items carted)
          </span>
        </h3>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-xl text-xs sm:text-sm shadow-md transition-all duration-150 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Grocery Item</span>
        </button>
      </div>

      {/* Add Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full border border-gray-150 dark:border-gray-800 shadow-2xl animate-in fade-in zoom-in-95 duration-155">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-950 rounded-t-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Add to Shopping List</h3>
              <button
                onClick={() => setIsAdding(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sharp Cheddar Cheese"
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
                    <option value="bottle">bottle</option>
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
                    min="1"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-500 mb-1.5">Est. Price ({currencySymbol})</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={estimatedPrice}
                    onChange={(e) => setEstimatedPrice(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-800 rounded-xl text-sm bg-gray-50 dark:bg-gray-950"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-805 pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
                >
                  Add to List
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Items Grid / Table */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-center space-y-4">
          <div className="h-16 w-16 bg-blue-50 dark:bg-blue-950/20 text-blue-600 rounded-full flex items-center justify-center text-2xl">
            📋
          </div>
          <div className="max-w-md">
            <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">Your Shopping List is clear!</h4>
            <p className="text-sm text-gray-500 leading-relaxed">
              Plan out ingredients or custom staples you need to buy. Adding them here allows you to track pricing and quickly migrate them into your pantry after checkout!
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 tracking-wider">
                  <th className="py-4 px-6 w-1/12 text-center">Got It</th>
                  <th className="py-4 px-4 w-5/12">Item details</th>
                  <th className="py-4 px-2 w-2/12">Category</th>
                  <th className="py-4 px-2 w-2/12 font-mono">Est Cost</th>
                  <th className="py-4 px-6 w-2/12 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {items.map((item) => {
                  const matchedCat = CATEGORIES.find((c) => c.name === item.category);
                  const badgeStyle = matchedCat?.color || "bg-gray-50 text-gray-700 border-gray-100";
                  
                  return (
                    <tr
                      key={item.id}
                      className={`transition-all duration-150 ${
                        item.isCompleted
                          ? "bg-gray-50/50 dark:bg-gray-950/20 text-gray-450 dark:text-gray-500"
                          : "hover:bg-gray-50/30 dark:hover:bg-gray-800/30"
                      }`}
                    >
                      {/* Completeness checkbox */}
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => onToggleComplete(item.id)}
                          className="text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition duration-150 focus:outline-none cursor-pointer"
                        >
                          {item.isCompleted ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto" />
                          ) : (
                            <Circle className="h-5 w-5 mx-auto text-gray-300 hover:text-gray-500" />
                          )}
                        </button>
                      </td>

                      {/* Info & details */}
                      <td className="py-4 px-4">
                        <div
                          className={`font-semibold ${
                            item.isCompleted ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-gray-100"
                          }`}
                        >
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-550 dark:text-gray-400 mt-0.5">
                          {item.quantity} {item.unit}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${badgeStyle} opacity-90`}>
                          {item.category}
                        </span>
                      </td>

                      {/* Estimated Price */}
                      <td className="py-4 px-2 font-mono font-medium">
                        <span className={`${item.isCompleted ? "text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-gray-105"}`}>
                          {currencySymbol}
                          {(item.estimatedPrice * item.quantity).toFixed(2)}
                        </span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-normal">
                          {currencySymbol}
                          {item.estimatedPrice.toFixed(2)}/each
                        </span>
                      </td>

                      {/* Transfer and delete triggers */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2 items-center">
                          {item.isCompleted && (
                            <button
                              onClick={() => onTransferToPantry(item.id)}
                              title="Checkout: Move into My Pantry inventory"
                              className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:text-emerald-300 text-xs font-bold py-1.5 px-3 border border-emerald-100 dark:border-emerald-900/30 rounded-lg shadow-xs transition cursor-pointer shrink-0"
                            >
                              <ArrowRightLeft className="h-3 w-3" />
                              <span>Add to Pantry</span>
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-red-600 transition cursor-pointer"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
            <span>Premium Flow: When you check off an item, you can click "**Add to Pantry**" to immediately stock it into your active cooking inventory and clear it from your list!</span>
          </div>
        </div>
      )}
    </div>
  );
}
