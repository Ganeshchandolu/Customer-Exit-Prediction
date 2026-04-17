import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus } from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string;
  company: string | null;
  created_at: string;
  updated_at: string; // Added field
  churn_predictions?: {
    risk_level: string;
  }[];
}

interface RecentCustomersProps {
  customers: Customer[];
}

export function RecentCustomers({ customers }: RecentCustomersProps) {
  const recentCustomers = customers.slice(0, 5);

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Recent Customers</CardTitle>
        <Link href="/dashboard/customers">
          <Button variant="ghost" size="sm" className="gap-1">
            View all
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {recentCustomers.length === 0 ? (
          <div className="flex flex-col h-[200px] items-center justify-center gap-3">
            <p className="text-muted-foreground text-sm">No customers yet</p>
            <Link href="/dashboard/customers">
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentCustomers.map((customer) => {
              const riskLevel = customer.churn_predictions?.[0]?.risk_level;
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
                        {customer.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(customer.updated_at || customer.created_at)}
                    </span>
                    {riskLevel && (
                      <Badge variant={getRiskBadgeVariant(riskLevel)}>
                        {riskLevel}
                      </Badge>
                    )}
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
