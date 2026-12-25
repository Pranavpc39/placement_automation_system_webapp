import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BRANCHES } from "./placementSample";

const legendText = (text) => <span style={{ color: "#23222e" }}>{text}</span>;

export default function BiaxialBarChartCurrentYear({
  backgroundColor,
  secondaryColor,
  height = "100%",
  barCategoryGap = "10%",
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={BRANCHES} barCategoryGap={barCategoryGap} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip cursor={{ fill: "rgba(35, 34, 46, 0.06)" }} />
        <Legend formatter={legendText} />
        <Bar dataKey="enrolled" name="Enrolled" fill={backgroundColor} />
        <Bar dataKey="placed" name="Placed" fill={secondaryColor} />
      </BarChart>
    </ResponsiveContainer>
  );
}
