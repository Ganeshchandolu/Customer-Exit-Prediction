import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Initialize Supabase Admin Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
    try {
        const { email, otp, newPassword } = await request.json();

        if (!email || !otp || !newPassword) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        // 1. Fetch Student
        const { data: student, error } = await supabase
            .from("customers")
            .select("*")
            .eq("email", email)
            .single();

        if (error || !student) {
            return NextResponse.json({ error: "Invalid request" }, { status: 400 });
        }

        // 2. Verify OTP
        if (!student.otp_code || student.otp_code !== otp) {
            return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
        }

        // 3. Check Expiry
        if (new Date(student.otp_expires_at) < new Date()) {
            return NextResponse.json({ error: "OTP expired. Please request a new one." }, { status: 400 });
        }

        // 4. Update Password & Clear OTP
        const { error: updateError } = await supabase
            .from("customers")
            .update({
                password: newPassword, // Note: In production, hash this!
                otp_code: null,
                otp_expires_at: null,
                updated_at: new Date().toISOString()
            })
            .eq("id", student.id);

        if (updateError) {
            throw updateError;
        }

        return NextResponse.json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error: any) {
        console.error("Password Reset Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
