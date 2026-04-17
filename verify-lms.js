// using native fetch (Node 18+)

// This script simulates the LMS sending data to your local API
// Run this with "node verify-lms.js"

// CONFIGURATION
const API_URL = "http://localhost:3000/api/analytics/collect";
const USER_ID = "86b316df-a064-4e51-b1fd-d67ca1e1e521"; // REPLACE THIS WITH A REAL USER ID FROM YOUR DB

const simulatedStudent = {
    student_id: "student_" + Math.floor(Math.random() * 1000),
    name: "Test Student " + Math.floor(Math.random() * 100),
    email: `student${Math.floor(Math.random() * 1000)}@test-lms.com`,
    dashboard_user_id: USER_ID,
    behavior: {
        sessions_count: 2,
        total_page_views: 10,
        avg_session_duration: 1, // Low duration -> High Risk
        retry_count: 5,         // High errors -> High Risk
        error_count: 3,
        support_tickets: 1,
        feature_adoption_rate: 10, // Low adoption -> High Risk
        days_since_last_activity: 15, // Inactive -> High Risk
        login_frequency: 1,
        bounce_rate: 80
    }
};

async function testIntegration() {
    console.log("Sending simulated data to:", API_URL);
    console.log("Payload:", JSON.stringify(simulatedStudent, null, 2));

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(simulatedStudent)
        });

        const data = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", data);

        if (response.ok) {
            console.log("✅ SUCCESS! The data was accepted.");
            console.log("Calculated Risk Score:", data.risk_score);
            console.log("Calculated Risk Level:", data.risk_level);
        } else {
            console.log("❌ FAILED. Server error.");
            console.log("Error Details:", JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error("❌ ERROR:", error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log("Hint: Is your Next.js server running on port 3000?");
        }
    }
}

testIntegration();
