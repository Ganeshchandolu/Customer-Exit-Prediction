import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Lightbulb, ArrowRight, CheckCircle, Clock, Target } from "lucide-react";

interface RetentionAction {
  action: string;
  priority: "low" | "medium" | "high";
  description: string;
  expectedImpact: string;
}

export default async function RetentionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch customers with their predictions
  const { data: customers } = await supabase
    .from("customers")
    .select(`
      *,
      churn_predictions (
        risk_score,
        risk_level,
        recommendations
      )
    `)
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  // Collect all unique recommendations with customer counts
  const recommendationMap = new Map<string, { 
    action: RetentionAction; 
    customers: { id: string; name: string; riskScore: number }[] 
  }>();

  customers?.forEach((customer) => {
    const prediction = customer.churn_predictions?.[0];
    if (prediction?.recommendations) {
      prediction.recommendations.forEach((rec: RetentionAction) => {
        const key = rec.action;
        if (!recommendationMap.has(key)) {
          recommendationMap.set(key, { action: rec, customers: [] });
        }
        recommendationMap.get(key)!.customers.push({
          id: customer.id,
          name: customer.name,
          riskScore: prediction.risk_score,
        });
      });
    }
  });

  // Sort recommendations by customer count (most impactful first)
  const sortedRecommendations = Array.from(recommendationMap.values())
    .sort((a, b) => b.customers.length - a.customers.length);

  const highPriorityCount = sortedRecommendations.filter(
    (r) => r.action.priority === "high"
  ).length;

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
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
        <h1 className="text-2xl font-bold tracking-tight">Retention Actions</h1>
        <p className="text-muted-foreground">
          Recommended actions to reduce customer churn
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Lightbulb className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{sortedRecommendations.length}</p>
              <p className="text-sm text-muted-foreground">Active Recommendations</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
              <Target className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{highPriorityCount}</p>
              <p className="text-sm text-muted-foreground">High Priority</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
              <CheckCircle className="h-6 w-6 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {customers?.filter((c) => c.churn_predictions?.[0]?.risk_level === "low").length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Low Risk Customers</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations List */}
      {sortedRecommendations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">
              No retention actions available
            </p>
            <p className="text-sm text-muted-foreground">
              Add customers to generate personalized retention recommendations
            </p>
            <Link href="/dashboard/customers" className="mt-4 inline-block">
              <Button>Add Customers</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedRecommendations.map((item, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{item.action.action}</h3>
                        <Badge variant={getPriorityBadgeVariant(item.action.priority)}>
                          {item.action.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.action.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1 text-primary">
                          <Target className="h-4 w-4" />
                          Expected: {item.action.expectedImpact}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Affects {item.customers.length} customer{item.customers.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Affected Customers */}
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm font-medium mb-3">Affected Customers:</p>
                  <div className="flex flex-wrap gap-2">
                    {item.customers.slice(0, 5).map((customer) => (
                      <Link
                        key={customer.id}
                        href={`/dashboard/customers/${customer.id}`}
                      >
                        <Badge
                          variant="outline"
                          className="cursor-pointer hover:bg-muted"
                        >
                          {customer.name} ({customer.riskScore}%)
                        </Badge>
                      </Link>
                    ))}
                    {item.customers.length > 5 && (
                      <Badge variant="secondary">
                        +{item.customers.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
