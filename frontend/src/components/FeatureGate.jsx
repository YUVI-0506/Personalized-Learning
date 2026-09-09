import { Lock, Crown, ArrowRight } from "lucide-react";
import { canAccessTool } from "../config/subscription.js";

// Development mode: disable premium feature gating
const DEV_MODE = true;

export default function FeatureGate({ user, endpoint, children, onNavigate }) {
  // Bypass premium check in development mode
  if (DEV_MODE) {
    return children;
  }
  
  const access = canAccessTool(user, endpoint);
  
  if (access.allowed) {
    return children;
  }
  
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
        <Lock size={32} />
      </div>
      <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Premium Feature</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
        {access.message || "This feature requires a Premium subscription."}
      </p>
      <button
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-purple-700 transition"
        onClick={() => onNavigate("pricing")}
        type="button"
      >
        <Crown size={16} />
        Upgrade to Premium
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
