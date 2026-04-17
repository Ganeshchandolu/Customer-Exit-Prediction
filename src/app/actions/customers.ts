"use server";

import { createClient } from "@/lib/supabase/server";
import { 
  calculateChurnRisk,
  BehaviorMetrics 
} from "@/lib/churn-prediction";

import { sendHighRiskAlert } from "@/app/actions/notifications";
import { revalidatePath } from "next/cache";

// NOTE: simulateActivity() has been removed as all data is now real.


/**
 * Calculates current churn risk based on the latest available behavior and demographic data.
 */
export async function calculatePrediction(customerId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // 1. Fetch customer and latest behavior
  const { data: data, error: fetchError } = await supabase
    .from("customers")
    .select(`
      id, name, email, company, created_at,
      customer_behavior ( * )
    `)
    .eq("id", customerId)
    .single();

  if (fetchError || !data) throw fetchError || new Error("Customer not found");

  const latestBehavior = (data as any).customer_behavior?.[0];
  if (!latestBehavior) {
    throw new Error("No behavior data found. Please record activity first.");
  }

  // 2. Prepare metrics for prediction logic
  const metrics: BehaviorMetrics = {
    session_count: latestBehavior.session_count,
    total_session_duration: latestBehavior.total_session_duration,
    retry_count: latestBehavior.retry_count,
    error_count: latestBehavior.error_count,
    feature_usage_score: latestBehavior.feature_usage_score,
    support_tickets: latestBehavior.support_tickets,
    days_since_last_activity: latestBehavior.days_since_last_activity,
    login_frequency: latestBehavior.login_frequency,
    page_views: latestBehavior.page_views,
    bounce_rate: latestBehavior.bounce_rate,
    
    // Account data (Default values if missing from schema)
    tenure: 12,
    subscription_type: "Basic",
    contract_type: "Month-to-month",
    
    monthly_charges: latestBehavior.monthly_charges,
    total_charges: latestBehavior.total_charges,
    payment_method: latestBehavior.payment_method,
    support_calls: latestBehavior.support_calls
  };

  // 3. Run prediction model
  const prediction = calculateChurnRisk(metrics);

  // 4. Store prediction
  const { error: predictionError } = await supabase
    .from("churn_predictions")
    .insert({
      customer_id: customerId,
      user_id: user.id,
      risk_score: prediction.risk_score,
      risk_level: prediction.risk_level,
      primary_factors: prediction.factors,
      recommended_actions: prediction.recommendations,
    });

  if (predictionError) throw predictionError;

  // 5. Alert if necessary
  if (prediction.risk_level === "high" || prediction.risk_level === "critical") {
    await sendHighRiskAlert(data.name, prediction.risk_level, prediction.risk_score);
  }

  revalidatePath(`/dashboard/customers/${customerId}`);
  revalidatePath("/dashboard/customers");

  return { 
    success: true, 
    prediction 
  };
}
