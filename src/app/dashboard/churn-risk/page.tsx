import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Eye, AlertTriangle, TrendingDown, Shield, Users } from "lucide-react";

export default async function ChurnRiskPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: customers } = await supabase
    .from("customers")
    .select(`
      *,
      churn_predictions (
        risk_score,
        risk_level,
        primary_factors,
        recommended_actions,
        predicted_at
      )
    `)
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  // Group customers by risk level
  const groupedCustomers = {
    critical: customers?.filter(
      (c) => c.churn_predictions?.[0]?.risk_level === "critical"
    ) || [],
    high: customers?.filter(
      (c) => c.churn_predictions?.[0]?.risk_level === "high"
    ) || [],
    medium: customers?.filter(
      (c) => c.churn_predictions?.[0]?.risk_level === "medium"
    ) || [],
    low: customers?.filter(
      (c) => c.churn_predictions?.[0]?.risk_level === "low"
    ) || [],
  };

  const riskStats = [
    {
      level: "Critical",
      count: groupedCustomers.critical.length,
      icon: AlertTriangle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      description: "Immediate action required",
    },
    {
      level: "High",
      count: groupedCustomers.high.length,
      icon: TrendingDown,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
      description: "Needs attention soon",
    },
    {
      level: "Medium",
      count: groupedCustomers.medium.length,
      icon: Users,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
      description: "Monitor closely",
    },
    {
      level: "Low",
      count: groupedCustomers.low.length,
      icon: Shield,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      description: "Healthy engagement",
    },
  ];

  const getRiskBadgeVariant = (level: string) => {
    switch (level) {
      case "critical":
        return "destructive";
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      default:
        return "outline";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Churn Risk Analysis</h1>
        <p className="text-muted-foreground">
          Monitor and prioritize at-risk customers
        </p>
      </div>

      {/* Risk Level Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {riskStats.map((stat) => (
          <Card key={stat.level}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.bgColor}`}
                >
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.count}</p>
                  <p className="text-sm font-medium">{stat.level} Risk</p>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Risk Groups */}
      {(["critical", "high", "medium", "low"] as const).map((level) => {
        const customersInLevel = groupedCustomers[level];
        if (customersInLevel.length === 0) return null;

        return (
          <Card key={level}>
            <CardHeader>
              <CardTitle className="text-lg capitalize flex items-center gap-2">
                <Badge variant={getRiskBadgeVariant(level)}>{level}</Badge>
                <span>{level} Risk Customers</span>
                <span className="text-muted-foreground font-normal text-sm">
                  ({customersInLevel.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {customersInLevel.map((customer) => {
                  const prediction = customer.churn_predictions?.[0];
                  return (
                    <div
                      key={customer.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {customer.company || customer.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-lg font-bold">
                            {prediction?.risk_score || 0}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Risk Score
                          </p>
                        </div>
                        <Link href={`/dashboard/customers/${customer.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            Behavior Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {customers?.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">
              No customers to analyze. Add customers to see churn risk analysis.
            </p>
            <Link href="/dashboard/customers" className="mt-4 inline-block">
              <Button>Add Customers</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
