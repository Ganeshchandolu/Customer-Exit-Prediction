import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string;
  company: string | null;
  churn_predictions?: {
    risk_score: number;
    risk_level: string;
  }[];
}

interface TopRiskCustomersProps {
  customers: Customer[];
}

export function TopRiskCustomers({ customers }: TopRiskCustomersProps) {
  // Sort customers by risk score (highest first)
  const sortedCustomers = [...customers]
    .filter((c) => c.churn_predictions && c.churn_predictions.length > 0)
    .sort((a, b) => {
      const aScore = a.churn_predictions?.[0]?.risk_score || 0;
      const bScore = b.churn_predictions?.[0]?.risk_score || 0;
      return bScore - aScore;
    })
    .slice(0, 5);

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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Top Risk Customers</CardTitle>
        <Link href="/dashboard/churn-risk">
          <Button variant="ghost" size="sm" className="gap-1">
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {sortedCustomers.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-muted-foreground text-sm">
            No at-risk customers identified
          </div>
        ) : (
          <div className="space-y-4">
            {sortedCustomers.map((customer) => {
              const prediction = customer.churn_predictions?.[0];
              return (
                <Link
                  key={customer.id}
                  href={`/dashboard/customers/${customer.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {customer.company || customer.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      {prediction?.risk_score || 0}%
                    </span>
                    <Badge variant={getRiskBadgeVariant(prediction?.risk_level || "low")}>
                      {prediction?.risk_level || "unknown"}
                    </Badge>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
