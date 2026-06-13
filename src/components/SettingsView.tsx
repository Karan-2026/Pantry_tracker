import React, { useState } from "react";
import { AppSettings, CurrencySymbol } from "../types";
import { CURRENCY_OPTIONS } from "../data";
import { KeyRound, ShieldCheck, Coins, RefreshCw, AlertTriangle, Eye, EyeOff, Save, Trash, Sun, Moon } from "lucide-react";

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearData: () => void;
}

export default function SettingsView({ settings, onUpdateSettings, onClearData }: SettingsViewProps) {
  const [apiKey, setApiKey] = useState(settings.customApiKey);
  const [showKey, setShowKey] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ customApiKey: apiKey });
    triggerSuccess("Custom API key updated successfully!");
  };

  const handleCurrencyChange = (sym: CurrencySymbol) => {
    onUpdateSettings({ currency: sym });
    triggerSuccess(`Currency updated to ${sym}`);
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Quick Success Toast */}
      {successMsg && (
        <div className="bg-emerald-600 text-white text-xs font-semibold py-3 px-5 rounded-xl shadow-md flex justify-between items-center animate-in fade-in slide-in-from-top-3 duration-200">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg(null)}>✕</button>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 space-y-6 shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 font-sans tracking-tight">Application Control Panel</h3>
          <p className="text-xs text-gray-500 mt-1">Configure your local API preferences, shopping currencies, and database states.</p>
        </div>

        {/* 1. Currency Customization */}
        <div className="border-t border-gray-100 dark:border-gray-850 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
            <Coins className="h-4 w-4 text-emerald-600" />
            <span>Customize Currency Symbol</span>
          </div>
          <p className="text-xs text-gray-500">
            Changes the currency formatting across all shopping list items, estimates, and budgets.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CURRENCY_OPTIONS.map((opt) => (
              <button
                key={opt.symbol}
                onClick={() => handleCurrencyChange(opt.symbol)}
                className={`py-3 px-2 border rounded-xl text-center flex flex-col items-center justify-center transition-all ${
                  settings.currency === opt.symbol
                    ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold ring-2 ring-emerald-600/10"
                    : "border-gray-200 hover:border-gray-300 dark:border-gray-800 text-gray-700 dark:text-gray-300"
                }`}
              >
                <span className="text-xl mb-0.5">{opt.symbol}</span>
                <span className="text-[10px] uppercase tracking-wider text-gray-400">{opt.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Theme Selection */}
        <div className="border-t border-gray-100 dark:border-gray-800 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
            {settings.theme === "dark" ? <Moon className="h-4 w-4 text-emerald-600" /> : <Sun className="h-4 w-4 text-emerald-600" />}
            <span>Visual Theme Mode</span>
          </div>
          <p className="text-xs text-gray-500">
            Switch between Light Mode or Dark Mode. Your preference is persisted automatically.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <button
              onClick={() => {
                onUpdateSettings({ theme: "light" });
                triggerSuccess("Switched to Light mode");
              }}
              className={`py-3 px-4 border rounded-xl text-center flex items-center justify-center gap-2 transition-all cursor-pointer ${
                settings.theme !== "dark"
                  ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold ring-2 ring-emerald-600/10"
                  : "border-gray-200 hover:border-gray-300 dark:border-gray-800 text-gray-700 dark:text-gray-300"
              }`}
            >
              <Sun className="h-4 w-4" />
              <span className="text-xs font-semibold">Light Mode</span>
            </button>
            <button
              onClick={() => {
                onUpdateSettings({ theme: "dark" });
                triggerSuccess("Switched to Dark mode");
              }}
              className={`py-3 px-4 border rounded-xl text-center flex items-center justify-center gap-2 transition-all cursor-pointer ${
                settings.theme === "dark"
                  ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold ring-2 ring-emerald-600/10"
                  : "border-gray-200 hover:border-gray-300 dark:border-gray-800 text-gray-700 dark:text-gray-300"
              }`}
            >
              <Moon className="h-4 w-4" />
              <span className="text-xs font-semibold">Dark Mode</span>
            </button>
          </div>
        </div>

        {/* 2. Custom Gemini API Secret */}
        <div className="border-t border-gray-100 dark:border-gray-850 pt-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
            <KeyRound className="h-4 w-4 text-emerald-600" />
            <span>Developer Gemini API Setup</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            The application pre-configures a free shared key server-side. However, to guarantee prompt processing speeds or bypass shared usage limits, you can connect your own key from Google AI Studio.
          </p>

          <form onSubmit={handleSaveApiKey} className="space-y-3">
            <div className="flex gap-2 relative">
              <input
                type={showKey ? "text" : "password"}
                placeholder={settings.customApiKey ? "••••••••••••••••••••••••" : "AI Studio Key (Alphanumeric secret key)"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="block w-full px-3 py-2.5 border border-gray-300 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-950 text-gray-950 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-24 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                type="submit"
                className="bg-gray-800 hover:bg-gray-900 dark:bg-gray-100 dark:hover:bg-white text-white dark:text-gray-900 font-semibold text-xs py-2 px-4 rounded-xl shadow-xs shrink-0 flex items-center gap-1 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Key</span>
              </button>
            </div>
            {settings.customApiKey && (
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 leading-relaxed">
                ● Active: App is querying Gemini via your local custom API key credential.
              </p>
            )}
          </form>

          <div className="p-3 bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-xl flex gap-2 items-start text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Security Protocol:</strong> Your private key is kept isolated in Client-Side `localStorage` on this machine. Requests are sent securely via SSL and are piped exclusively through Google server backends. We do not save or record logs showing your credentials.
            </span>
          </div>
        </div>

        {/* 3. Dangerous Area / Data Reset */}
        <div className="border-t border-gray-100 dark:border-gray-850 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Factory Reset & Danger Zone</span>
          </div>
          <p className="text-xs text-gray-500">
            Clicking reset will delete all your local ingredients, cached grocery list data, custom settings and API keys forever. This action is irreversible.
          </p>

          <button
            onClick={() => {
              if (confirm("Are you absolutely sure you want to clear all pantry ingredients, settings and shopping statistics?")) {
                onClearData();
                triggerSuccess("All data cleared successfully.");
              }
            }}
            className="flex items-center justify-center gap-1.5 border border-red-200 hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-950/20 text-red-700 dark:text-red-300 font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
          >
            <Trash className="h-3.5 w-3.5" />
            <span>Wipe All Local Storage Memory</span>
          </button>
        </div>
      </div>
    </div>
  );
}
