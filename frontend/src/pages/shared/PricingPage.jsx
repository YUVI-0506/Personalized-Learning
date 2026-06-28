import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, ArrowRight, Lock, Crown, Building2 } from "lucide-react";

export default function PricingPage({ user, theme = "student", onNavigate, onSubscriptionChange }) {
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  
  const plans = [
    {
      id: "free",
      name: "Free",
      price: 0,
      billing: "forever",
      icon: Sparkles,
      color: "from-slate-500 to-slate-600",
      features: [
        "AI Chat (5/day)",
        "Quiz Generator",
        "Flashcards",
      ],
      cta: "Current Plan",
      popular: false,
    },
    {
      id: "premium_student",
      name: "Premium Student",
      price: 299,
      billing: "month",
      icon: Crown,
      color: "from-indigo-500 to-purple-600",
      features: [
        "Unlimited AI Tutor",
        "Resume Analyzer",
        "Interview Coach",
        "AI Roadmap",
        "Study Planner",
        "All Free features",
      ],
      cta: user?.subscription?.plan === "premium_student" ? "Current Plan" : "Upgrade Now",
      popular: true,
    },
    {
      id: "college",
      name: "College Plan",
      price: 50000,
      billing: "year",
      icon: Building2,
      color: "from-emerald-500 to-teal-600",
      features: [
        "Unlimited Students",
        "Faculty Dashboard",
        "Analytics",
        "Placement Reports",
        "AI Question Paper Generator",
        "All Premium features",
      ],
      cta: user?.subscription?.plan === "college" ? "Current Plan" : "Contact Sales",
      popular: false,
    },
  ];

  const handleSubscribe = async (planId) => {
    if (planId === "free") return;
    if (planId === "college") {
      alert("Contact sales@learnova.ai for College Plan pricing");
      return;
    }
    
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/billing/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: planId }),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (onSubscriptionChange) {
          onSubscriptionChange(data.subscription);
        }
        alert("Successfully upgraded to Premium!");
      } else {
        const error = await response.json();
        alert(error.message || "Failed to upgrade. Please try again.");
      }
    } catch (err) {
      alert("Failed to upgrade. Please try again.");
    }
  };

  const isFacultyTheme = theme === "faculty";
  const heroClass = isFacultyTheme
    ? "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950"
    : "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900";

  return (
    <div className="space-y-10">
      <section className={`overflow-hidden rounded-3xl ${heroClass} px-6 py-16 text-white sm:px-10`}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-200">
            <Sparkles size={14} />
            Simple, Transparent Pricing
          </div>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold sm:text-5xl">
            Choose Your Learning Path
          </h1>
          <p className="mt-4 max-w-xl text-lg text-indigo-100 sm:text-xl">
            Start free, upgrade when you're ready. Enterprise solutions for institutions.
          </p>
        </motion.div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const Icon = plan.icon;
          const isCurrentPlan = user?.subscription?.plan === plan.id;
          
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`relative rounded-2xl border ${
                plan.popular
                  ? "border-indigo-500 shadow-xl shadow-indigo-500/20"
                  : "border-slate-200 dark:border-slate-800"
              } bg-white p-6 dark:bg-slate-900`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-3 py-1 text-xs font-semibold text-white">
                  Most Popular
                </div>
              )}
              
              <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${plan.color} text-white`}>
                <Icon size={24} />
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-slate-900 dark:text-white">
                  {plan.price === 0 ? "Free" : `₹${plan.price}`}
                </span>
                {plan.price > 0 && (
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    /{plan.billing}
                  </span>
                )}
              </div>
              
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Check className="mt-0.5 shrink-0 text-emerald-500" size={16} />
                    {feature}
                  </li>
                ))}
              </ul>
              
              <button
                className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isCurrentPlan
                    ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    : plan.popular
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700"
                    : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                }`}
                onClick={() => handleSubscribe(plan.id)}
                disabled={isCurrentPlan}
                type="button"
              >
                {isCurrentPlan ? (
                  "Current Plan"
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    {plan.cta}
                    <ArrowRight size={16} />
                  </span>
                )}
              </button>
            </motion.div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h3>
        <div className="mt-4 space-y-4">
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white">Can I change plans anytime?</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white">What payment methods do you accept?</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              We accept UPI, credit/debit cards, and net banking for Indian users.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white">Is there a free trial for Premium?</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Yes, Premium Student comes with a 7-day free trial. No credit card required.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
