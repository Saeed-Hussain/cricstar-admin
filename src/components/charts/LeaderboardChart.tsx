"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { LeaderboardRow } from "@/lib/data";

export function LeaderboardChart({ rows }: { rows: LeaderboardRow[] }) {
  const data = rows.slice(0, 10).map((r) => ({
    name: r.manager.length > 12 ? r.manager.slice(0, 12) + "…" : r.manager,
    points: r.total_points,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#232e3d" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#9fb0bf", fontSize: 11 }}
          axisLine={{ stroke: "#232e3d" }}
          tickLine={false}
          interval={0}
          angle={-20}
          textAnchor="end"
          height={50}
        />
        <YAxis
          tick={{ fill: "#9fb0bf", fontSize: 11 }}
          axisLine={{ stroke: "#232e3d" }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#182130",
            border: "1px solid #2e3c4e",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "#e9eef2" }}
          cursor={{ fill: "rgba(63,174,106,0.08)" }}
        />
        <Bar dataKey="points" fill="#3fae6a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
