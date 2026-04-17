import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mail";

// Initialize Supabase Admin Client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 });
        }

        // 1. Check if student exists
        const { data: student, error } = await supabase
            .from("customers")
            .select("id, name")
            .eq("email", email)
            .single();

        if (error || !student) {
            // Security: Don't reveal if email exists, but for this demo we can return 404
            return NextResponse.json({ error: "Student not found" }, { status: 404 });
        }

        // 2. Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

        // 3. Save to Database
        const { error: updateError } = await supabase
            .from("customers")
            .update({
                otp_code: otp,
                otp_expires_at: expiresAt
            })
            .eq("id", student.id);

        if (updateError) {
            console.error("DB Error:", updateError);
            // Check for missing column error (Postgres code 42703) or generic
            if (updateError.code === '42703' || updateError.message?.includes('column')) {
                return NextResponse.json({ error: "Database needs update: Please run the SQL script." }, { status: 500 });
            }
            return NextResponse.json({ error: "Failed to generate OTP" }, { status: 500 });
        }

        // 4. Send Email via Nodemailer
        const emailSent = await sendEmail(
            email,
            "Your EduStream Login Code",
            `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Welcome back to EduStream!</h2>
                <p>Use the code below to log in to your account:</p>
                <div style="background: #f4f4f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4f46e5;">${otp}</span>
                </div>
                <p>This code will expire in 10 minutes.</p>
                <p style="color: #71717a; font-size: 12px; margin-top: 30px;">If you didn't request this code, you can safely ignore this email.</p>
            </div>`
        );

        // Fallback for dev/demo if email fails (or env vars missing)
        console.log("==========================================");
        console.log(`🔐 OTP Generated for ${email}: [ ${otp} ]`);
        console.log("==========================================");

        return NextResponse.json({
            success: true,
            message: emailSent ? "OTP sent to email" : "OTP generated (Check console)"
        });

    } catch (error: any) {
        console.error("OTP Send Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
