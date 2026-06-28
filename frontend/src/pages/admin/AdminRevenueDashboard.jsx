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
import { Bar, Doughnut } from "react-chartjs-2";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";

import { formatInr } from "../../config/subscription.js";
import { APanel, AStat, ExportButtons, exportToCsv, exportToPrintPdf } from "./shared.jsx";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function AdminRevenueDashboard({ revenue, darkMode }) {
  const data = revenue || {
    activeUsers: 0,
    premiumUsers: 0,
    estimatedMonthlyRevenue: 0,
    apiCost: 0,
    profit: 0,
    planBreakdown: [],
    currency: "INR",
  };

  const mrrChartData = {
    labels: data.planBreakdown.map((item) => item.plan),
    datasets: [
      {
        label: "MRR (INR)",
        data: data.planBreakdown.map((item) => item.mrr),
        backgroundColor: ["#94a3b8", "#6366f1", "#f59e0b"],
        borderRadius: 8,
      },
    ],
  };

  const userSplitData = {
    labels: ["Premium", "Free"],
    datasets: [
      {
        data: [data.premiumUsers, Math.max(0, data.activeUsers - data.premiumUsers)],
        backgroundColor: ["#10b981", "#cbd5e1"],
        borderWidth: 0,
      },
    ],
  };

  const profitMargin = data.estimatedMonthlyRevenue
    ? Math.round((data.profit / data.estimatedMonthlyRevenue) * 100)
    : 0;

  const exportRows = data.planBreakdown.map((row, index) => ({
    id: index + 1,
    ...row,
  }));

  const textColor = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">SaaS Revenue</p>
        <h1 className="mt-2 text-4xl font-bold">Revenue Dashboard</h1>
        <p className="mt-3 max-w-2xl text-base text-indigo-100/80">
          Live subscription metrics, estimated MRR, API costs, and profit for Learnova AI.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <AStat label="Active Users" value={data.activeUsers} tone="cyan" />
        <AStat label="Premium Users" value={data.premiumUsers} tone="indigo" />
        <AStat label="Est. Monthly Revenue" value={formatInr(data.estimatedMonthlyRevenue)} tone="emerald" />
        <AStat label="API Cost (30d)" value={formatInr(data.apiCost)} tone="rose" />
        <AStat label="Profit" value={formatInr(data.profit)} tone="violet" delta={`${profitMargin}% margin`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <APanel title="Monthly Revenue by Plan" subtitle="MRR breakdown">
            <div className="h-72">
              <Bar
                data={mrrChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { color: textColor }, grid: { display: false } },
                    y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: "rgba(148,163,184,0.1)" } },
                  },
                }}
              />
            </div>
          </APanel>
        </div>

        <APanel title="User Split" subtitle="Premium vs Free">
          <div className="mx-auto h-64 max-w-xs">
            <Doughnut
              data={userSplitData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom", labels: { color: textColor } } },
              }}
            />
          </div>
        </APanel>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
              <TrendingUp size={20} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Revenue</p>
              <p className="text-xl font-bold text-emerald-600">{formatInr(data.estimatedMonthlyRevenue)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-950">
              <TrendingDown size={20} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">API Cost</p>
              <p className="text-xl font-bold text-rose-600">{formatInr(data.apiCost)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950">
              <Wallet size={20} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Net Profit</p>
              <p className="text-xl font-bold text-indigo-600">{formatInr(data.profit)}</p>
            </div>
          </div>
        </div>
      </div>

      <APanel
        title="Plan Breakdown"
        subtitle="Subscribers & MRR"
        action={
          <ExportButtons
            label="Revenue"
            onExcel={() =>
              exportToCsv("learnova-revenue.csv", exportRows, [
                { key: "plan", label: "Plan" },
                { key: "count", label: "Subscribers" },
                { key: "mrr", label: "MRR (INR)" },
              ])
            }
            onPdf={() => exportToPrintPdf("Learnova AI — Revenue Report", "revenue-export-table")}
          />
        }
      >
        <div id="revenue-export-table" className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 text-left font-bold text-slate-500">Plan</th>
                <th className="px-4 py-3 text-right font-bold text-slate-500">Subscribers</th>
                <th className="px-4 py-3 text-right font-bold text-slate-500">MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.planBreakdown.map((row) => (
                <tr key={row.plan}>
                  <td className="py-3 font-medium text-slate-800 dark:text-slate-200">{row.plan}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{row.count}</td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600">{formatInr(row.mrr)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                <td className="py-3 font-bold text-slate-900 dark:text-white">Total</td>
                <td className="px-4 py-3 text-right font-bold">{data.activeUsers}</td>
                <td className="px-4 py-3 text-right font-bold text-emerald-600">
                  {formatInr(data.estimatedMonthlyRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </APanel>
    </div>
  );
}
