import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
    try {
        const { email, otp } = await request.json();

        if (!email || !otp) {
            return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 });
        }

        // 1. Fetch Student with OTP columns
        const { data: student, error } = await supabase
            .from("customers")
            .select("*")
            .eq("email", email)
            .single();

        if (error || !student) {
            return NextResponse.json({ error: "Invalid request" }, { status: 401 });
        }

        // 2. Verify OTP
        if (!student.otp_code || student.otp_code !== otp) {
            return NextResponse.json({ error: "Invalid OTP" }, { status: 401 });
        }

        // 3. Check Expiry
        if (new Date(student.otp_expires_at) < new Date()) {
            return NextResponse.json({ error: "OTP expired. Please request a new one." }, { status: 401 });
        }

        // 4. Success - Clear OTP (Prevent Replay)
        await supabase
            .from("customers")
            .update({
                otp_code: null,
                otp_expires_at: null,
                updated_at: new Date().toISOString()
            })
            .eq("id", student.id);

        // 5. Return Student Session Data 
        // (Similar to standard login response)
        const { data: prediction } = await supabase
            .from("churn_predictions")
            .select("risk_score, risk_level")
            .eq("customer_id", student.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        return NextResponse.json({
            success: true,
            student: {
                id: student.id,
                name: student.name,
                email: student.email,
                company: student.company,
                dashboard_user_id: student.user_id
            },
            risk: prediction || { risk_score: 0, risk_level: "low" }
        });

    } catch (error: any) {
        console.error("OTP Verify Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
