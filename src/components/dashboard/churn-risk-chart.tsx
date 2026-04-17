"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

interface Customer {
  id: string;
  churn_predictions?: {
    risk_level: string;
    risk_score: number;
  }[];
}

interface ChurnRiskChartProps {
  customers: Customer[];
}

export function ChurnRiskChart({ customers }: ChurnRiskChartProps) {
  // Count customers by risk level
  const riskCounts = customers.reduce(
    (acc, customer) => {
      const latestPrediction = customer.churn_predictions?.[0];
      const riskLevel = latestPrediction?.risk_level || "unknown";

      if (riskLevel === "low") acc.low++;
      else if (riskLevel === "medium") acc.medium++;
      else if (riskLevel === "high") acc.high++;
      else if (riskLevel === "critical") acc.critical++;
      else acc.unknown++;

      return acc;
    },
    { low: 0, medium: 0, high: 0, critical: 0, unknown: 0 }
  );

  const data = [
    { name: "Low Risk", value: riskCounts.low, color: "oklch(0.65 0.15 145)" },
    {
      name: "Medium Risk",
      value: riskCounts.medium,
      color: "oklch(0.75 0.15 75)",
    },
    { name: "High Risk", value: riskCounts.high, color: "oklch(0.65 0.2 45)" },
    {
      name: "Critical",
      value: riskCounts.critical,
      color: "oklch(0.577 0.245 27)",
    },
  ].filter((item) => item.value > 0);

  const isEmpty = data.length === 0 || data.every((d) => d.value === 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Churn Risk Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <div className="flex h-[250px] items-center justify-center text-muted-foreground">
            <p>No customer data available. Add customers to see risk distribution.</p>
          </div>
        ) : (
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--background)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
