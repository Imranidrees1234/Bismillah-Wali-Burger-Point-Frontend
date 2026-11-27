import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPKR } from "@/lib/pricing";

const tick = { fontSize: 12, fill: "var(--muted-foreground)" };
const tooltipStyle = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 };
const k = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v));

export function SalesChart({ data }: { data: { date: string; online: number; physical: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="date" tick={tick} />
        <YAxis tick={tick} tickFormatter={k} width={40} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatPKR(v)} />
        <Legend />
        <Area type="monotone" dataKey="online" name="Online" stackId="1" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.35} />
        <Area type="monotone" dataKey="physical" name="Physical" stackId="1" stroke="var(--chart-4)" fill="var(--chart-4)" fillOpacity={0.35} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarsChart({ data, dataKey, nameKey, money }: { data: object[]; dataKey: string; nameKey: string; money?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
        <XAxis type="number" tick={tick} tickFormatter={money ? k : String} />
        <YAxis type="category" dataKey={nameKey} tick={tick} width={120} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => (money ? formatPKR(v) : v)} />
        <Bar dataKey={dataKey} fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const pieColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
export function DonutChart({ data, dataKey, nameKey }: { data: object[]; dataKey: string; nameKey: string }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey={dataKey} nameKey={nameKey} innerRadius={60} outerRadius={95} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatPKR(v)} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
