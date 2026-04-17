export const SUBJECTS = [
    {
        id: "retail-analytics",
        title: "Retail Behavioral Analytics",
        description: "Predicting customer churn in high-volume retail environments like DMart.",
        image: "https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?w=800&q=80",
        progress: 45,
        concepts: [
            {
                id: "ra-1",
                title: "Identifying Cart Abandonment Triggers",
                type: "video",
                duration: 15,
                lessonTitle: "Why Customers Leave Items",
                content: "Learn how to spot price-sensitivity vs. checkout-friction in real-time retail data.",
                quiz: [
                    {
                        id: 1,
                        text: "A customer adds 10 items but leaves them at the billing counter. What is the most likely 'Churn Guard' prediction?",
                        options: ["Forgot wallet", "Long queue frustration", "Expensive items", "Store closing"],
                        correctAnswer: 1
                    }
                ],
                logicTestData: {
                    title: "DMart Abandonment Sequence",
                    description: "Order the events that lead to a typical 'billing counter' churn incident.",
                    snippets: [
                        { id: "s1", code: "Customer enters billing queue with full cart", language: "text" },
                        { id: "s2", code: "Wait time exceeds 8 minutes", language: "text" },
                        { id: "s3", code: "Customer starts checking phone / looking at exit", language: "text" },
                        { id: "s4", code: "Customer leaves cart and exits store", language: "text" }
                    ],
                    correctOrder: ["s1", "s2", "s3", "s4"]
                }
            },
            { id: "ra-2", title: "Predictive Pricing Strategies", type: "lab", duration: 45 },
            { id: "ra-3", title: "Checkout Optimization", type: "video", duration: 30 }
        ]
    },
    {
        id: "customer-loyalty",
        title: "Customer Retention Engineering",
        description: "Technical strategies to keep DMart shoppers returning using data-driven insights.",
        image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80",
        progress: 12,
        concepts: [
            { id: "cl-1", title: "Personalized Discount Logic", type: "video", duration: 20 },
            { id: "cl-2", title: "Loyalty Program API Design", type: "lab", duration: 60 }
        ]
    }
];
