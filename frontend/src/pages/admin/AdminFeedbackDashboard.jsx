import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { Heart } from "lucide-react";
import { Bar, Doughnut } from "react-chartjs-2";

import { APanel, AStat, ATable, ExportButtons, exportToCsv, exportToPrintPdf } from "./shared.jsx";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const CHART_COLORS = ["#6366f1", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#14b8a6", "#f97316"];

function chartOptions(title, darkMode) {
  const textColor = darkMode ? "#94a3b8" : "#64748b";
  const gridColor = darkMode ? "rgba(148,163,184,0.1)" : "rgba(100,116,139,0.15)";
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 11 } },
      },
      title: {
        display: !!title,
        text: title,
        color: darkMode ? "#e2e8f0" : "#0f172a",
        font: { size: 13, weight: "600" },
      },
    },
    scales: {
      x: {
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
      y: {
        beginAtZero: true,
        ticks: { color: textColor, stepSize: 1 },
        grid: { color: gridColor },
      },
    },
  };
}

function doughnutOptions(darkMode) {
  const textColor = darkMode ? "#94a3b8" : "#64748b";
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: textColor, font: { size: 11 }, padding: 16 },
      },
    },
  };
}

export default function AdminFeedbackDashboard({ marketFeedback, darkMode }) {
  const data = marketFeedback;
  const { summary, mostLovedFeatures, mostRequestedImprovements, ratingDistribution, roleBreakdown, recommendationBreakdown, entries } =
    data;

  const ratingChartData = {
    labels: ratingDistribution.map((item) => `${item.rating} ★`),
    datasets: [
      {
        label: "Responses",
        data: ratingDistribution.map((item) => item.count),
        backgroundColor: CHART_COLORS.slice(0, 5),
        borderRadius: 6,
      },
    ],
  };

  const featuresChartData = {
    labels: mostLovedFeatures.map((item) => item.feature),
    datasets: [
      {
        label: "Votes",
        data: mostLovedFeatures.map((item) => item.count),
        backgroundColor: CHART_COLORS,
        borderRadius: 6,
      },
    ],
  };

  const recommendChartData = {
    labels: recommendationBreakdown.map((item) => item.label),
    datasets: [
      {
        data: recommendationBreakdown.map((item) => item.count),
        backgroundColor: ["#10b981", "#f43f5e"],
        borderWidth: 0,
      },
    ],
  };

  const roleChartData = {
    labels: roleBreakdown.map((item) => item.role),
    datasets: [
      {
        data: roleBreakdown.map((item) => item.count),
        backgroundColor: ["#6366f1", "#f59e0b"],
        borderWidth: 0,
      },
    ],
  };

  const exportColumns = [
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    { key: "rating", label: "Rating" },
    { key: "mostLikedFeature", label: "Most Liked Feature" },
    { key: "improvementSuggestion", label: "Improvement Suggestion" },
    { key: "wouldRecommend", label: "Would Recommend", render: (row) => (row.wouldRecommend ? "Yes" : "No") },
    { key: "createdAt", label: "Submitted At" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950 to-slate-900 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Market Validation</p>
        <h1 className="mt-1 text-2xl font-bold">Feedback Intelligence Dashboard</h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100">
          Product-market fit signals from students and faculty — ratings, recommendations, and improvement themes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AStat label="Average Rating" value={`${summary.averageRating}/5`} tone="violet" />
        <AStat label="Total Feedback" value={summary.totalFeedback} tone="indigo" />
        <AStat label="Would Recommend" value={`${summary.recommendationPercent}%`} tone="emerald" />
        <AStat label="Contributors" value={entries.length} tone="cyan" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <APanel title="Rating Distribution" subtitle="Chart.js">
          <div className="h-64">
            <Bar data={ratingChartData} options={chartOptions("", darkMode)} />
          </div>
        </APanel>

        <APanel title="Recommendation Split" subtitle="Chart.js">
          <div className="mx-auto h-64 max-w-xs">
            <Doughnut data={recommendChartData} options={doughnutOptions(darkMode)} />
          </div>
        </APanel>

        <APanel title="Most Loved Features" subtitle="Top voted modules">
          <div className="h-72">
            <Bar
              data={featuresChartData}
              options={{
                ...chartOptions("", darkMode),
                indexAxis: "y",
                scales: {
                  x: { beginAtZero: true, ticks: { color: darkMode ? "#94a3b8" : "#64748b", stepSize: 1 }, grid: { color: darkMode ? "rgba(148,163,184,0.1)" : "rgba(100,116,139,0.15)" } },
                  y: { ticks: { color: darkMode ? "#94a3b8" : "#64748b" }, grid: { display: false } },
                },
              }}
            />
          </div>
        </APanel>

        <APanel title="Respondent Roles" subtitle="Student vs Faculty">
          <div className="mx-auto h-64 max-w-xs">
            <Doughnut data={roleChartData} options={doughnutOptions(darkMode)} />
          </div>
        </APanel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <APanel title="Most Loved Features" subtitle="Ranked list">
          <ul className="space-y-3">
            {mostLovedFeatures.map((item, index) => (
              <li key={item.feature} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {index + 1}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{item.feature}</span>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold text-rose-500">
                  <Heart size={14} fill="currentColor" />
                  {item.count}
                </span>
              </li>
            ))}
            {mostLovedFeatures.length === 0 && <p className="text-sm text-slate-500">No feedback yet.</p>}
          </ul>
        </APanel>

        <APanel title="Most Requested Improvements" subtitle="Recurring themes">
          <ul className="space-y-3">
            {mostRequestedImprovements.map((item, index) => (
              <li key={`${item.suggestion}-${index}`} className="rounded-lg border border-slate-100 px-4 py-3 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{item.suggestion}</p>
                  <span className="shrink-0 rounded-full bg-cyan-100 px-2.5 py-0.5 text-xs font-bold text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
                    {item.count}×
                  </span>
                </div>
              </li>
            ))}
            {mostRequestedImprovements.length === 0 && <p className="text-sm text-slate-500">No suggestions yet.</p>}
          </ul>
        </APanel>
      </div>

      <APanel
        title="All Feedback Entries"
        subtitle="Exportable records"
        action={
          <ExportButtons
            label="Feedback"
            onExcel={() => exportToCsv("learnova-market-feedback.csv", entries, exportColumns)}
            onPdf={() => exportToPrintPdf("Learnova AI — Market Feedback Report", "market-feedback-export-table")}
          />
        }
      >
        <div id="market-feedback-export-table">
          <ATable
            columns={[
              { key: "name", label: "Name" },
              { key: "role", label: "Role" },
              { key: "rating", label: "Rating", render: (row) => `${row.rating}/5` },
              { key: "mostLikedFeature", label: "Most Liked" },
              { key: "improvementSuggestion", label: "Suggestion" },
              { key: "wouldRecommend", label: "Recommend", render: (row) => (row.wouldRecommend ? "Yes" : "No") },
              { key: "createdAt", label: "Date" },
            ]}
            rows={entries}
          />
        </div>
      </APanel>
    </div>
  );
}
