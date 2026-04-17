"use server";

import { createClient } from "@/lib/supabase/server";

export async function sendHighRiskAlert(customerName: string, riskLevel: string, riskScore: number) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, message: "User not found" };

    // Check if user has notifications enabled
    const emailNotifications = user.user_metadata?.email_notifications;

    if (!emailNotifications) {
        return { success: true, message: "Notifications disabled" };
    }

    // In a real app, we would use Resend, Nodemailer, or Supabase Auth to send an email here.
    // For this demo, we will simulate it.

    console.log(`[ALERT] High Risk Customer Detected: ${customerName} (Risk: ${riskLevel}, Score: ${riskScore}%)`);
    console.log(`[ALERT] Sending email to: ${user.email}`);

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return { success: true, message: "Alert sent" };
}
