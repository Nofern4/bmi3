"use client";

import { useState, useEffect } from "react";
import { getReportData, ReportDataPoint, ReportSummary } from "@/app/actions/report";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function ReportView() {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [data, setData] = useState<ReportDataPoint[]>([]);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const result = await getReportData(period);
        setData(result.chartData);
        setSummary(result.summary);
      } catch (error) {
        console.error("Failed to fetch report data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [period]);

  const handleExportCSV = () => {
    if (data.length === 0) return;

    const headers = ["Label", "Weight (kg)", "BMI"];
    const rows = data.map(row => [row.label, row.weight, row.bmi]);
    
    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bmi_report_${period}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-2 bg-gray-100 p-1 rounded-lg w-fit">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                period === p
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
        
        {data.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition flex items-center"
          >
            Download CSV
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-gray-500">Loading...</div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-500 border-2 border-dashed rounded-lg">
          No data available for this period.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Summary Cards */}
          {summary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <p className="text-sm text-gray-500">Total Records</p>
                <p className="text-2xl font-bold text-gray-800">{summary.totalRecords}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <p className="text-sm text-gray-500">Average BMI</p>
                <p className="text-2xl font-bold text-blue-600">{summary.averageBMI}</p>
                <p className="text-xs text-gray-400">Min: {summary.minBMI} | Max: {summary.maxBMI}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <p className="text-sm text-gray-500">Average Weight</p>
                <p className="text-2xl font-bold text-green-600">{summary.averageWeight} kg</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                 <p className="text-sm text-gray-500">BMI Categories</p>
                 <div className="text-sm mt-1 max-h-20 overflow-y-auto">
                   {Object.entries(summary.categoryCounts).map(([cat, count]) => (
                     <div key={cat} className="flex justify-between items-center py-0.5">
                       <span className="truncate w-2/3 text-gray-600" title={cat}>{cat}</span>
                       <span className="font-semibold text-gray-800">{count}</span>
                     </div>
                   ))}
                 </div>
              </div>
            </div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* BMI Chart */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-semibold mb-4 text-gray-700">BMI Trend</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis domain={['auto', 'auto']} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="bmi" stroke="#2563eb" strokeWidth={2} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weight Chart */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-semibold mb-4 text-gray-700">Weight Trend (kg)</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis domain={['auto', 'auto']} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="weight" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
