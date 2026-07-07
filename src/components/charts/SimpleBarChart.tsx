"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

export function SimpleBarChart({
  data,
  color = "#3fae6a",
  height = 260,
  layout = "vertical",
  colors,
}: {
  data: { name: string; value: number }[];
  color?: string;
  height?: number;
  layout?: "vertical" | "horizontal";
  colors?: string[];
}) {
  const isHorizontalBars = layout === "horizontal";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={isHorizontalBars ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 16, left: isHorizontalBars ? 8 : -20, bottom: isHorizontalBars ? 0 : 30 }}
      >
        <CartesianGrid stroke="#232e3d" horizontal={!isHorizontalBars} vertical={isHorizontalBars} />
        {isHorizontalBars ? (
          <>
            <XAxis type="number" tick={{ fill: "#9fb0bf", fontSize: 11 }} axisLine={{ stroke: "#232e3d" }} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "#9fb0bf", fontSize: 11 }}
              axisLine={{ stroke: "#232e3d" }}
              tickLine={false}
              width={90}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey="name"
              tick={{ fill: "#9fb0bf", fontSize: 11 }}
              axisLine={{ stroke: "#232e3d" }}
              tickLine={false}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={50}
            />
            <YAxis tick={{ fill: "#9fb0bf", fontSize: 11 }} axisLine={{ stroke: "#232e3d" }} tickLine={false} />
          </>
        )}
        <Tooltip
          contentStyle={{ background: "#182130", border: "1px solid #2e3c4e", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#e9eef2" }}
          cursor={{ fill: "rgba(63,174,106,0.08)" }}
        />
        <Bar dataKey="value" radius={isHorizontalBars ? [0, 4, 4, 0] : [4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={colors ? colors[i % colors.length] : color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
