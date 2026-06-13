import React, { useState } from "react";
import { AppSettings, CurrencySymbol } from "../types";
import { Sparkles, ArrowRight, ShieldCheck, KeyRound } from "lucide-react";
import { CURRENCY_OPTIONS } from "../data";

interface OnboardingModalProps {
  settings: AppSettings;
  onComplete: (config: { currency: CurrencySymbol; customApiKey: string }) => void;
}

export default function OnboardingModal({ settings, onComplete }: OnboardingModalProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencySymbol>(settings.currency || "$");
  const [apiKey, setApiKey] = useState(settings.customApiKey || "");
  const [showKeyInfo, setShowKeyInfo] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      currency: selectedCurrency,
      customApiKey: apiKey,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-200">
        <div className="p-6 bg-linear-to-r from-emerald-600 to-teal-500 text-white relative">
          <div className="absolute right-6 top-6 opacity-15">
            <Sparkles className="h-24 w-24" />
          </div>
          <p className="text-emerald-100 text-xs uppercase font-extrabold tracking-widest mb-1">Welcome Companion</p>
          <h2 className="text-2xl font-bold font-sans tracking-tight">Smart Pantry & AI Recipes</h2>
          <p className="text-sm text-emerald-50 mt-2">
            Let's customize your kitchen manager to get you the best cooking recipes and accurate budget tracking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Section 1: Currency Preference */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
              1. What is your preferred currency symbol?
            </label>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              We'll use this to estimate ingredient costs and track weekly shopping lists.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {CURRENCY_OPTIONS.map((opt) => (
                <button
                  key={opt.symbol}
                  type="button"
                  onClick={() => setSelectedCurrency(opt.symbol)}
                  className={`flex flex-col items-center justify-center py-4 px-2 rounded-xl border text-center transition-all duration-150 ${
                    selectedCurrency === opt.symbol
                      ? "border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold ring-2 ring-emerald-600/20"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-850/40 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className="text-2xl mb-1">{opt.symbol}</span>
                  <span className="text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    {opt.name.split(" ")[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Gemini API Key (Optional) */}
          <div className="border-t border-gray-100 dark:border-gray-800 pt-5">
            <div className="flex items-start justify-between">
              <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                2. Custom Gemini API Key (Optional)
              </label>
            </div>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              By default, this app includes a free server-side key. You can also paste your own API Key to have unlimited usage, kept strictly secure in your browser.
            </p>

            <div className="relative rounded-md shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste AI Studio API Key (optional)"
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-550 dark:text-gray-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>We never save your key on external servers. It is proxied safely.</span>
            </div>
          </div>

          {/* Footer Trigger */}
          <div className="border-t border-gray-100 dark:border-gray-800 pt-5 flex justify-end">
            <button
              type="submit"
              className="group flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm py-3 px-6 rounded-xl shadow-md transition-all duration-150 cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4 transform group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
