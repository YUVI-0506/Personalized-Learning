export const fallbackMarketFeedback = {
  summary: {
    averageRating: 4.0,
    totalFeedback: 8,
    recommendationPercent: 75,
  },
  mostLovedFeatures: [
    { feature: "AI Tutor", count: 1 },
    { feature: "Analytics & Reports", count: 2 },
    { feature: "Digital Twin", count: 1 },
    { feature: "Study Hub", count: 1 },
    { feature: "Content Studio", count: 1 },
    { feature: "Career Mentor", count: 1 },
    { feature: "Coding Hub", count: 1 },
  ],
  mostRequestedImprovements: [
    { suggestion: "Improve mobile responsiveness on quiz pages.", count: 2 },
    { suggestion: "Add more regional language support for explanations.", count: 1 },
    { suggestion: "Weekly export for department analytics would help.", count: 1 },
    { suggestion: "More video content for advanced topics.", count: 1 },
    { suggestion: "Bulk upload for study materials.", count: 1 },
    { suggestion: "Add more company-specific interview prep.", count: 1 },
    { suggestion: "Dashboard load time could be faster.", count: 1 },
  ],
  ratingDistribution: [
    { rating: 1, count: 0 },
    { rating: 2, count: 1 },
    { rating: 3, count: 1 },
    { rating: 4, count: 3 },
    { rating: 5, count: 3 },
  ],
  roleBreakdown: [
    { role: "Student", count: 5 },
    { role: "Faculty", count: 3 },
  ],
  recommendationBreakdown: [
    { label: "Yes", count: 6 },
    { label: "No", count: 2 },
  ],
  entries: [
    {
      id: 1,
      name: "Yuvraj Patekar",
      role: "Student",
      rating: 5,
      mostLikedFeature: "AI Tutor",
      improvementSuggestion: "Add more regional language support for explanations.",
      wouldRecommend: true,
      createdAt: "2026-06-20 10:30",
    },
    {
      id: 2,
      name: "Nikita Mam",
      role: "Faculty",
      rating: 4,
      mostLikedFeature: "Analytics & Reports",
      improvementSuggestion: "Weekly export for department analytics would help.",
      wouldRecommend: true,
      createdAt: "2026-06-22 14:15",
    },
    {
      id: 3,
      name: "Rohan Patil",
      role: "Student",
      rating: 4,
      mostLikedFeature: "Digital Twin",
      improvementSuggestion: "Improve mobile responsiveness on quiz pages.",
      wouldRecommend: true,
      createdAt: "2026-06-23 09:00",
    },
    {
      id: 4,
      name: "Sara Khan",
      role: "Student",
      rating: 3,
      mostLikedFeature: "Study Hub",
      improvementSuggestion: "More video content for advanced topics.",
      wouldRecommend: false,
      createdAt: "2026-06-24 16:45",
    },
    {
      id: 5,
      name: "Dr. Mehta",
      role: "Faculty",
      rating: 5,
      mostLikedFeature: "Content Studio",
      improvementSuggestion: "Bulk upload for study materials.",
      wouldRecommend: true,
      createdAt: "2026-06-25 11:20",
    },
    {
      id: 6,
      name: "Ananya Desai",
      role: "Student",
      rating: 5,
      mostLikedFeature: "Career Mentor",
      improvementSuggestion: "Add more company-specific interview prep.",
      wouldRecommend: true,
      createdAt: "2026-06-26 08:30",
    },
    {
      id: 7,
      name: "Vikram Singh",
      role: "Student",
      rating: 2,
      mostLikedFeature: "Coding Hub",
      improvementSuggestion: "Improve mobile responsiveness on quiz pages.",
      wouldRecommend: false,
      createdAt: "2026-06-26 13:00",
    },
    {
      id: 8,
      name: "Prof. Joshi",
      role: "Faculty",
      rating: 4,
      mostLikedFeature: "Analytics & Reports",
      improvementSuggestion: "Dashboard load time could be faster.",
      wouldRecommend: true,
      createdAt: "2026-06-27 10:00",
    },
  ],
};

export const FEATURE_OPTIONS = [
  "AI Tutor",
  "Study Hub",
  "Digital Twin",
  "Career Mentor",
  "Coding Hub",
  "Progress Analytics",
  "Analytics & Reports",
  "Content Studio",
  "Calendar",
  "Other",
];

const LOCAL_STORAGE_KEY = "learnova_market_feedback";

export function loadLocalFeedbackEntries() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalFeedbackEntry(entry) {
  const entries = loadLocalFeedbackEntries();
  entries.unshift(entry);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries.slice(0, 50)));
}

export function mergeLocalFeedbackWithFallback() {
  const local = loadLocalFeedbackEntries();
  const combined = [...local, ...fallbackMarketFeedback.entries];
  const seen = new Set();
  const unique = [];
  for (const entry of combined) {
    const key = `${entry.name}-${entry.createdAt}-${entry.improvementSuggestion}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(entry);
    }
  }
  return buildDashboardFromEntries(unique);
}

function buildDashboardFromEntries(entries) {
  const total = entries.length;
  if (total === 0) return fallbackMarketFeedback;

  const avgRating = Math.round((entries.reduce((sum, e) => sum + e.rating, 0) / total) * 10) / 10;
  const recommendCount = entries.filter((e) => e.wouldRecommend).length;
  const recommendPct = Math.round((recommendCount / total) * 100);

  const featureCounts = {};
  entries.forEach((e) => {
    featureCounts[e.mostLikedFeature] = (featureCounts[e.mostLikedFeature] || 0) + 1;
  });
  const mostLovedFeatures = Object.entries(featureCounts)
    .map(([feature, count]) => ({ feature, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const improvementCounts = {};
  entries.forEach((e) => {
    improvementCounts[e.improvementSuggestion] = (improvementCounts[e.improvementSuggestion] || 0) + 1;
  });
  const mostRequestedImprovements = Object.entries(improvementCounts)
    .map(([suggestion, count]) => ({ suggestion, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const ratingDistribution = [1, 2, 3, 4, 5].map((rating) => ({
    rating,
    count: entries.filter((e) => e.rating === rating).length,
  }));

  const roleCounts = {};
  entries.forEach((e) => {
    roleCounts[e.role] = (roleCounts[e.role] || 0) + 1;
  });
  const roleBreakdown = Object.entries(roleCounts).map(([role, count]) => ({ role, count }));

  return {
    summary: {
      averageRating: avgRating,
      totalFeedback: total,
      recommendationPercent: recommendPct,
    },
    mostLovedFeatures,
    mostRequestedImprovements,
    ratingDistribution,
    roleBreakdown,
    recommendationBreakdown: [
      { label: "Yes", count: recommendCount },
      { label: "No", count: total - recommendCount },
    ],
    entries,
  };
}
