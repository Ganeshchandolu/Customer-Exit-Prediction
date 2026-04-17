"use client";

import React from "react"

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
import { useState } from "react";
import { Activity, BarChart3, Users } from "lucide-react";

import { SimpleCaptcha } from "@/components/ui/simple-captcha";
import { MovingBackground } from "@/components/ui/moving-background";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCaptchaValid) {
      setError("Please complete the CAPTCHA correctly");
      return;
    }
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
            `${window.location.origin}/dashboard`,
          data: {
            full_name: fullName,
            company_name: companyName,
          },
        },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-svh w-full">
      {/* Left side - Branding */}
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
            <h1 className="text-4xl font-bold text-primary-foreground leading-tight text-balance">
              Start Protecting Your <br />
              Customer Base Today
            </h1>
            <p className="text-primary-foreground/80 text-lg max-w-md leading-relaxed">
              Join hundreds of businesses using ChurnGuard to identify at-risk
              customers and improve retention rates.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-3 text-primary-foreground/90">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/20">
                  <BarChart3 className="h-4 w-4" />
                </div>
                <span>Real-time churn prediction analytics</span>
              </div>
              <div className="flex items-center gap-3 text-primary-foreground/90">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/20">
                  <Users className="h-4 w-4" />
                </div>
                <span>Customer behavior tracking</span>
              </div>
            </div>
          </div>

          <p className="text-primary-foreground/60 text-sm">
            14-day free trial. No credit card required.
          </p>
        </MovingBackground>
      </div>

      {/* Right side - Sign Up Form */}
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
                <CardTitle className="text-2xl">Create your account</CardTitle>
                <CardDescription>
                  Get started with ChurnGuard in minutes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignUp}>
                  <div className="flex flex-col gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="John Doe"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        type="text"
                        placeholder="Acme Inc."
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Work Email</Label>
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
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="repeat-password">Confirm Password</Label>
                      <Input
                        id="repeat-password"
                        type="password"
                        required
                        value={repeatPassword}
                        onChange={(e) => setRepeatPassword(e.target.value)}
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
                      className="w-full h-11 mt-2"
                      disabled={isLoading || !isCaptchaValid}
                    >
                      {isLoading ? "Creating account..." : "Create account"}
                    </Button>
                  </div>
                  <div className="mt-6 text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                      href="/auth/login"
                      className="text-primary font-medium hover:underline underline-offset-4"
                    >
                      Sign in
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
