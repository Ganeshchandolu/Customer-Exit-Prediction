import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { calculateChurnRisk } from "@/lib/churn-prediction";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      student_id,
      name,
      email,
      dashboard_user_id,
      behavior,
    } = body;

    if (!student_id || !email || !dashboard_user_id) {
      return NextResponse.json(
        { error: "Missing required fields: student_id, email, dashboard_user_id" },
        { status: 400 }
      );
    }

    console.log(`[${new Date().toISOString()}] 📥 Real analytics received for: ${email}`);
    console.log(`Target User ID: ${dashboard_user_id}`);

    // 1. Upsert Customer (Student) ─────────────────────────────────────────────
    let { data: existingCustomer, error: fetchError } = await supabase
      .from("customers")
      .select("id, name, email")
      .eq("email", email)
      .maybeSingle();

    if (fetchError) {
      console.error("Error fetching existing customer:", fetchError);
    }

    console.log("Existing customer found:", existingCustomer ? `${existingCustomer.name} (ID: ${existingCustomer.id})` : "NONE");

    let customerId: string;

    if (existingCustomer) {
      console.log("Updating existing customer...");
      const { data: updated, error: updateError } = await supabase
        .from("customers")
        .update({
          name: name || email.split("@")[0],
          company: "LMS Student",
          user_id: dashboard_user_id,
          status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingCustomer.id)
        .select()
        .single();


      if (updateError) {
        console.error("Error updating student:", updateError);
        return NextResponse.json({ error: "Failed to update student record", details: updateError }, { status: 500 });
      }
      customerId = updated.id;
    } else {
      const { data: newCustomer, error: insertError } = await supabase
        .from("customers")
        .insert({
          email,
          name: name || email.split("@")[0],
          company: "LMS Student",
          user_id: dashboard_user_id,
          status: "active",
        })
        .select()
        .single();

      if (insertError) {
        console.error("Error creating student:", insertError);
        return NextResponse.json({ error: "Failed to create student record", details: insertError }, { status: 500 });
      }
      customerId = newCustomer.id;
    }

    // 2. Fetch Latest Behavior to Merge ────────────────────────────────────────
    const { data: prev } = await supabase
      .from("customer_behavior")
      .select("*")
      .eq("customer_id", customerId)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .single();

    const p = prev || {};

    // Smart merge: use incoming value if present, otherwise keep historical value.
    // Cumulative fields (errors, tickets) are accumulated over time.
    const incomingSessionCount  = behavior.sessions_count || 0;
    const incomingPageViews     = behavior.total_page_views || 0;
    const incomingDuration      = behavior.avg_session_duration || 0;

    const mergedBehavior = {
      // Snapshot metrics — take the max so they never go backwards
      session_count:              Math.max(incomingSessionCount, (p as any).session_count || 0),
      page_views:                 Math.max(incomingPageViews, (p as any).page_views || 0),
      total_session_duration:     Math.max(incomingDuration, (p as any).total_session_duration || 0),
      login_frequency:            Math.max(behavior.login_frequency || 0, (p as any).login_frequency || 0),
      feature_usage_score:        Math.max(behavior.feature_adoption_rate || 0, (p as any).feature_usage_score || 0),
      bounce_rate:                behavior.bounce_rate !== undefined ? behavior.bounce_rate : ((p as any).bounce_rate || 0),
      days_since_last_activity:   behavior.last_activity_days !== undefined ? behavior.last_activity_days : ((p as any).days_since_last_activity || 0),

      // Cumulative counters — always accumulate, never reset
      retry_count:     ((p as any).retry_count || 0) + (behavior.retry_count || 0),
      error_count:     ((p as any).error_count || 0) + (behavior.error_count || 0),
      support_tickets: ((p as any).support_tickets || 0) + (behavior.support_tickets || 0),
    };

    // 3. Insert the merged real-data snapshot ──────────────────────────────────
    const { error: behaviorError } = await supabase
      .from("customer_behavior")
      .insert({
        customer_id:              customerId,
        user_id:                  dashboard_user_id,
        session_count:            mergedBehavior.session_count,      // ✅ Correct DB column name
        page_views:               mergedBehavior.page_views,
        total_session_duration:   mergedBehavior.total_session_duration,
        retry_count:              mergedBehavior.retry_count,
        error_count:              mergedBehavior.error_count,
        support_tickets:          mergedBehavior.support_tickets,
        feature_usage_score:      mergedBehavior.feature_usage_score,
        days_since_last_activity: mergedBehavior.days_since_last_activity,
        login_frequency:          mergedBehavior.login_frequency,
        bounce_rate:              mergedBehavior.bounce_rate,
        recorded_at:              new Date().toISOString(),
      });

    if (behaviorError) {
      console.error("Error logging behavior:", behaviorError);
    }

    // 4. Calculate Churn Risk from real data ────────────────────────────────────
    const metricsForPrediction = {
      session_count:              mergedBehavior.session_count,
      page_views:                 mergedBehavior.page_views,
      total_session_duration:     mergedBehavior.total_session_duration,
      retry_count:                mergedBehavior.retry_count,
      error_count:                mergedBehavior.error_count,
      support_tickets:            mergedBehavior.support_tickets,
      feature_usage_score:        mergedBehavior.feature_usage_score,
      days_since_last_activity:   mergedBehavior.days_since_last_activity,
      login_frequency:            mergedBehavior.login_frequency,
      bounce_rate:                mergedBehavior.bounce_rate,
      support_calls:              behavior.support_calls || 0,
    };

    const prediction = calculateChurnRisk(metricsForPrediction);

    // 5. Save Prediction ────────────────────────────────────────────────────────
    const { error: predictionError } = await supabase
      .from("churn_predictions")
      .insert({
        customer_id:         customerId,
        user_id:             dashboard_user_id,
        risk_score:          prediction.risk_score,
        risk_level:          prediction.risk_level,
        primary_factors:     prediction.factors,
        recommended_actions: prediction.recommendations,
      });

    if (predictionError) {
      console.error("Error saving prediction:", predictionError);
    }

    if (prediction.risk_level === "high" || prediction.risk_level === "critical") {
      console.log(`[ALERT] ⚠️ High risk detected for: ${name} — Score: ${prediction.risk_score}`);
    }

    return NextResponse.json({
      success: true,
      student_id: customerId,
      risk_score: prediction.risk_score,
      risk_level: prediction.risk_level,
      recommendation: prediction.recommendations[0]?.action || "None",
    });

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
