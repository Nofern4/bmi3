"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type ReportDataPoint = {
  label: string;
  bmi: number;
  weight: number;
};

export type ReportSummary = {
  totalRecords: number;
  averageBMI: number;
  averageWeight: number;
  minBMI: number;
  maxBMI: number;
  categoryCounts: Record<string, number>;
};

export type ReportResult = {
  chartData: ReportDataPoint[];
  summary: ReportSummary;
};

export async function getReportData(period: 'daily' | 'weekly' | 'monthly' | 'yearly'): Promise<ReportResult> {
  const session = await getSession();
  if (!session || !session.user) {
    return {
      chartData: [],
      summary: {
        totalRecords: 0,
        averageBMI: 0,
        averageWeight: 0,
        minBMI: 0,
        maxBMI: 0,
        categoryCounts: {},
      }
    };
  }

  const userId = session.user.id;
  const now = new Date();

  let startDate = new Date();
  
  // Define range based on period
  if (period === 'daily') {
    startDate.setDate(now.getDate() - 30); // Last 30 days
  } else if (period === 'weekly') {
    startDate.setDate(now.getDate() - (12 * 7)); // Last 12 weeks
  } else if (period === 'monthly') {
    startDate.setMonth(now.getMonth() - 12); // Last 12 months
  } else if (period === 'yearly') {
    startDate.setFullYear(now.getFullYear() - 5); // Last 5 years
  }

  const records = await prisma.bMIRecord.findMany({
    where: {
      user_id: userId,
      record_date: {
        gte: startDate,
      },
    },
    orderBy: {
      record_date: "asc",
    },
  });

  if (records.length === 0) {
    return {
      chartData: [],
      summary: {
        totalRecords: 0,
        averageBMI: 0,
        averageWeight: 0,
        minBMI: 0,
        maxBMI: 0,
        categoryCounts: {},
      }
    };
  }

  // Calculate Summary
  const totalRecords = records.length;
  const totalBMI = records.reduce((sum, r) => sum + r.bmi, 0);
  const totalWeight = records.reduce((sum, r) => sum + r.weight, 0);
  const averageBMI = parseFloat((totalBMI / totalRecords).toFixed(2));
  const averageWeight = parseFloat((totalWeight / totalRecords).toFixed(2));
  const minBMI = Math.min(...records.map(r => r.bmi));
  const maxBMI = Math.max(...records.map(r => r.bmi));
  
  const categoryCounts: Record<string, number> = {};
  records.forEach(r => {
    const cat = r.category || "Unknown";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const summary: ReportSummary = {
    totalRecords,
    averageBMI,
    averageWeight,
    minBMI,
    maxBMI,
    categoryCounts,
  };

  let chartData: ReportDataPoint[] = [];

  // Process data based on period
  if (period === 'daily') {
    chartData = records.map(r => ({
      label: r.record_date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }),
      bmi: r.bmi,
      weight: r.weight
    }));
  } else if (period === 'weekly') {
    // Group by week
    const grouped = new Map<string, { bmiSum: number; weightSum: number; count: number }>();
    
    records.forEach(r => {
        // Get week number (simple approximation or ISO)
        const d = new Date(r.record_date);
        const onejan = new Date(d.getFullYear(), 0, 1);
        const week = Math.ceil((((d.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7);
        const key = `W${week}/${d.getFullYear().toString().slice(-2)}`;
        
        if (!grouped.has(key)) grouped.set(key, { bmiSum: 0, weightSum: 0, count: 0 });
        const entry = grouped.get(key)!;
        entry.bmiSum += r.bmi;
        entry.weightSum += r.weight;
        entry.count++;
    });

    chartData = Array.from(grouped.entries()).map(([label, data]) => ({
      label,
      bmi: parseFloat((data.bmiSum / data.count).toFixed(2)),
      weight: parseFloat((data.weightSum / data.count).toFixed(2))
    }));
  } else if (period === 'monthly') {
    const grouped = new Map<string, { bmiSum: number; weightSum: number; count: number }>();
    
    records.forEach(r => {
        const key = r.record_date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
        
        if (!grouped.has(key)) grouped.set(key, { bmiSum: 0, weightSum: 0, count: 0 });
        const entry = grouped.get(key)!;
        entry.bmiSum += r.bmi;
        entry.weightSum += r.weight;
        entry.count++;
    });

    chartData = Array.from(grouped.entries()).map(([label, data]) => ({
      label,
      bmi: parseFloat((data.bmiSum / data.count).toFixed(2)),
      weight: parseFloat((data.weightSum / data.count).toFixed(2))
    }));
  } else if (period === 'yearly') {
    const grouped = new Map<string, { bmiSum: number; weightSum: number; count: number }>();
    
    records.forEach(r => {
        const key = r.record_date.getFullYear().toString();
        
        if (!grouped.has(key)) grouped.set(key, { bmiSum: 0, weightSum: 0, count: 0 });
        const entry = grouped.get(key)!;
        entry.bmiSum += r.bmi;
        entry.weightSum += r.weight;
        entry.count++;
    });

    chartData = Array.from(grouped.entries()).map(([label, data]) => ({
      label,
      bmi: parseFloat((data.bmiSum / data.count).toFixed(2)),
      weight: parseFloat((data.weightSum / data.count).toFixed(2))
    }));
  }

  return { chartData, summary };
}
