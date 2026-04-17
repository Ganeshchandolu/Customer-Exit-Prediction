import { createClient } from "@supabase/supabase-js";
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function run() {
  console.log("Testing Supabase Insertion...");

  // Assume user_id '00000000-0000-0000-0000-000000000000' for test, but wait we need a real user_id or omit it if RLS allows (service key bypasses RLS)
  const userId = '00000000-0000-0000-0000-000000000000';

  let customerId = '';

  try {
    console.log("Inserting customer...");
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .insert({
        user_id: userId,
        name: "Test User",
        email: "test@example.com",
        company: "Test Co",
        tenure: 12,
        contract_type: "One year"
      })
      .select()
      .single();

    if (customerError) {
      console.error("Customer Insert Error:");
      console.dir(customerError);
      return;
    }
    
    customerId = customer.id;
    console.log("Customer inserted successfully!", customer.id);

    console.log("Inserting behavior...");
    const { error: behaviorError } = await supabase
      .from("customer_behavior")
      .insert({
        customer_id: customer.id,
        user_id: userId,
        usage_frequency: 15,
        monthly_charges: 50,
        total_charges: 600,
        payment_method: "Credit card",
        support_calls: 2
      });

    if (behaviorError) {
      console.error("Behavior Insert Error:");
      console.dir(behaviorError);
      return;
    }
    console.log("Behavior inserted successfully!");

    console.log("Inserting prediction...");
    const { error: predictionError } = await supabase
      .from("churn_predictions")
      .insert({
        customer_id: customer.id,
        user_id: userId,
        risk_score: 50,
        risk_level: "medium",
        primary_factors: [],
        recommended_actions: [],
      });

    if (predictionError) {
      console.error("Prediction Insert Error:");
      console.dir(predictionError);
      return;
    }
    console.log("Prediction inserted successfully!");

  } catch (err) {
    console.error("Caught exception:");
    console.dir(err);
  } finally {
    if (customerId) {
        // Cleanup
        await supabase.from("customers").delete().eq("id", customerId);
    }
  }
}

run();
