import { createClient } from "@/lib/supabase/server";
import { CustomerList } from "@/components/dashboard/customer-list";
import { AddCustomerDialog } from "@/components/dashboard/add-customer-dialog";

export default async function CustomersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: customers } = await supabase
    .from("customers")
    .select(`
      *,
      churn_predictions (
        risk_score,
        risk_level,
        primary_factors,
        predicted_at
      ),
      customer_behavior (
        session_count,
        total_session_duration,
        days_since_last_activity,
        recorded_at
      )
    `)
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">
            Manage your customers and track their engagement patterns
          </p>
        </div>
        <AddCustomerDialog />
      </div>

      <CustomerList customers={customers || []} />
    </div>
  );
}
