/**
 * LMS Churn Prediction Tracker
 * Add this script to your Learning Management System (LMS) pages.
 * 
 * Usage:
 * 1. Initialize with your API Endpoint and Dashboard User ID.
 * 2. call trackStudent() when a student performs an action or consistently.
 */

window.LMSAnalytics = {
    config: {
        endpoint: "/api/analytics/collect",
        userId: "",
        student: null, // Store student info for auto-tracking
        heartbeatInterval: null
    },

    init: function (studentOrUserId, endpointUrl) {
        // Handle both old (userId string) and new (student object) signatures
        if (typeof studentOrUserId === 'object') {
            this.config.student = studentOrUserId;
            this.config.userId = studentOrUserId.dashboard_user_id;
        } else {
            this.config.userId = studentOrUserId;
        }

        if (endpointUrl) this.config.endpoint = endpointUrl;
        console.log("LMS Analytics Initialized for:", this.config.userId);

        this.setupDetectors();
        this.startHeartbeat();
    },

    // Session State
    session: {
        startTime: Date.now(),
        clicks: [],
        rageClicks: 0,
        tabSwitches: 0,
        errors: 0
    },

    setupDetectors: function () {
        // 1. Rage Click Detector
        document.addEventListener('click', (e) => {
            const now = Date.now();
            this.session.clicks.push({ x: e.clientX, y: e.clientY, time: now });

            // Keep only clicks from last 1 second
            this.session.clicks = this.session.clicks.filter(c => now - c.time < 1000);

            // Check if 3+ clicks happened nearby
            if (this.session.clicks.length >= 3) {
                // Check if they are close to each other
                const lastClick = this.session.clicks[this.session.clicks.length - 1];
                const recentClicks = this.session.clicks.filter(c =>
                    Math.abs(c.x - lastClick.x) < 50 && Math.abs(c.y - lastClick.y) < 50
                );

                if (recentClicks.length >= 3) {
                    console.log("😡 Rage Click Detected!");
                    this.session.rageClicks++;
                    this.session.clicks = [];
                }
            }
        });

        // 2. Tab Switch/Focus Loss Detector
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === 'hidden') {
                console.log("👀 Focus Lost (Tab Switch)");
                this.session.tabSwitches++;
            }
        });
    },

    startHeartbeat: function () {
        if (this.config.heartbeatInterval) clearInterval(this.config.heartbeatInterval);

        // Auto-send data every 10 seconds
        this.config.heartbeatInterval = setInterval(() => {
            if (this.config.student) {
                console.log("💓 Sending Heartbeat Analytics...");
                this.track(this.config.student);
            }
        }, 60000); // Every 60 seconds (production-friendly)
    },

    track: async function (studentData) {
        // Use stored student data if not provided (for heartbeat)
        const student = studentData || this.config.student;

        if (!this.config.userId || !student) {
            console.error("LMS Analytics Error: User ID is required. Call init() first.");
            return;
        }

        // Calculate session duration in minutes
        const durationMinutes = (Date.now() - this.session.startTime) / 60000;

        const payload = {
            dashboard_user_id: this.config.userId,
            student_id: student.id,
            name: student.name,
            email: student.email,
            behavior: {
                sessions_count: student.sessions || 1,
                total_page_views: (student.pageViews || 1),
                avg_session_duration: durationMinutes,
                last_activity_days: student.daysSinceActive || 0,
                feature_adoption_rate: student.completionPercentage || 0,
                error_count: (student.errors || 0) + this.session.errors,
                support_tickets: student.tickets || 0,
                retry_count: student.retries || 0,

                // Frustration signals
                frustration_score: this.session.rageClicks * 10,
                focus_score: Math.max(0, 100 - (this.session.tabSwitches * 5))
            }
        };

        try {
            const response = await fetch(this.config.endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            // Optional: Broadcast event for UI to pick up
            // const event = new CustomEvent('lms-risk-update', { detail: result });
            // window.dispatchEvent(event);

            console.log("Analytics Sent. Risk Level:", result.risk_level);
            return result;
        } catch (e) {
            console.error("Failed to send analytics:", e);
        }
    },

    trackQuiz: async function (studentData, quizData) {
        if (!this.config.userId) return;

        let errors = quizData.passed ? 0 : 1;
        let adoption = quizData.passed ? 5 : 0;

        const payload = {
            dashboard_user_id: this.config.userId,
            student_id: studentData.id,
            name: studentData.name,
            email: studentData.email,
            behavior: {
                error_count: errors,
                feature_adoption_rate: adoption,
                retry_count: quizData.retries || 0
            }
        };

        try {
            await fetch(this.config.endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            console.log("Quiz result sent:", quizData.passed ? "Passed" : "Failed");
        } catch (e) {
            console.error(e);
        }
    },

    trackSupportTicket: async function (studentData, message) {
        if (!this.config.userId) return;

        const payload = {
            dashboard_user_id: this.config.userId,
            student_id: studentData.id,
            name: studentData.name,
            email: studentData.email,
            behavior: {
                support_tickets: 1
            }
        };

        try {
            await fetch(this.config.endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            console.log("Support ticket tracked");
        } catch (e) {
            console.error(e);
        }
    }
};
