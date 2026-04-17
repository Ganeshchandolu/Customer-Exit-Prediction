"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";

interface Customer {
  id: string;
  name: string;
  churn_predictions?: {
    risk_score: number;
    risk_level: string;
  }[];
  customer_behavior?: {
    sessions_count: number;
    avg_session_duration: number;
    feature_adoption_rate: number;
    support_tickets: number;
  }[];
}

interface AnalyticsChartsProps {
  customers: Customer[];
}

export function AnalyticsCharts({ customers }: AnalyticsChartsProps) {
  // Prepare data for risk score distribution
  const riskDistribution = [
    { range: "0-25", count: 0, fill: "var(--chart-2)" },
    { range: "26-50", count: 0, fill: "var(--chart-4)" },
    { range: "51-75", count: 0, fill: "var(--chart-3)" },
    { range: "76-100", count: 0, fill: "var(--destructive)" },
  ];

  customers.forEach((c) => {
    const score = c.churn_predictions?.[0]?.risk_score || 0;
    if (score <= 25) riskDistribution[0].count++;
    else if (score <= 50) riskDistribution[1].count++;
    else if (score <= 75) riskDistribution[2].count++;
    else riskDistribution[3].count++;
  });

  // Prepare scatter data (sessions vs risk)
  const scatterData = customers.map((c) => ({
    name: c.name,
    sessions: c.customer_behavior?.[0]?.sessions_count || 0,
    risk: c.churn_predictions?.[0]?.risk_score || 0,
    adoption: c.customer_behavior?.[0]?.feature_adoption_rate || 50,
  }));

  // Feature adoption distribution
  const adoptionData = [
    { name: "Low (<40%)", value: 0, fill: "var(--destructive)" },
    { name: "Medium (40-70%)", value: 0, fill: "var(--chart-4)" },
    { name: "High (>70%)", value: 0, fill: "var(--chart-2)" },
  ];

  customers.forEach((c) => {
    const adoption = c.customer_behavior?.[0]?.feature_adoption_rate || 0;
    if (adoption < 40) adoptionData[0].value++;
    else if (adoption <= 70) adoptionData[1].value++;
    else adoptionData[2].value++;
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Risk Score Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Risk Score Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistribution}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="range"
                  tick={{ fill: "var(--muted-foreground)" }}
                />
                <YAxis tick={{ fill: "var(--muted-foreground)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--background)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" name="Customers">
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Sessions vs Risk Scatter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sessions vs Risk Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            {scatterData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    type="number"
                    dataKey="sessions"
                    name="Sessions"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="risk"
                    name="Risk"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <ZAxis type="number" dataKey="adoption" range={[50, 200]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--background)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                    formatter={(value, name) => [value, name === "risk" ? "Risk Score" : name === "sessions" ? "Sessions" : name]}
                  />
                  <Scatter data={scatterData} fill="var(--chart-1)">
                    {scatterData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.risk >= 75
                            ? "var(--destructive)"
                            : entry.risk >= 50
                              ? "var(--chart-3)"
                              : entry.risk >= 25
                                ? "var(--chart-4)"
                                : "var(--chart-2)"
                        }
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Feature Adoption Pie */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Feature Adoption Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            {adoptionData.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={adoptionData.filter((d) => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {adoptionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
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
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Support Tickets Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Support Ticket Correlation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            {customers.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    type="number"
                    dataKey="tickets"
                    name="Tickets"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="risk"
                    name="Risk"
                    tick={{ fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--background)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Scatter
                    data={customers.map((c) => ({
                      tickets: c.customer_behavior?.[0]?.support_tickets || 0,
                      risk: c.churn_predictions?.[0]?.risk_score || 0,
                    }))}
                    fill="var(--chart-5)"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
