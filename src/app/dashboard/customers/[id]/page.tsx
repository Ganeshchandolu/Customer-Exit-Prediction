import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Mail, Building, Calendar } from "lucide-react";
import { EmbedTrackerButton } from "@/components/dashboard/embed-tracker-button";
import { PredictChurnButton } from "@/components/dashboard/predict-churn-button";
import { BehaviorMetricsCard } from "@/components/dashboard/behavior-metrics-card";
import { RiskFactorsCard } from "@/components/dashboard/risk-factors-card";
import { RecommendationsCard } from "@/components/dashboard/recommendations-card";


export default async function CustomerDetailPage(props: any) {
  const params = await props.params;
  const id = params.id;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const { data: customerData, error: queryError } = await supabase
    .from("customers")
    .select(`
      id, name, email, company, created_at, user_id,
      churn_predictions ( id, risk_score, risk_level, predicted_at, primary_factors, recommended_actions ),
      customer_behavior ( 
        id, session_count, total_session_duration, retry_count, error_count, 
        feature_usage_score, support_tickets, days_since_last_activity, 
        login_frequency, page_views, bounce_rate, recorded_at
      )
    `)
    .eq("id", id)
    .order('predicted_at', { foreignTable: 'churn_predictions', ascending: false })
    .order('recorded_at', { foreignTable: 'customer_behavior', ascending: false })
    .single();

  if (queryError || !customerData) {
    return notFound();
  }

  const customer = customerData as any;
  const latestPrediction = customer.churn_predictions?.[0];
  const latestBehavior = customer.customer_behavior?.[0];
  const hasBehavior = !!latestBehavior;

  const getRiskColor = (level: string) => {
    switch (level) {
      case "critical":
      case "high":
        return "text-destructive";
      case "medium":
        return "text-orange-500";
      default:
        return "text-emerald-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Link href="/dashboard/customers">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{customer.name}</h1>
              {latestPrediction && (
                <Badge variant={latestPrediction.risk_level === 'high' || latestPrediction.risk_level === 'critical' ? 'destructive' : 'outline'} className="text-sm">
                  {latestPrediction.risk_level} risk
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {customer.email}
              </span>
              {customer.company && (
                <span className="flex items-center gap-1">
                  <Building className="h-4 w-4" />
                  {customer.company}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              Joined {new Date(customer.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <EmbedTrackerButton
            customerId={customer.id}
            customerEmail={customer.email || ""}
            dashboardUserId={user?.id || customer.user_id}
          />
          <PredictChurnButton customerId={customer.id} hasBehavior={hasBehavior} />
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current Churn Probability</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className={`text-5xl font-bold ${getRiskColor(latestPrediction?.risk_level || "low")}`}>
                  {latestPrediction?.risk_score || 0}%
                </span>
                <span className="text-muted-foreground text-sm">calculated risk</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Last Updated</p>
              <p className="text-sm font-medium">
                {latestPrediction ? new Date(latestPrediction.predicted_at).toLocaleString() : "Never"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <BehaviorMetricsCard customer={customer} behavior={latestBehavior} />
      
      <div className="grid gap-6 lg:grid-cols-2">
        <RiskFactorsCard factors={latestPrediction?.primary_factors || []} />
        <RecommendationsCard recommendations={latestPrediction?.recommended_actions || []} />
      </div>
    </div>
  );
}
