import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Initialize Supabase Client (Service Role for admin operations)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const email = searchParams.get("email");
        const password = searchParams.get("password");

        if (!email || !password) {
            return NextResponse.json({ error: "Email and Password are required" }, { status: 400 });
        }

        // Check if student exists
        const { data: student, error } = await supabase
            .from("customers")
            .select("*")
            .eq("email", email)
            .single();

        if (error || !student) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        // Verify Password (Simple comparison for demo, use hashing in prod)
        if (student.password !== password) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        // Get latest prediction if available
        const { data: prediction } = await supabase
            .from("churn_predictions")
            .select("risk_score, risk_level")
            .eq("customer_id", student.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        return NextResponse.json({
            student: {
                id: student.id,
                name: student.name,
                email: student.email,
                company: student.company,
                // Return the dashboard_user_id (admin) to link tracking correctly
                dashboard_user_id: student.user_id
            },
            risk: prediction || { risk_score: 0, risk_level: "low" } // Default if no prediction yet
        });

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json({ error: error.message || "An unexpected error occurred" }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password, dashboard_user_id } = body;

        if (!name || !email || !password || !dashboard_user_id) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Check if already exists
        const { data: existing } = await supabase
            .from("customers")
            .select("id")
            .eq("email", email)
            .single();

        if (existing) {
            return NextResponse.json({ error: "Student already exists with this email" }, { status: 409 });
        }

        // Create new student
        const { data: newStudent, error } = await supabase
            .from("customers")
            .insert({
                email,
                name,
                password, // Store password
                company: "LMS Student",
                user_id: dashboard_user_id,
                status: "active"
                // created_at is automatic
            })
            .select()
            .single();

        if (error) {
            console.error("Create Error:", error);
            return NextResponse.json({ error: error.message || "Failed to create account" }, { status: 500 });
        }

        // CRITICAL FIX: Create Initial Prediction (0% Risk)
        // This ensures the student appears in the dashboard immediately with a score.
        const { error: predictionError } = await supabase
            .from("churn_predictions")
            .insert({
                customer_id: newStudent.id,
                user_id: dashboard_user_id,
                risk_score: 0,
                risk_level: "low",
                primary_factors: ["New Student"],
                recommended_actions: [{ "action": "Send Welcome Email", "priority": "medium" }]
            });

        if (predictionError) {
            console.error("Initial Prediction Error:", predictionError);
        }

        return NextResponse.json({
            success: true,
            student: {
                id: newStudent.id,
                name: newStudent.name,
                email: newStudent.email,
                dashboard_user_id: dashboard_user_id
            }
        });

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
