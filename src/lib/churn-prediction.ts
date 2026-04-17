// Stable, heuristic-based churn prediction model (Default Baseline)
// This model uses weighted scoring for explainability and stability.
// No external weight files or training needed.

export interface BehaviorMetrics {
  // Original core features from 001_create_tables.sql
  session_count: number;
  total_session_duration: number;
  retry_count: number;
  error_count: number;
  feature_usage_score: number;
  support_tickets: number;
  days_since_last_activity: number;
  login_frequency: number;
  page_views: number;
  bounce_rate: number;

  // Demographics / Account Info (Optional)
  tenure?: number; // months
  subscription_type?: string;
  contract_type?: string;
  monthly_charges?: number;
  total_charges?: number;
  payment_method?: string;
  support_calls?: number;
}

export interface ChurnPrediction {
  risk_score: number; // 0-100
  risk_level: "low" | "medium" | "high" | "critical";
  factors: ChurnFactor[];
  recommendations: RetentionAction[];
}

export interface ChurnFactor {
  factor: string;
  impact: "positive" | "negative";
  weight: number;
  description: string;
}

export interface RetentionAction {
  action: string;
  priority: "low" | "medium" | "high";
  description: string;
  expectedImpact: string;
}

/**
 * Default Churn Risk Calculation - Heuristic Weighted Approach
 */
export function calculateChurnRisk(metrics: BehaviorMetrics): ChurnPrediction {
  const factors: ChurnFactor[] = [];
  let score = 0;

  // 1. Inactivity (Highest weight)
  if (metrics.days_since_last_activity > 14) {
    score += 40;
    factors.push({ factor: "High Inactivity", impact: "negative", weight: 40, description: "Customer hasn't logged in for over 2 weeks." });
  } else if (metrics.days_since_last_activity > 7) {
    score += 20;
    factors.push({ factor: "Moderate Inactivity", impact: "negative", weight: 20, description: "Customer hasn't logged in for over a week." });
  } else if (metrics.days_since_last_activity < 2) {
    score -= 10;
    factors.push({ factor: "High Activity", impact: "positive", weight: 10, description: "Frequent logins in the last 48 hours." });
  }

  // 2. Support volume
  const totalSupport = (metrics.support_tickets || 0) + (metrics.support_calls || 0);
  if (totalSupport > 5) {
    score += 30;
    factors.push({ factor: "High Support Volume", impact: "negative", weight: 30, description: "Frequent support interaction suggests high friction." });
  } else if (totalSupport > 2) {
    score += 15;
    factors.push({ factor: "Moderate Support", impact: "negative", weight: 15, description: "Multiple support tickets/calls raised recently." });
  }

  // 3. Platform errors
  if (metrics.error_count > 10) {
    score += 25;
    factors.push({ factor: "Technical Friction", impact: "negative", weight: 25, description: "Unusually high number of system errors encountered." });
  }

  // 4. Feature adoption
  if (metrics.feature_usage_score < 20) {
    score += 20;
    factors.push({ factor: "Low Feature Adoption", impact: "negative", weight: 20, description: "Poor utilization of core platform features." });
  } else if (metrics.feature_usage_score > 60) {
    score -= 15;
    factors.push({ factor: "Sticky Usage", impact: "positive", weight: 15, description: "Strong adoption of multiple core platform tools." });
  }

  // 5. Demographics (Tenure if available)
  if (metrics.tenure !== undefined) {
    if (metrics.tenure < 6) {
      score += 15;
      factors.push({ factor: "Low Tenure", impact: "negative", weight: 15, description: "New customer with low switching costs." });
    } else if (metrics.tenure > 24) {
      score -= 20;
      factors.push({ factor: "High Loyalty", impact: "positive", weight: 20, description: "Established long-term customer relationship." });
    }
  }

  // Final score clamping
  const riskScore = Math.min(100, Math.max(0, score));

  // Risk Level
  const risk_level =
    riskScore >= 75 ? "critical"
      : riskScore >= 50 ? "high"
        : riskScore >= 25 ? "medium"
          : "low";

  return {
    risk_score: riskScore,
    risk_level,
    factors: factors.sort((a, b) => b.weight - a.weight), // Sort for UI importance
    recommendations: generateRecommendations(metrics, risk_level),
  };
}

function generateRecommendations(
  metrics: BehaviorMetrics,
  riskLevel: string
): RetentionAction[] {
  const recs: RetentionAction[] = [];

  const totalSupport = (metrics.support_tickets || 0) + (metrics.support_calls || 0);
  if (totalSupport > 3) {
    recs.push({
      action: "Account Health Review",
      priority: "high",
      description: "Schedule clinical review to resolve recurring technical or usage blocks.",
      expectedImpact: "Rebuilds customer confidence"
    });
  }

  if (metrics.days_since_last_activity > 7) {
    recs.push({
      action: "Re-engagement Campaign",
      priority: "medium",
      description: "Trigger educational email sequence highlighting missed value/features.",
      expectedImpact: "Increases login frequency"
    });
  }

  if (riskLevel === "critical") {
    recs.push({
      action: "Executive Outreach",
      priority: "high",
      description: "Direct intervention required by Customer Success Manager.",
      expectedImpact: "Save high-value account from churn"
    });
  }

  // Default fallback
  if (recs.length < 2) {
    recs.push({
      action: "Feature Training",
      priority: "low",
      description: "Invite customer to upcoming platform walkthrough or webinar.",
      expectedImpact: "Deepens platform stickiness"
    });
  }

  return recs.slice(0, 3);
}

// NOTE: generateSimulatedBehavior() has been removed.
// All behavioral data is now collected in real-time via the
// lms-tracker.js script and the /api/analytics/collect endpoint.
// The calculateChurnRisk() function above operates on that real data.
