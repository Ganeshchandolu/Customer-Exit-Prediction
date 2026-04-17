"use client";

import React, { useState, useEffect, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { Activity, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

function VerifyContent() {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        const emailParam = searchParams.get("email");
        if (emailParam) {
            setEmail(emailParam);
        }
    }, [searchParams]);

    const [timeLeft, setTimeLeft] = useState(60);
    const [canResend, setCanResend] = useState(false);

    useEffect(() => {
        if (timeLeft > 0) {
            const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timerId);
        } else {
            setCanResend(true);
        }
    }, [timeLeft]);

    const handleResend = async () => {
        if (!canResend) return;

        const supabase = createClient();
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: { shouldCreateUser: false },
            });

            if (error) throw error;

            setTimeLeft(60);
            setCanResend(false);
            // Optional: Show a success message
        } catch (error: any) {
            setError(error.message || "Failed to resend code");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 6) {
            setError("Please enter a valid code");
            return;
        }

        const supabase = createClient();
        setIsLoading(true);
        setError(null);

        try {
            const { error } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: "email",
            });

            if (error) throw error;

            const next = searchParams.get("next") || "/dashboard";
            router.push(next);
            router.refresh();
        } catch (error: any) {
            setError(error.message || "Invalid code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl">Enter Verification Code</CardTitle>
                <CardDescription>
                    Enter the verification code sent to <span className="font-medium text-foreground">{email}</span>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleVerify}>
                    <div className="flex flex-col gap-5">
                        <div className="flex justify-center py-4">
                            <InputOTP
                                maxLength={6}
                                value={otp}
                                onChange={(value) => setOtp(value)}
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} />
                                    <InputOTPSlot index={1} />
                                    <InputOTPSlot index={2} />
                                    <InputOTPSlot index={3} />
                                    <InputOTPSlot index={4} />
                                    <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>

                        {error && (
                            <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md text-center">
                                {error}
                            </p>
                        )}

                        <Button
                            type="submit"
                            className="w-full h-11"
                            disabled={isLoading || otp.length < 6}
                        >
                            {isLoading ? "Verifying..." : "Verify"}
                            <ShieldCheck className="ml-2 h-4 w-4" />
                        </Button>

                        <div className="text-center text-sm space-y-2">
                            <div className="text-muted-foreground">
                                {canResend ? (
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        className="text-primary hover:underline underline-offset-4"
                                        disabled={isLoading}
                                    >
                                        Resend Code
                                    </button>
                                ) : (
                                    <span>Resend code in {timeLeft}s</span>
                                )}
                            </div>
                            <div>
                                <Link
                                    href={`/auth/login-otp`}
                                    className="text-primary hover:underline underline-offset-4"
                                >
                                    Change email
                                </Link>
                            </div>
                        </div>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

export default function VerifyPage() {
    return (
        <div className="flex min-h-svh w-full">
            {/* Left side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between">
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
                        Verify Identity
                    </h1>
                    <p className="text-primary-foreground/80 text-lg max-w-md">
                        Securely verify your account to access your dashboard.
                    </p>
                </div>
                <p className="text-primary-foreground/60 text-sm">
                    Trusted by 500+ businesses worldwide
                </p>
            </div>

            {/* Right side - Form */}
            <div className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-10">
                <div className="w-full max-w-md">
                    <Suspense fallback={<div>Loading...</div>}>
                        <VerifyContent />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}
