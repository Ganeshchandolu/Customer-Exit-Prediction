"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Behavior {
  recorded_at: string;
  sessions_count: number;
  avg_session_duration: number;
}

interface EngagementTrendsProps {
  behaviors: Behavior[];
}

export function EngagementTrends({ behaviors }: EngagementTrendsProps) {
  // Aggregate behavior data by day
  const dailyData = behaviors.reduce(
    (acc, behavior) => {
      const date = new Date(behavior.recorded_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      if (!acc[date]) {
        acc[date] = {
          date,
          sessions: 0,
          avgDuration: 0,
          count: 0,
        };
      }

      acc[date].sessions += behavior.sessions_count || 0;
      acc[date].avgDuration += behavior.avg_session_duration || 0;
      acc[date].count++;

      return acc;
    },
    {} as Record<
      string,
      { date: string; sessions: number; avgDuration: number; count: number }
    >
  );

  const chartData = Object.values(dailyData)
    .map((day) => ({
      date: day.date,
      sessions: day.sessions,
      avgDuration: Math.round(day.avgDuration / day.count),
    }))
    .reverse()
    .slice(-7);

  // Generate sample data if no real data
  const sampleData =
    chartData.length > 0
      ? chartData
      : [
        { date: "Jan 17", sessions: 0, avgDuration: 0 },
        { date: "Jan 18", sessions: 0, avgDuration: 0 },
        { date: "Jan 19", sessions: 0, avgDuration: 0 },
        { date: "Jan 20", sessions: 0, avgDuration: 0 },
        { date: "Jan 21", sessions: 0, avgDuration: 0 },
        { date: "Jan 22", sessions: 0, avgDuration: 0 },
        { date: "Jan 23", sessions: 0, avgDuration: 0 },
      ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Shopping Visit Trends</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sampleData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fill: "var(--muted-foreground)" }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: "var(--muted-foreground)" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--background)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Line
                type="monotone"
                dataKey="sessions"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={false}
                name="Visits"
              />
              <Line
                type="monotone"
                dataKey="avgDuration"
                stroke="var(--chart-2)"
                strokeWidth={2}
                dot={false}
                name="Visit Duration (min)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
