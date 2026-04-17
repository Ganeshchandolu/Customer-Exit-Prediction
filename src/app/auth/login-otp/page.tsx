"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Mail, ArrowLeft } from "lucide-react";
import { MovingBackground } from "@/components/ui/moving-background";

export default function LoginOtpPage() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        const supabase = createClient();
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    shouldCreateUser: true, // Auto-signup user if they don't exist
                },
            });

            if (error) throw error;

            // Redirect to verification page with email as query param
            router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
        } catch (error: any) {
            setError(error.message || "An error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-svh w-full">
            {/* Left side - Branding */}
            {/* Left side - Branding */}
            <div className="hidden lg:block lg:w-1/2">
                <MovingBackground>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/20">
                            <Activity className="h-6 w-6 text-primary-foreground" />
                        </div>
                        <span className="text-xl font-semibold text-primary-foreground">
                            ChurnGuard
                        </span>
                    </div>
                    <div className="space-y-6">
                        <h1 className="text-4xl font-bold text-primary-foreground leading-tight">
                            Passwordless Login <br />
                            Secure & Simple.
                        </h1>
                        <p className="text-primary-foreground/80 text-lg max-w-md">
                            Enter your email to receive a one-time verification code. No need to remember passwords.
                        </p>
                    </div>
                    <p className="text-primary-foreground/60 text-sm">
                        Trusted by 500+ businesses worldwide
                    </p>
                </MovingBackground>
            </div>

            {/* Right side - Form */}
            <div className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-10">
                <div className="w-full max-w-md">
                    <div className="flex flex-col gap-6">
                        <Link
                            href="/auth/login"
                            className="group flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-2"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                            Back to Password Login
                        </Link>

                        <Card className="border-0 shadow-lg">
                            <CardHeader className="space-y-1">
                                <CardTitle className="text-2xl">Log in with Code</CardTitle>
                                <CardDescription>
                                    We'll send a verification code to your email
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSendCode}>
                                    <div className="flex flex-col gap-5">
                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="you@company.com"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="h-11"
                                            />
                                        </div>
                                        {error && (
                                            <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                                                {error}
                                            </p>
                                        )}
                                        <Button
                                            type="submit"
                                            className="w-full h-11"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? "Sending Code..." : "Send Login Code"}
                                            <Mail className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
