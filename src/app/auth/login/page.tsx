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
import { Activity, Mail } from "lucide-react";
import { SimpleCaptcha } from "@/components/ui/simple-captcha";


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCaptchaValid) {
      setError("Please complete the CAPTCHA correctly");
      return;
    }

    setIsLoading(true);
    setError(null);
    const supabase = createClient();
    console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log("Supabase Key starts with:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 10));

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      router.push("/dashboard");
      router.refresh();
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  // ... (rest of wrapper code remains same until Captcha section)

  <div className="flex justify-center my-2">
    <SimpleCaptcha onValidate={setIsCaptchaValid} />
  </div>

  {
    error && (
      <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
        {error}
      </p>
    )
  }

  <Button
    type="submit"
    className="w-full h-11"
    disabled={isLoading || !isCaptchaValid}
  >
    {isLoading ? "Signing in..." : "Sign in"}
  </Button>

  return (
    <div className="flex min-h-svh w-full">
      {/* Left side - Branding */}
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
          <h1 className="text-4xl font-bold text-primary-foreground leading-tight text-balance">
            Predict Customer Exit. <br />
            Improve Retention.
          </h1>
          <p className="text-primary-foreground/80 text-lg max-w-md leading-relaxed">
            Leverage AI-powered analytics to identify at-risk customers before
            they churn and take proactive retention actions.
          </p>
        </div>

        <p className="text-primary-foreground/60 text-sm">
          Trusted by 500+ businesses worldwide
        </p>
      </div>

      {/* Right side - Login Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <div className="flex flex-col gap-6">
            {/* Mobile logo */}
            <div className="flex lg:hidden items-center gap-3 justify-center mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Activity className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold">ChurnGuard</span>
            </div>

            <Card className="border-0 shadow-lg">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl">Welcome back</CardTitle>
                <CardDescription>
                  Sign in to your account to continue
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin}>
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
                    <div className="grid gap-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                        <Link
                          href="/auth/forgot-password"
                          className="text-sm text-primary font-medium hover:underline underline-offset-4"
                        >
                          Forgot password?
                        </Link>
                      </div>
                      <Input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11"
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

                    <Button
                      type="submit"
                      className="w-full h-11"
                      disabled={isLoading || !isCaptchaValid}
                    >
                      {isLoading ? "Signing in..." : "Sign in"}
                    </Button>

                    <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                      <span className="relative z-10 bg-background px-2 text-muted-foreground">
                        Or continue with
                      </span>
                    </div>
                    <Link href="/auth/login-otp">
                      <Button variant="outline" className="w-full h-11" type="button">
                        <Mail className="mr-2 h-4 w-4" />
                        Log in with Email Code
                      </Button>
                    </Link>
                  </div>
                  <div className="mt-6 text-center text-sm text-muted-foreground">
                    {"Don't have an account? "}
                    <Link
                      href="/auth/sign-up"
                      className="text-primary font-medium hover:underline underline-offset-4"
                    >
                      Create account
                    </Link>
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
