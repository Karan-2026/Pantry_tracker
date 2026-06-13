import React from "react";
import { Refrigerator, Utensils, ShoppingCart, Settings } from "lucide-react";
import { ActiveTab } from "../types";

interface TabsProps {
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
  pantryCount: number;
  shoppingCount: number;
}

export default function Tabs({ activeTab, onChange, pantryCount, shoppingCount }: TabsProps) {
  const tabs = [
    {
      id: "pantry" as ActiveTab,
      label: "My Pantry",
      icon: Refrigerator,
      badge: pantryCount > 0 ? pantryCount : undefined,
    },
    {
      id: "recipes" as ActiveTab,
      label: "AI Recipe Assistant",
      icon: Utensils,
      badge: undefined,
    },
    {
      id: "shopping" as ActiveTab,
      label: "Shopping List",
      icon: ShoppingCart,
      badge: shoppingCount > 0 ? shoppingCount : undefined,
    },
    {
      id: "settings" as ActiveTab,
      label: "Settings",
      icon: Settings,
      badge: undefined,
    },
  ];

  return (
    <div className="flex border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sticky top-0 z-10 overflow-x-auto touch-pan-x">
      <div className="flex max-w-7xl mx-auto w-full px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 py-4 px-4 sm:px-6 font-medium text-sm border-b-2 transition-all duration-200 whitespace-nowrap focus:outline-none ${
                isActive
                  ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 dark:border-emerald-400"
                  : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="flex items-center justify-center h-5 px-1.5 min-w-[20px] text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
