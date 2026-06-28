export const fallbackRevenue = {
  activeUsers: 248,
  premiumUsers: 42,
  freeUsers: 206,
  estimatedMonthlyRevenue: 15417,
  apiCost: 135.5,
  profit: 15281.5,
  currency: "INR",
  planBreakdown: [
    { plan: "Free", count: 206, mrr: 0 },
    { plan: "Premium Student", count: 38, mrr: 11362 },
    { plan: "College", count: 4, mrr: 16667 },
  ],
};

export function loadLocalSubscription() {
  try {
    const raw = localStorage.getItem("learnova_subscription");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function mergeUserSubscription(user) {
  if (!user) return user;
  const local = loadLocalSubscription();
  if (local && !user.subscription?.isPremium) {
    return { ...user, subscription: local };
  }
  return user;
}
