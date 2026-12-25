import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MONTHLY } from "./placementSample";

export default function LineChartMonthlyPlaced({ backgroundColor, height = 200 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={MONTHLY} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="placed"
          name="Placed"
          stroke={backgroundColor}
          fill={backgroundColor}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
