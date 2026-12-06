import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TRAINING_HISTORY } from "@/utils/constants";

export function TrainingHistoryChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={TRAINING_HISTORY} margin={{ top: 12, right: 20, left: 4, bottom: 8 }}>
          <CartesianGrid stroke="rgba(237,237,237,0.06)" strokeDasharray="3 3" />
          <XAxis
            dataKey="epoch"
            tick={{ fill: "#85858b", fontSize: 12, fontFamily: "JetBrains Mono, monospace" }}
            axisLine={{ stroke: "rgba(237,237,237,0.08)" }}
            tickLine={false}
          />
          <YAxis
            domain={[50, 80]}
            tickFormatter={(v: number) => `${v}%`}
            tick={{ fill: "#85858b", fontSize: 12, fontFamily: "JetBrains Mono, monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f0f10",
              border: "1px solid rgba(237,237,237,0.12)",
              borderRadius: "8px",
              color: "#ededed",
              fontSize: "13px",
            }}
            labelFormatter={(label) => `Epoch ${label}`}
            formatter={(value: number, name: string) => [
              `${value.toFixed(2)}%`,
              name === "valMiou" ? "Validation mIoU" : "Validation pixel accuracy",
            ]}
          />
          <ReferenceLine
            x={9}
            stroke="rgba(56,189,248,0.45)"
            strokeDasharray="3 3"
            label={{
              value: "Best epoch 9",
              position: "top",
              fill: "#38bdf8",
              fontSize: 11,
            }}
          />
          <Line
            type="monotone"
            dataKey="valMiou"
            stroke="#38bdf8"
            strokeWidth={2}
            dot={{ r: 2.5, fill: "#38bdf8" }}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="valAcc"
            stroke="#a1a1a6"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
