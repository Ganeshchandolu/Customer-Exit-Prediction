import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface ChurnFactor {
  factor: string;
  impact: "positive" | "negative";
  weight: number;
  description: string;
}

interface RiskFactorsCardProps {
  factors: ChurnFactor[];
}

export function RiskFactorsCard({ factors }: RiskFactorsCardProps) {
  if (!factors || factors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Risk Factors</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No risk analysis available yet. Simulate behavior to generate
            analysis.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Risk Factors</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {factors.map((factor, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {factor.impact === "negative" ? (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-chart-2" />
                  )}
                  <span className="font-medium text-sm">{factor.factor}</span>
                </div>
                <span
                  className={`text-sm font-semibold ${factor.impact === "negative"
                    ? "text-destructive"
                    : "text-chart-2"
                    }`}
                >
                  {factor.weight}%
                </span>
              </div>
              <p className="text-sm text-muted-foreground pl-6">
                {factor.description}
              </p>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden ml-6">
                <div
                  className={`h-full ${factor.impact === "negative"
                    ? "bg-destructive/60"
                    : "bg-chart-2/60"
                    }`}
                  style={{ width: `${factor.weight}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
