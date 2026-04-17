import { createClient } from "@/lib/supabase/server";
import { OverviewStats } from "@/components/dashboard/overview-stats";
import { ChurnRiskChart } from "@/components/dashboard/churn-risk-chart";
import { RecentCustomers } from "@/components/dashboard/recent-customers";
import { EngagementTrends } from "@/components/dashboard/engagement-trends";
import { TopRiskCustomers } from "@/components/dashboard/top-risk-customers";
import { AdminIdCard } from "@/components/dashboard/admin-id-card";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <div>Please log in</div>;
  }

  // Fetch customers with their latest predictions
  const { data: customersData } = await supabase
    .from("customers")
    .select(`
      *,
      churn_predictions (
        risk_score,
        risk_level,
        primary_factors,
        predicted_at
      )
    `)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  // Post-process to sort predictions descending by date
  const customers = customersData?.map(c => ({
    ...c,
    // Sort predictions descending by date
    churn_predictions: c.churn_predictions?.sort((a: any, b: any) =>
      new Date(b.predicted_at).getTime() - new Date(a.predicted_at).getTime()
    )
  })) || [];

  // Fetch recent behavior data
  const { data: behaviors } = await supabase
    .from("customer_behavior")
    .select("*")
    .order("recorded_at", { ascending: false })
    .limit(100);

  // Calculate overview stats
  const totalCustomers = customers?.length || 0;
  const atRiskCustomers =
    customers?.filter((c) =>
      c.churn_predictions?.some(
        (p: { risk_level: string }) =>
          p.risk_level === "high" || p.risk_level === "critical"
      )
    ).length || 0;

  const avgRiskScore =
    customers && customers.length > 0
      ? Math.round(
        customers.reduce((acc, c) => {
          const latestPrediction = c.churn_predictions?.[0];
          return acc + (latestPrediction?.risk_score || 0);
        }, 0) / totalCustomers
      )
      : 0;

  return (
    <div className="space-y-6">
      {/* Admin ID Helper */}
      <AdminIdCard userId={user?.id || ""} />

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">ChurnGuard Customer Exit Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor customer health and churn risk in real-time
        </p>
      </div>

      {/* Overview Stats */}
      <OverviewStats
        totalCustomers={totalCustomers}
        atRiskCustomers={atRiskCustomers}
        avgRiskScore={avgRiskScore}
        retentionRate={totalCustomers > 0 ? Math.round(((totalCustomers - atRiskCustomers) / totalCustomers) * 100) : 100}
      />

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChurnRiskChart customers={customers || []} />
        <EngagementTrends behaviors={behaviors || []} />
      </div>

      {/* Tables Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TopRiskCustomers customers={customers || []} />
        <RecentCustomers customers={customers || []} />
      </div>
    </div>
  );
}
