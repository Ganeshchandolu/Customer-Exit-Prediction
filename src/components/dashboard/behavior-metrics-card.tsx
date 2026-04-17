import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MousePointerClick, Clock, AlertCircle, HeadphonesIcon, Activity,
  CreditCard, DollarSign, MessageSquare, RotateCcw, FileText, Radio
} from "lucide-react";


interface Customer {
  tenure?: number;
  contract_type?: string;
}

interface Behavior {
  monthly_charges?: number;
  total_charges?: number;
  payment_method?: string;
  support_calls?: number;
  // Others are used via (behavior as any) for schema flexibility
}

interface BehaviorMetricsCardProps {
  customer: Customer | null | undefined;
  behavior: Behavior | null | undefined;
}

export function BehaviorMetricsCard({ customer, behavior }: BehaviorMetricsCardProps) {
  if (!behavior) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="text-lg">Behavior Metrics</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
          <Radio className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-base font-semibold text-foreground/70">Awaiting Real Data</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            No behavioral data has been recorded yet. Embed the tracker script on
            your customer&apos;s platform using the <strong>Embed Tracker</strong> button above.
            Data will appear here automatically once the customer starts using it.
          </p>
        </CardContent>
      </Card>
    );
  }

  const lastUpdated = (behavior as any).recorded_at
    ? new Date((behavior as any).recorded_at).toLocaleString()
    : null;

  const sections = [
    {
      title: "Usage Behavior",
      metrics: [
        { label: "Total Sessions", value: (behavior as any).session_count || 0, icon: MousePointerClick, desc: "Platform logins" },
        { label: "Page Views", value: (behavior as any).page_views || 0, icon: Activity, desc: "Total navigation" },
        { label: "Feature Usage", value: `${(behavior as any).feature_usage_score || 0}%`, icon: Activity, desc: "Feature adoption" },
        { label: "Inactivity", value: `${(behavior as any).days_since_last_activity || 0}d`, icon: Clock, desc: "Days since last log" },
      ]
    },
    {
      title: "Financial Profile",
      metrics: [
        { label: "Monthly Charges", value: `$${behavior.monthly_charges || 0}`, icon: DollarSign, desc: "Recurring revenue" },
        { label: "Total Charges", value: `$${behavior.total_charges || 0}`, icon: DollarSign, desc: "LTV (Value)" },
        { label: "Payment", value: behavior.payment_method || "Electronic", icon: CreditCard, desc: "Billing method" },
        { label: "Usage Freq", value: `${(behavior as any).login_frequency || 0}/mo`, icon: Activity, desc: "Login cadence" },
      ]
    },
    {
      title: "Support & Friction",
      metrics: [
        { label: "Tickets", value: (behavior as any).support_tickets || 0, icon: HeadphonesIcon, desc: "Help requests" },
        { label: "Calls", value: behavior.support_calls || 0, icon: MessageSquare, desc: "Verbal complaints" },
        { label: "Errors", value: (behavior as any).error_count || 0, icon: AlertCircle, desc: "Technical issues" },
        { label: "Bounce", value: `${(behavior as any).bounce_rate || 0}%`, icon: RotateCcw, desc: "Session exit rate" },
      ]
    },
    {
      title: "Account Context",
      metrics: [
        { label: "Tenure", value: `${customer?.tenure || 0} mo`, icon: Clock, desc: "Relationship length" },
        { label: "Contract", value: customer?.contract_type || "-", icon: FileText, desc: "Agreement type" },
        { label: "Retries", value: (behavior as any).retry_count || 0, icon: RotateCcw, desc: "Failed attempts" },
        { label: "Duration", value: `${(behavior as any).total_session_duration || 0}m`, icon: Clock, desc: "Time on platform" },
      ]
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground/80">Live Behavior Metrics</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-emerald-500/40 text-emerald-600 bg-emerald-500/10">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </Badge>
          {lastUpdated && (
            <span className="text-xs text-muted-foreground">Updated {lastUpdated}</span>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {sections.map((section) => (
        <Card key={section.title} className="shadow-sm">
          <CardHeader className="py-4 border-b">
            <CardTitle className="text-base font-semibold text-foreground/80">{section.title}</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4">
              {section.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="p-3 rounded-lg bg-muted/30 border space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <metric.icon className="h-4 w-4 text-primary/70" />
                    <span className="text-xs font-medium uppercase tracking-wider line-clamp-1">{metric.label}</span>
                  </div>
                  <p className="text-xl font-bold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent truncate">
                    {metric.value}
                  </p>
                  <p className="text-[10px] text-muted-foreground leading-snug line-clamp-1">
                    {metric.desc}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
      </div>
    </div>
  );
}
