import { Card, CardContent } from "@/components/ui/card";
import { Users, AlertTriangle, TrendingUp, Shield } from "lucide-react";

interface OverviewStatsProps {
  totalCustomers: number;
  atRiskCustomers: number;
  avgRiskScore: number;
  retentionRate: number;
}

export function OverviewStats({
  totalCustomers,
  atRiskCustomers,
  avgRiskScore,
  retentionRate,
}: OverviewStatsProps) {
  const stats = [
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: Users,
      description: "Customer profiles identified",
      trend: null,
    },
    {
      title: "Exit-Risk Customers",
      value: atRiskCustomers,
      icon: AlertTriangle,
      description: "High churn risk",
      trend: atRiskCustomers > 0 ? "warning" : "success",
    },
    {
      title: "Avg Risk Score",
      value: `${avgRiskScore}%`,
      icon: TrendingUp,
      description: "Global customer average",
      trend: avgRiskScore > 50 ? "warning" : "success",
    },
    {
      title: "Customer Retention",
      value: `${retentionRate}%`,
      icon: Shield,
      description: "Customers not at risk",
      trend: retentionRate >= 80 ? "success" : "warning",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.trend === "warning"
                  ? "bg-destructive/10 text-destructive"
                  : stat.trend === "success"
                    ? "bg-chart-2/20 text-chart-2"
                    : "bg-primary/10 text-primary"
                  }`}
              >
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm font-medium text-foreground/80">
                {stat.title}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
