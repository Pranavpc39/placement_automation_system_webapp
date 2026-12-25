import React, { useState } from "react";
import { Pie, PieChart, ResponsiveContainer, Sector } from "recharts";
import { BRANCHES } from "./placementSample";

const renderActiveShape = (props) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333">{`${value}`}</text>
    </g>
  );
};

// Pass activeIndex and onActiveChange to control the highlighted branch from outside
export default function CurrentYearPieChart({
  backgroundColor,
  activeIndex,
  onActiveChange,
  height = "100%",
}) {
  const [ownIndex, setOwnIndex] = useState(0);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          activeIndex={activeIndex ?? ownIndex}
          activeShape={renderActiveShape}
          data={BRANCHES}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          fill={backgroundColor}
          dataKey="placed"
          onMouseEnter={(_, index) => (onActiveChange || setOwnIndex)(index)}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
