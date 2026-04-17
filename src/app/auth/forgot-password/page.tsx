"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";
import Link from "next/link";
import { Activity, ArrowLeft, Mail } from "lucide-react";
import { SimpleCaptcha } from "@/components/ui/simple-captcha";

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isCaptchaValid, setIsCaptchaValid] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!isCaptchaValid) {
            setError("Please complete the CAPTCHA correctly");
            return;
        }

        setIsLoading(true);
        setError(null);
        setMessage(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const supabase = createClient();

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                shouldCreateUser: false,
            },
        });

        if (error) {
            setError(error.message);
        } else {
            // Redirect to verify page with email and next URL
            router.push(`/auth/verify?email=${encodeURIComponent(email)}&next=/auth/update-password`);
        }
        setIsLoading(false);
    };

    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2 self-center font-medium">
                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                            <Activity className="size-4" />
                        </div>
                        ChurnGuard
                    </div>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Reset Password</CardTitle>
                            <CardDescription>
                                Enter your email to receive a verification code
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {message ? (
                                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                                        <Mail className="h-6 w-6 text-green-600" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="font-medium">Check your email</h3>
                                        <p className="text-sm text-muted-foreground">{message}</p>
                                    </div>
                                    <Button asChild className="w-full" variant="outline">
                                        <Link href="/auth/login">
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            Back to Login
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="name@example.com"
                                            required
                                        />
                                    </div>

                                    <div className="flex justify-center my-2">
                                        <SimpleCaptcha onValidate={setIsCaptchaValid} />
                                    </div>

                                    {error && (
                                        <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                                            {error}
                                        </p>
                                    )}
                                    <Button type="submit" className="w-full" disabled={isLoading || !isCaptchaValid}>
                                        {isLoading ? "Sending code..." : "Send Code"}
                                    </Button>
                                    <Button asChild variant="link" className="w-full">
                                        <Link href="/auth/login">Back to Login</Link>
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
