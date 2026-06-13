import React, { useState, useEffect } from "react";
import Tabs from "./components/Tabs";
import OnboardingModal from "./components/OnboardingModal";
import PantryView from "./components/PantryView";
import RecipeView from "./components/RecipeView";
import ShoppingView from "./components/ShoppingView";
import SettingsView from "./components/SettingsView";
import { PantryItem, ShoppingItem, AppSettings, ActiveTab, CurrencySymbol } from "./types";
import { DEFAULT_PREPOPULATED_PANTRY, DEFAULT_SHOPPING_LIST, DEFAULT_SETTINGS } from "./data";
import { Sparkles, AlertTriangle, ShieldCheck, HelpCircle, Key, Trash2, Sun, Moon } from "lucide-react";

export default function App() {
  // --- Core State Machine ---
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<ActiveTab>("pantry");
  const [expiringAlerts, setExpiringAlerts] = useState<string[]>([]);

  // State to check if initial data has loaded from localStorage
  const [isInitialized, setIsInitialized] = useState(false);

  // --- Load localStorage values ---
  useEffect(() => {
    try {
      const storedPantry = localStorage.getItem("kitchen_pantry");
      const storedShopping = localStorage.getItem("kitchen_shopping");
      const storedSettings = localStorage.getItem("kitchen_settings");

      if (storedPantry) {
        setPantryItems(JSON.parse(storedPantry));
      } else {
        // Pre-populate pantry for first time to show value immediately
        setPantryItems(DEFAULT_PREPOPULATED_PANTRY());
      }

      if (storedShopping) {
        setShoppingItems(JSON.parse(storedShopping));
      } else {
        setShoppingItems(DEFAULT_SHOPPING_LIST());
      }

      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (e) {
      console.error("Failed to restore app states:", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // --- Save states to localStorage on change ---
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("kitchen_pantry", JSON.stringify(pantryItems));
  }, [pantryItems, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("kitchen_shopping", JSON.stringify(shoppingItems));
  }, [shoppingItems, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("kitchen_settings", JSON.stringify(settings));
  }, [settings, isInitialized]);

  // --- Dark/Light Mode Tailwind Sync ---
  useEffect(() => {
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [settings.theme]);

  // --- Analyze Expires/Warnings ---
  useEffect(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const warnings: string[] = [];

    pantryItems.forEach((item) => {
      if (!item.expiryDate) return;
      const exp = new Date(item.expiryDate);
      exp.setHours(0,0,0,0);
      const diffTime = exp.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        warnings.push(`"${item.name}" has expired!`);
      } else if (diffDays === 0) {
        warnings.push(`"${item.name}" expires today!`);
      } else if (diffDays <= 3) {
        warnings.push(`"${item.name}" is expiring in ${diffDays} day${diffDays > 1 ? "s" : ""}!`);
      }
    });

    setExpiringAlerts(warnings);
  }, [pantryItems]);

  // --- Action Handlers ---

  const handleAddPantryItem = (item: Omit<PantryItem, "id" | "addedDate">) => {
    const today = new Date().toISOString().split("T")[0];
    const newItem: PantryItem = {
      ...item,
      id: "p_" + Date.now(),
      addedDate: today,
    };
    setPantryItems((prev) => [...prev, newItem]);
  };

  const handleUpdatePantryQty = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleDeletePantryItem(id);
    } else {
      setPantryItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity: parseFloat(newQty.toFixed(2)) } : item))
      );
    }
  };

  const handleDeletePantryItem = (id: string) => {
    setPantryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditPantryItem = (updatedItem: PantryItem) => {
    setPantryItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleAddShoppingItem = (item: Omit<ShoppingItem, "id" | "isCompleted">) => {
    const newItem: ShoppingItem = {
      ...item,
      id: "s_" + Date.now(),
      isCompleted: false,
    };
    setShoppingItems((prev) => [...prev, newItem]);
  };

  const handleRecipeViewAddShoppingItem = (name: string, category: string, quantity: number, unit: string) => {
    handleAddShoppingItem({
      name,
      category,
      quantity,
      unit,
      estimatedPrice: 1.99,
    });
  };

  const handleToggleShoppingComplete = (id: string) => {
    setShoppingItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCompleted: !item.isCompleted } : item))
    );
  };

  const handleDeleteShoppingItem = (id: string) => {
    setShoppingItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Transfer item from grocery cart to active cooking pantry list automatically! Excellent UX.
  const handleTransferToPantry = (id: string) => {
    const shopItem = shoppingItems.find((s) => s.id === id);
    if (!shopItem) return;

    const today = new Date().toISOString().split("T")[0];
    
    // Set standard relative expiry date
    const exp = new Date();
    exp.setDate(exp.getDate() + 10); // Standard 10 day relative expiry indicator

    // Check if ingredient already exists in current pantry
    const existingIndex = pantryItems.findIndex(
      (p) => p.name.toLowerCase().trim() === shopItem.name.toLowerCase().trim()
    );

    if (existingIndex > -1) {
      // Ingredient in pantry: just increment quantity!
      const updated = [...pantryItems];
      updated[existingIndex].quantity += shopItem.quantity;
      setPantryItems(updated);
    } else {
      // Ingredient brand-new: create pantry item
      const newPantryItem: PantryItem = {
        id: "p_" + Date.now(),
        name: shopItem.name,
        category: shopItem.category,
        quantity: shopItem.quantity,
        unit: shopItem.unit,
        addedDate: today,
        expiryDate: exp.toISOString().split("T")[0],
      };
      setPantryItems((prev) => [...prev, newPantryItem]);
    }

    // Filter shopping item list to remove the transferred item
    setShoppingItems((prev) => prev.filter((s) => s.id !== id));
  };

  // Load template essentials
  const handlePrepopulatePantry = () => {
    setPantryItems(DEFAULT_PREPOPULATED_PANTRY());
  };

  // Settings triggers
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleOnboardingComplete = (config: { currency: CurrencySymbol; customApiKey: string }) => {
    setSettings({
      currency: config.currency,
      customApiKey: config.customApiKey,
      showExpiringAlerts: true,
      onboarded: true,
    });
  };

  const handleClearAllData = () => {
    localStorage.removeItem("kitchen_pantry");
    localStorage.removeItem("kitchen_shopping");
    localStorage.removeItem("kitchen_settings");
    setPantryItems([]);
    setShoppingItems([]);
    setSettings({ ...DEFAULT_SETTINGS, onboarded: false });
    setActiveTab("pantry");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-gray-800 dark:bg-gray-950 dark:text-gray-100 font-sans leading-normal selection:bg-emerald-150">
      {/* 1. Welcoming Dynamic Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 py-5 px-6 shrink-0 relative">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl" id="app-logo">🍳</span>
              <h1 className="text-xl font-extrabold tracking-tight font-sans text-gray-900 dark:text-white">
                Chef's Hub
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 py-0.5 px-2 rounded-full border border-emerald-100">
                Pantry Tracker & Recipes
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Your smart full-stack culinary assistant. Track expiry dates, budget expenses, and compile recipes with Gemini.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Dark/Light Toggle */}
            <button
              onClick={() => handleUpdateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
              className="p-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-950 dark:hover:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-605 dark:text-gray-300 transition-colors shadow-2xs cursor-pointer flex items-center justify-center"
              title={settings.theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {settings.theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-500" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-550" />
              )}
            </button>

            <div className="py-1 px-3 bg-gray-50 dark:bg-gray-950 rounded-xl border border-gray-100 dark:border-gray-850 text-xs font-medium flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
              <span>Currency Used:</span>
              <span className="font-bold text-gray-950 dark:text-white">{settings.currency}</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Soon-To-Expire Toast Alert Bar */}
      {settings.showExpiringAlerts && expiringAlerts.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/25 border-b border-amber-100 dark:border-amber-900/30 px-6 py-3 shrink-0">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Inventory Warning:</strong> Some items in your stock lists are expired or expiring soon, let's cook them!
              </span>
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setActiveTab("pantry")}
                className="underline font-bold hover:text-amber-950 whitespace-nowrap cursor-pointer"
              >
                View Expirations
              </button>
              <button
                onClick={() => handleUpdateSettings({ showExpiringAlerts: false })}
                className="text-amber-600 hover:text-amber-950 font-bold px-1"
                title="Dismiss warning bar"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Global Tabs Menu */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        pantryCount={pantryItems.length}
        shoppingCount={shoppingItems.filter((s) => !s.isCompleted).length}
      />

      {/* 4. Onboarding Checklist Overlay */}
      {!settings.onboarded && (
        <OnboardingModal settings={settings} onComplete={handleOnboardingComplete} />
      )}

      {/* 5. Switch Active Panel Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "pantry" && (
          <PantryView
            items={pantryItems}
            onAddItem={handleAddPantryItem}
            onUpdateQty={handleUpdatePantryQty}
            onDeleteItem={handleDeletePantryItem}
            onPrepopulate={handlePrepopulatePantry}
            onEditItem={handleEditPantryItem}
          />
        )}

        {activeTab === "recipes" && (
          <RecipeView
            pantryItems={pantryItems}
            customApiKey={settings.customApiKey}
            onAddShoppingItem={handleRecipeViewAddShoppingItem}
          />
        )}

        {activeTab === "shopping" && (
          <ShoppingView
            items={shoppingItems}
            currencySymbol={settings.currency}
            onAddItem={handleAddShoppingItem}
            onToggleComplete={handleToggleShoppingComplete}
            onDeleteItem={handleDeleteShoppingItem}
            onTransferToPantry={handleTransferToPantry}
          />
        )}

        {activeTab === "settings" && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onClearData={handleClearAllData}
          />
        )}
      </main>

      {/* 6. Footer layout */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-4 px-6 text-center text-xs text-gray-400 shrink-0">
        <p className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Chef's Hub Smart Assistant © 2026. Made with love.</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Local privacy protection active</span>
          </span>
        </p>
      </footer>
    </div>
  );
}
