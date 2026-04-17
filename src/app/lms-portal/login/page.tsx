"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GraduationCap, Mail, Lock, ShieldCheck } from "lucide-react"
import { SimpleCaptcha } from "@/components/ui/simple-captcha"

export default function LMSLogin() {
    const router = useRouter()
    const [loginMethod, setLoginMethod] = useState<"password" | "otp">("otp")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [otp, setOtp] = useState("")
    const [isOtpSent, setIsOtpSent] = useState(false)
    const [error, setError] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isCaptchaValid, setIsCaptchaValid] = useState(false)

    // Simulation: Check if already "logged in"
    useEffect(() => {
        const student = localStorage.getItem("lms_student")
        if (student) {
            router.push("/lms-portal/dashboard")
        }
    }, [router])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!isCaptchaValid) {
            setError("Please complete the CAPTCHA correctly.")
            return
        }

        setIsLoading(true)
        setError("")
        setSuccessMessage("")

        try {
            if (loginMethod === "password") {
                const res = await fetch(`/api/analytics/student?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`)
                const data = await res.json()

                if (!res.ok) throw new Error(data.error || "Login failed");

                saveSession(data.student);
            } else {
                if (!isOtpSent) {
                    const res = await fetch("/api/analytics/student/otp/send", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email })
                    })
                    const data = await res.json()

                    if (!res.ok) throw new Error(data.error || "Failed to send OTP");

                    setIsOtpSent(true)
                    setSuccessMessage(`OTP sent to ${email}. (Check console if localhost)`)
                } else {
                    const res = await fetch("/api/analytics/student/otp/verify", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email, otp })
                    })
                    const data = await res.json()

                    if (!res.ok) throw new Error(data.error || "Invalid OTP");

                    saveSession(data.student);
                }
            }
        } catch (err: any) {
            console.error(err)
            setError(err.message || "An unexpected error occurred")
        } finally {
            setIsLoading(false)
        }
    }

    const saveSession = (student: any) => {
        const sessionData = {
            ...student,
            loginTime: new Date().toISOString()
        }
        localStorage.setItem("lms_student", JSON.stringify(sessionData))
        router.push("/lms-portal/dashboard")
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left Side - Hero with Video Background */}
            <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-slate-900">
                <div className="absolute inset-0 bg-slate-100 z-0"></div>

                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/80 via-transparent to-purple-900/40 z-0"></div>

                <div className="relative z-10 flex items-center gap-2 text-2xl font-bold text-white">
                    <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
                        <GraduationCap className="h-8 w-8 text-indigo-300" />
                    </div>
                    <span>ChurnGuard</span>
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6 backdrop-blur-md">
                        <ShieldCheck className="h-3 w-3" />
                        SECURE LEARNING PLATFORM
                    </div>
                    <h1 className="text-5xl font-extrabold mb-6 leading-tight text-white tracking-tight">
                        Predict Customer <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Churn</span> Effortlessly.
                    </h1>
                    <p className="text-indigo-100/80 text-lg leading-relaxed mb-8">
                        Join our elite ecosystem of practitioners and researchers. Access world-class courses designed for the next generation of industry leaders.
                    </p>

                    <div className="flex items-center gap-6">
                        <div className="text-sm">
                            <p className="font-bold text-white">Join 500+ Businesses</p>
                            <p className="text-indigo-300/80">Leading customer retention</p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-indigo-300 flex items-center gap-4">
                    <span>© 2024 ChurnGuard Inc.</span>
                    <span className="h-1 w-1 bg-indigo-300/30 rounded-full"></span>
                    <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex items-center justify-center p-8 bg-[#fdfdff]">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h2>
                        <p className="text-slate-500">Sign in to access your dashboard and lessons</p>
                    </div>

                    <Card className="border-0 shadow-2xl shadow-indigo-500/10 rounded-3xl overflow-hidden ring-1 ring-slate-200/50">
                        <CardHeader className="p-0">
                            <div className="flex p-2 bg-slate-50/50 border-b gap-1">
                                <button
                                    className={`flex-1 py-3 text-sm font-semibold rounded-2xl transition-all duration-300 ${loginMethod === 'otp' ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'}`}
                                    onClick={() => { setLoginMethod('otp'); setError(""); }}
                                >
                                    OTP Login
                                </button>
                                <button
                                    className={`flex-1 py-3 text-sm font-semibold rounded-2xl transition-all duration-300 ${loginMethod === 'password' ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-black/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100/50'}`}
                                    onClick={() => { setLoginMethod('password'); setError(""); }}
                                >
                                    Password
                                </button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8">
                            <form onSubmit={handleLogin} className="space-y-5">
                                {error && (
                                    <div className="animate-in fade-in slide-in-from-top-2 duration-300 bg-red-50 text-red-600 text-sm p-4 rounded-2xl flex items-center gap-3 border border-red-100">
                                        <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
                                        {error}
                                    </div>
                                )}
                                {successMessage && (
                                    <div className="animate-in fade-in slide-in-from-top-2 duration-300 bg-emerald-50 text-emerald-600 text-sm p-4 rounded-2xl flex items-center gap-3 border border-emerald-100">
                                        <div className="h-2 w-2 rounded-full bg-emerald-600"></div>
                                        {successMessage}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-slate-700 font-semibold ml-1">Email Address</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="name@university.edu"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                            required
                                            disabled={isOtpSent && loginMethod === 'otp'}
                                        />
                                    </div>
                                </div>

                                {loginMethod === "password" && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between ml-1">
                                            <Label htmlFor="password" title="password" className="text-slate-700 font-semibold">Password</Label>
                                            <Link href="/lms-portal/forgot-password" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                                                Forgot password?
                                            </Link>
                                        </div>
                                        <div className="relative group">
                                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-indigo-500" />
                                            <Input
                                                id="password"
                                                type="password"
                                                placeholder="••••••••"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                required
                                            />
                                        </div>
                                    </div>
                                )}

                                {loginMethod === "otp" && isOtpSent && (
                                    <div className="space-y-3 py-2 animate-in fade-in zoom-in-95 duration-500">
                                        <Label htmlFor="otp" className="text-slate-700 font-semibold ml-1">Verification Code</Label>
                                        <Input
                                            id="otp"
                                            placeholder="000000"
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value)}
                                            className="h-14 text-center tracking-[1em] text-2xl font-black rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all text-indigo-600"
                                            required
                                            maxLength={6}
                                        />
                                        <p className="text-[10px] text-slate-400 text-center font-medium">
                                            ENTER THE 6-DIGIT CODE SENT TO YOUR INBOX
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-center p-2 rounded-2xl bg-slate-50/50 border border-slate-100">
                                    <SimpleCaptcha onValidate={setIsCaptchaValid} />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:opacity-70"
                                    disabled={isLoading || (!isCaptchaValid && !isOtpSent && loginMethod === 'otp' ? false : !isCaptchaValid)}
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            <span>Processing...</span>
                                        </div>
                                    ) : (
                                        loginMethod === "password" ? "Sign In to Classroom" :
                                            isOtpSent ? "Verify & Continue" : "Send Access Code"
                                    )}
                                </Button>

                                {isOtpSent && loginMethod === 'otp' && (
                                    <button
                                        type="button"
                                        className="w-full text-slate-400 text-xs font-semibold hover:text-slate-600 transition-colors py-1"
                                        onClick={() => { setIsOtpSent(false); setOtp(""); }}
                                    >
                                        Use a different email address
                                    </button>
                                )}
                            </form>
                        </CardContent>
                        <CardFooter className="justify-center border-t border-slate-50 bg-slate-50/50 p-6">
                            <p className="text-sm text-slate-500 font-medium">
                                Joining us today? <Link href="/lms-portal/signup" className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors ml-1">Create Student Account</Link>
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </div>

            <style jsx global>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    )
}
