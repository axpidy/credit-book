"use client";

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export default function Charts({ type, stats }: { type: "distribution" | "trend"; stats: DashboardStats }) {
  if (type === "distribution") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[
              { name: 'Aktif', value: stats.distribution.active, color: '#3B82F6' },
              { name: 'Terlambat', value: stats.overdueLoans, color: '#F59E0B' },
              { name: 'Lunas', value: stats.distribution.completed, color: '#9CA3AF' },
            ]}
            cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value"
          >
            {[stats.distribution.active, stats.overdueLoans, stats.distribution.completed].map((_, i) => (
              <Cell key={i} fill={['#3B82F6', '#F59E0B', '#9CA3AF'][i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={stats.monthlyTrend}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7280' }} />
        <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
        <Tooltip
          contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB' }}
          formatter={(value) => [formatCurrency(Number(value)), '']}
        />
        <Bar dataKey="principal" name="Pokok" fill="#3B82F6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="interest" name="Bunga" fill="#F59E0B" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
