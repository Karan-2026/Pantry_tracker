export interface PantryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  addedDate: string;
  expiryDate?: string; // ISO date string YYYY-MM-DD
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  isCompleted: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  isPantryItem: boolean;
}

export interface Recipe {
  name: string;
  difficulty: string;
  prepTime: string;
  cookTime: string;
  description: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  pantryMatchPercentage: number;
}

export type CurrencySymbol = "$" | "₹" | "€" | "£";

export interface AppSettings {
  currency: CurrencySymbol;
  customApiKey: string;
  showExpiringAlerts: boolean;
  onboarded: boolean;
  theme?: "light" | "dark";
}

export type ActiveTab = "pantry" | "recipes" | "shopping" | "settings";
