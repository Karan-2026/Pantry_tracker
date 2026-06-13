import { PantryItem, ShoppingItem, AppSettings, CurrencySymbol } from "./types";

export const DEFAULT_PREPOPULATED_PANTRY = (): PantryItem[] => {
  const today = new Date();
  
  // Helper to generate expiry dates relative to today
  const getExpiryDate = (daysAhead: number) => {
    const date = new Date();
    date.setDate(today.getDate() + daysAhead);
    return date.toISOString().split("T")[0];
  };

  return [
    {
      id: "p1",
      name: "Organic Potatoes",
      category: "Vegetables",
      quantity: 5,
      unit: "lbs",
      addedDate: today.toISOString().split("T")[0],
      expiryDate: getExpiryDate(14),
    },
    {
      id: "p2",
      name: "Yellow Onions",
      category: "Vegetables",
      quantity: 3,
      unit: "units",
      addedDate: today.toISOString().split("T")[0],
      expiryDate: getExpiryDate(10),
    },
    {
      id: "p3",
      name: "Fresh Eggs",
      category: "Proteins",
      quantity: 12,
      unit: "units",
      addedDate: today.toISOString().split("T")[0],
      expiryDate: getExpiryDate(4), // Expiring soon relative to 4 days
    },
    {
      id: "p4",
      name: "Roma Tomatoes",
      category: "Vegetables",
      quantity: 4,
      unit: "units",
      addedDate: today.toISOString().split("T")[0],
      expiryDate: getExpiryDate(2), // Very soon expiring (red warning upcoming)
    },
    {
      id: "p5",
      name: "Sourdough Bread",
      category: "Bakery",
      quantity: 1,
      unit: "loaf",
      addedDate: today.toISOString().split("T")[0],
      expiryDate: getExpiryDate(-1), // Already expired (Red warning) for first-time experience visual showcase!
    }
  ];
};

export const DEFAULT_SHOPPING_LIST = (): ShoppingItem[] => {
  return [
    {
      id: "s1",
      name: "Extra Virgin Olive Oil",
      category: "Bakery & Oils",
      quantity: 1,
      unit: "bottle",
      estimatedPrice: 8.99,
      isCompleted: false,
    },
    {
      id: "s2",
      name: "Sea Salt",
      category: "Pantry Staples",
      quantity: 1,
      unit: "container",
      estimatedPrice: 2.50,
      isCompleted: false,
    },
    {
      id: "s3",
      name: "Whole Milk",
      category: "Dairy",
      quantity: 1,
      unit: "gallon",
      estimatedPrice: 3.99,
      isCompleted: true, // Show already checked off to show UI functional flow
    }
  ];
};

export const DEFAULT_SETTINGS: AppSettings = {
  currency: "$",
  customApiKey: "",
  showExpiringAlerts: true,
  onboarded: false,
  theme: "light",
};

export const CATEGORIES = [
  { name: "Vegetables", color: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/30", icon: "Carrot" },
  { name: "Proteins", color: "bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-300 dark:border-red-900/30", icon: "Egg" },
  { name: "Dairy", color: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/30", icon: "Milk" },
  { name: "Bakery", color: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-900/30", icon: "Croissant" },
  { name: "Pantry Staples", color: "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20 dark:text-purple-300 dark:border-purple-900/30", icon: "Package" },
  { name: "Fruits", color: "bg-pink-50 text-pink-700 border-pink-100 dark:bg-pink-950/20 dark:text-pink-300 dark:border-pink-900/30", icon: "Apple" },
  { name: "Grains", color: "bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950/20 dark:text-orange-300 dark:border-orange-900/30", icon: "Wheat" },
  { name: "Others", color: "bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-950/20 dark:text-slate-300 dark:border-slate-900/30", icon: "HelpCircle" },
];

export const CURRENCY_OPTIONS: { symbol: CurrencySymbol; name: string }[] = [
  { symbol: "$", name: "USD ($)" },
  { symbol: "₹", name: "INR (₹)" },
  { symbol: "€", name: "EUR (€)" },
  { symbol: "£", name: "GBP (£)" }
];
