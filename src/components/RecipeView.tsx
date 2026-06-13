import React, { useState } from "react";
import { PantryItem, Recipe, RecipeIngredient, ShoppingItem } from "../types";
import { Sparkles, Utensils, Clock, Flame, ListOrdered, CheckCircle, Plus, AlertCircle, RefreshCw } from "lucide-react";

interface RecipeViewProps {
  pantryItems: PantryItem[];
  customApiKey: string;
  onAddShoppingItem: (name: string, category: string, quantity: number, unit: string) => void;
}

export default function RecipeView({ pantryItems, customApiKey, onAddShoppingItem }: RecipeViewProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"only-available" | "all">("only-available");
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingSteps = [
    "Harvesting your storage inventory...",
    "Brainstorming combination mechanics with chef-grade standards...",
    "Structuring preparation procedures...",
    "Polishing the final step-by-step guides...",
  ];

  const generateRecipes = async () => {
    if (pantryItems.length === 0) {
      setError("Please add at least one ingredient to your pantry first!");
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep(0);

    // Setup an interval to advance loading messages for standard waiting response
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      // Pass ingredients to backend proxy
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ingredients: pantryItems.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unit: item.unit,
          })),
          mode,
          customApiKey: customApiKey || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate recipes.");
      }

      setRecipes(data.recipes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong while composing recipe ideas.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleAddMissingToShopping = (ingredientName: string) => {
    // Generate shopping list item
    onAddShoppingItem(ingredientName, "Proteins & Fresh", 1, "units");
    alert(`Added "${ingredientName}" to your shopping list!`);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Search Recipe Panel */}
      <div className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xs">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 h-64 w-64 bg-white/5 rounded-full pointer-events-none" />
        <div className="relative max-w-2xl">
          <p className="text-emerald-100 text-xs font-extrabold uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>AI powered by Gemini</span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">What can we cook today?</h2>
          <p className="text-emerald-50 text-sm mt-3 leading-relaxed">
            Let Gemini analyze your current pantry supply of <span className="font-bold underline text-white">{pantryItems.length} items</span> and recommend creative dishes instantly. No grocery store visits required!
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t border-white/20 pt-6">
            <div className="flex gap-2">
              <button
                onClick={() => setMode("only-available")}
                className={`py-2 px-4 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer ${
                  mode === "only-available"
                    ? "bg-white text-emerald-700 shadow-md"
                    : "bg-emerald-750 text-emerald-100 hover:bg-emerald-700 hover:text-white"
                }`}
              >
                Strict Mode (Have everything)
              </button>
              <button
                onClick={() => setMode("all")}
                className={`py-2 px-4 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer ${
                  mode === "all"
                    ? "bg-white text-emerald-700 shadow-md"
                    : "bg-emerald-750 text-emerald-100 hover:bg-emerald-700 hover:text-white"
                }`}
              >
                Creative Mode (Some extra staples)
              </button>
            </div>

            <button
              onClick={generateRecipes}
              disabled={loading || pantryItems.length === 0}
              className={`flex items-center justify-center gap-2 w-full sm:w-auto bg-amber-400 hover:bg-amber-300 disabled:bg-emerald-900/30 disabled:text-emerald-300 disabled:cursor-not-allowed text-stone-900 font-bold text-sm py-3 px-6 rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shrink-0`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Compose Custom Recipes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Error Container */}
      {error && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Generation Error</p>
            <p className="text-xs opacity-90 mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Loading Canvas */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 px-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-4">
          <div className="relative">
            <div className="h-14 w-14 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Utensils className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 animate-pulse text-center">
            {loadingSteps[loadingStep]}
          </p>
          <p className="text-xs text-gray-400">Gemini 3.5 Flash is cooking up ideas...</p>
        </div>
      )}

      {/* Results Rendering */}
      {!loading && recipes.length > 0 && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Utensils className="h-5 w-5 text-emerald-600" />
              <span>Gemini Recommendations</span>
            </h3>
            <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 py-1 px-2 rounded-lg font-mono">
              {recipes.length} dishes generated
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <div
                key={recipe.name}
                className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div className="p-5 border-b border-gray-50 dark:border-gray-805 flex-1 space-y-4">
                  {/* Title & Badge */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-gray-900 dark:text-gray-100 leading-snug">{recipe.name}</h4>
                      <span className="px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0">
                        {recipe.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed italic">{recipe.description}</p>
                  </div>

                  {/* Cook parameters */}
                  <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-950 px-3 py-2 rounded-xl text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <span>Prep: {recipe.prepTime}</span>
                    </span>
                    <span className="text-gray-300 dark:text-gray-800">|</span>
                    <span className="flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5 text-orange-500" />
                      <span>Cook: {recipe.cookTime}</span>
                    </span>
                  </div>

                  {/* Pantry Match indicator */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-700 dark:text-gray-300">Pantry match:</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{recipe.pantryMatchPercentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full"
                        style={{ width: `${recipe.pantryMatchPercentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Ingredients Checklist */}
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-gray-500">Requirements Check</p>
                    <ul className="text-xs space-y-2">
                      {recipe.ingredients.map((ing) => (
                        <li key={ing.name} className="flex justify-between items-center gap-2">
                          <span className={`flex items-center gap-1.5 ${ing.isPantryItem ? "text-gray-800 dark:text-gray-200" : "text-gray-400 font-medium"}`}>
                            <CheckCircle className={`h-3.5 w-3.5 shrink-0 ${ing.isPantryItem ? "text-emerald-600" : "text-gray-200"}`} />
                            <span>{ing.name} ({ing.amount})</span>
                          </span>
                          {!ing.isPantryItem && (
                            <button
                              onClick={() => handleAddMissingToShopping(ing.name)}
                              title="Add missing stamp to shopping list"
                              className="text-[10px] text-emerald-600 hover:text-emerald-800 font-bold flex items-center gap-0.5 cursor-pointer hover:underline"
                            >
                              <Plus className="h-2.5 w-2.5" /> Shopping
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Directions list */}
                  <div className="space-y-2.5 pt-3 border-t border-gray-100 dark:border-gray-850">
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-gray-500 flex items-center gap-1">
                      <ListOrdered className="h-3.5 w-3.5" />
                      <span>Instructions</span>
                    </p>
                    <ol className="text-xs text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed decimal list-inside pl-1">
                      {recipe.instructions.map((step, idx) => (
                        <li key={idx} className="list-decimal pl-1">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Recommendations yet */}
      {!loading && recipes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl text-center space-y-4">
          <div className="h-16 w-16 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-full flex items-center justify-center text-2xl">
            🍲
          </div>
          <div className="max-w-md">
            <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">Interactive Recipes Awaiting Generation</h4>
            <p className="text-sm text-gray-500 leading-relaxed">
              No recipes compiled for this session yet. Choose a dynamic restriction filter above, then click **Compose Custom Recipes** to query our smart culinary chef.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
