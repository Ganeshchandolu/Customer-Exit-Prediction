"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CheckCircle, GraduationCap } from "lucide-react"

export default function ForgotPassword() {
    const router = useRouter()
    const [step, setStep] = useState<1 | 2>(1) // 1: Email, 2: OTP & New Password
    const [email, setEmail] = useState("")
    const [otp, setOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")

    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    // Step 1: Send OTP
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")
        setSuccess("")

        try {
            const res = await fetch("/api/analytics/student/otp/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || "Failed to send OTP");

            setSuccess("OTP sent to your email. Please check your inbox.")
            setStep(2)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    // Step 2: Verify OTP & Reset Password
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        try {
            const res = await fetch("/api/analytics/student/password/reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, newPassword })
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || "Failed to reset password");

            setSuccess("Password updated successfully! Redirecting to login...")
            setTimeout(() => {
                router.push("/lms-portal/login")
            }, 2000)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left Side - Hero */}
            <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555421689-d68471e189f2?q=80&w=2670&auto=format&fit=crop')] bg-cover opacity-20"></div>
                <div className="relative z-10 flex items-center gap-2 text-2xl font-bold">
                    <GraduationCap className="h-8 w-8" />
                    EduStream
                </div>
                <div className="relative z-10 max-w-lg">
                    <h1 className="text-4xl font-bold mb-4">Account Recovery</h1>
                    <p className="text-slate-300 text-lg">Don't worry, it happens to the best of us. Let's get you back into your classroom.</p>
                </div>
                <div className="relative z-10 text-sm text-slate-400">
                    © 2024 EduStream Inc.
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex items-center justify-center p-8 bg-white">
                <Card className="w-full max-w-md border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold">Forgot Password?</CardTitle>
                        <CardDescription>
                            {step === 1
                                ? "Enter your email address and we'll send you a code to reset your password."
                                : "Enter the verification code sent to your email and choose a new password."}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4 flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-red-600 block"></span>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-green-50 text-green-600 text-sm p-3 rounded-md mb-4 flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" />
                                {success}
                            </div>
                        )}

                        {step === 1 ? (
                            <form onSubmit={handleSendOtp} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="h-11"
                                    />
                                </div>
                                <Button type="submit" className="w-full h-11 bg-indigo-600 hover:bg-indigo-700" disabled={isLoading}>
                                    {isLoading ? "Sending Code..." : "Send Verification Code"}
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleResetPassword} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" value={email} disabled className="bg-slate-50 text-slate-500" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="otp">Verification Code</Label>
                                    <Input
                                        id="otp"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        required
                                        className="h-11 text-center tracking-widest font-mono text-lg"
                                        maxLength={6}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="newPassword">New Password</Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        placeholder="Min. 8 characters"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        className="h-11"
                                        minLength={6}
                                    />
                                </div>
                                <Button type="submit" className="w-full h-11 bg-indigo-600 hover:bg-indigo-700" disabled={isLoading}>
                                    {isLoading ? "Updating Password..." : "Reset Password"}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter className="justify-center pt-2">
                        <Link href="/lms-portal/login" className="flex items-center text-sm text-slate-500 hover:text-slate-800 transition-colors">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Login
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
