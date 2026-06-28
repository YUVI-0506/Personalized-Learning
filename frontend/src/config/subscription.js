export const PLANS = [
  {
    id: "free",
    name: "Free",
    priceInr: 0,
    priceLabel: "₹0",
    period: "forever",
    description: "Get started with core AI learning tools.",
    cta: "Current Plan",
    highlighted: false,
    features: ["AI Chat (5/day)", "Quiz Generator", "Flashcards"],
  },
  {
    id: "premium_student",
    name: "Premium Student",
    priceInr: 299,
    priceLabel: "₹299",
    period: "/month",
    description: "Unlock career prep and unlimited AI tutoring.",
    cta: "Upgrade to Premium",
    highlighted: true,
    features: [
      "Unlimited AI Tutor",
      "Resume Analyzer",
      "Interview Coach",
      "AI Roadmap",
      "Study Planner",
    ],
  },
  {
    id: "college",
    name: "College Plan",
    priceInr: 50000,
    priceLabel: "₹50,000",
    period: "/year",
    description: "Full institution suite for faculty and placement teams.",
    cta: "Contact Sales",
    highlighted: false,
    features: [
      "Unlimited Students",
      "Faculty Dashboard",
      "Analytics",
      "Placement Reports",
      "AI Question Paper Generator",
    ],
  },
];

export const FREE_ENDPOINTS = new Set(["quiz", "flashcards"]);
export const CHAT_ENDPOINTS = new Set(["tutor", "voice-tutor", "doubt-solver"]);
export const PREMIUM_STUDENT_ENDPOINTS = new Set([
  "resume-analyzer",
  "interview-coach",
  "roadmap",
  "study-plan",
]);

export const TOOL_TIER = {
  tutor: "chat",
  "voice-tutor": "chat",
  "doubt-solver": "chat",
  quiz: "free",
  flashcards: "free",
  "resume-analyzer": "premium",
  "interview-coach": "premium",
  roadmap: "premium",
  "study-plan": "premium",
  "question-paper": "college",
};

export function getEffectivePlan(user) {
  if (!user) return "free";
  if (user.role === "admin") return "college";
  return user.subscription?.plan || "free";
}

export function canAccessTool(user, endpoint) {
  // All AI features are now unlocked for all users
  return { allowed: true };
}

export function planBadgeLabel(user) {
  const plan = getEffectivePlan(user);
  const map = {
    free: "Free",
    premium_student: "Premium",
    college: "College",
  };
  return map[plan] || "Free";
}

export function formatInr(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
