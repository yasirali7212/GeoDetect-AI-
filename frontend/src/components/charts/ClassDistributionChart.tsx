import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ClassBreakdownItem } from "@/types/segmentation";
import { formatPixelCount } from "@/utils/formatters";

interface ClassDistributionChartProps {
  data: ClassBreakdownItem[];
}

export function ClassDistributionChart({ data }: ClassDistributionChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
        >
          <CartesianGrid
            stroke="rgba(237,237,237,0.07)"
            horizontal={false}
            strokeDasharray="3 3"
          />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(val: number) => `${val}%`}
            tick={{ fill: "#85858b", fontSize: 12, fontFamily: "JetBrains Mono, monospace" }}
            axisLine={{ stroke: "rgba(237,237,237,0.08)" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={92}
            tick={{ fill: "#ededed", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(237,237,237,0.04)" }}
            contentStyle={{
              backgroundColor: "#0f0f10",
              border: "1px solid rgba(237,237,237,0.12)",
              borderRadius: "8px",
              color: "#ededed",
              fontSize: "13px",
            }}
            formatter={(value: number, _name: string, item: { payload?: ClassBreakdownItem }) => [
              `${value.toFixed(2)}% (${formatPixelCount(item.payload?.pixel_count ?? 0)} px)`,
              "Share",
            ]}
          />
          <Bar dataKey="percentage" radius={[0, 4, 4, 0]} barSize={20} isAnimationActive={false}>
            {data.map((entry) => (
              <Cell key={entry.id} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
