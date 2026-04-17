import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch all customer data with predictions and behavior
  const { data: customers } = await supabase
    .from("customers")
    .select(`
      *,
      churn_predictions (
        risk_score,
        risk_level,
        created_at
      ),
      customer_behavior (
        sessions_count,
        avg_session_duration,
        bounce_rate,
        feature_adoption_rate,
        support_tickets,
        recorded_at
      )
    `)
    .eq("user_id", user?.id);

  // Calculate analytics metrics
  const totalCustomers = customers?.length || 0;

  const avgRiskScore = totalCustomers > 0
    ? Math.round(
      customers!.reduce((acc, c) => acc + (c.churn_predictions?.[0]?.risk_score || 0), 0) / totalCustomers
    )
    : 0;

  const avgSessionDuration = totalCustomers > 0
    ? Math.round(
      customers!.reduce((acc, c) => acc + (c.customer_behavior?.[0]?.avg_session_duration || 0), 0) / totalCustomers
    )
    : 0;

  const avgFeatureAdoption = totalCustomers > 0
    ? Math.round(
      customers!.reduce((acc, c) => acc + (c.customer_behavior?.[0]?.feature_adoption_rate || 0), 0) / totalCustomers
    )
    : 0;

  const avgBounceRate = totalCustomers > 0
    ? Math.round(
      customers!.reduce((acc, c) => acc + (c.customer_behavior?.[0]?.bounce_rate || 0), 0) / totalCustomers
    )
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Analytics</h1>
        <p className="text-muted-foreground">
          Detailed insights into customer behavior and engagement trends
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Avg Risk Score</p>
            <p className="text-3xl font-bold mt-1">{avgRiskScore}%</p>
            <p className="text-xs text-muted-foreground mt-1">
              Across all customers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Avg Session Duration</p>
            <p className="text-3xl font-bold mt-1">{avgSessionDuration} min</p>
            <p className="text-xs text-muted-foreground mt-1">
              Per customer session
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Feature Adoption</p>
            <p className="text-3xl font-bold mt-1">{avgFeatureAdoption}%</p>
            <p className="text-xs text-muted-foreground mt-1">
              Average utilization
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Bounce Rate</p>
            <p className="text-3xl font-bold mt-1">{avgBounceRate}%</p>
            <p className="text-xs text-muted-foreground mt-1">
              Single-page visits
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AnalyticsCharts customers={customers || []} />
    </div>
  );
}
