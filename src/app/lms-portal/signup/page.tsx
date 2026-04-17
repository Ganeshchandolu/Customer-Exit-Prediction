"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GraduationCap, Info, Mail, Lock, User, ShieldCheck, ArrowRight } from "lucide-react"
import { SimpleCaptcha } from "@/components/ui/simple-captcha"
import { motion, AnimatePresence } from "framer-motion"

export default function LMSSignup() {
    const router = useRouter()
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        dashboard_user_id: ""
    })
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isCaptchaValid, setIsCaptchaValid] = useState(false)

    // Auto-fill School ID from URL or Storage
    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const urlId = params.get("school_id")
        const storedId = localStorage.getItem("last_school_id")

        if (urlId) {
            setFormData(prev => ({ ...prev, dashboard_user_id: urlId }))
        } else if (storedId) {
            setFormData(prev => ({ ...prev, dashboard_user_id: storedId }))
        }
    }, [])

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!isCaptchaValid) {
            setError("Please complete the CAPTCHA correctly.")
            return
        }

        setIsLoading(true)
        setError("")

        // Validate UUID format
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        if (!uuidRegex.test(formData.dashboard_user_id)) {
            setError("Invalid School ID format. This must be a valid UUID from your Admin Dashboard.")
            setIsLoading(false)
            return
        }

        try {
            // Remember School ID for next time
            if (formData.dashboard_user_id) {
                localStorage.setItem("last_school_id", formData.dashboard_user_id)
            }

            const res = await fetch("/api/analytics/student", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "Failed to create account")
            }

            // Save session
            const student = {
                id: data.student.id,
                name: data.student.name,
                email: data.student.email,
                dashboard_user_id: data.student.dashboard_user_id,
                loginTime: new Date().toISOString()
            }
            localStorage.setItem("lms_student", JSON.stringify(student))

            router.push("/lms-portal/dashboard")

        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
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
                        ADAPTIVE LEARNING ENGINE
                    </div>
                    <h1 className="text-5xl font-extrabold mb-6 leading-tight text-white tracking-tight">
                        Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Churn</span> Analytics.
                    </h1>
                    <p className="text-indigo-100/80 text-lg leading-relaxed mb-8">
                        Join the next generation of data analysts. Train on real-world scenarios and learn to predict customer behavior before it happens.
                    </p>

                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="h-12 w-12 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                                <ShieldCheck className="h-6 w-6 text-indigo-300" />
                            </div>
                            <div>
                                <h3 className="text-white font-bold">Risk Simulation Ready</h3>
                                <p className="text-indigo-300/60 text-sm">Interactive customer journey puzzles included.</p>
                            </div>
                        </div>
                        <div className="flex -space-x-2">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <img key={i} src={`https://i.pravatar.cc/100?u=${i + 10}`} className="h-8 w-8 rounded-full border-2 border-slate-900" alt="user" />
                            ))}
                            <div className="h-8 px-3 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center border-2 border-slate-900">
                                +1.2k today
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-indigo-300 flex items-center gap-4">
                    <span>© 2024 ChurnGuard Inc.</span>
                    <span className="h-1 w-1 bg-indigo-300/30 rounded-full"></span>
                    <Link href="#" className="hover:text-white transition-colors">Course Catalog</Link>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex items-center justify-center p-8 bg-[#fdfdff]">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Student Account</h2>
                        <p className="text-slate-500">Join the behavioral analysis classroom</p>
                    </div>

                    <Card className="border-0 shadow-2xl shadow-indigo-500/10 rounded-3xl overflow-hidden ring-1 ring-slate-200/50">
                        <CardContent className="p-8">
                            <form onSubmit={handleSignup} className="space-y-4">
                                <AnimatePresence mode="wait">
                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="bg-red-50 text-red-600 text-sm p-4 rounded-2xl flex items-center gap-3 border border-red-100"
                                        >
                                            <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
                                            <span className="font-medium">{error}</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="text-slate-700 font-semibold ml-1">Full Name</Label>
                                        <div className="relative group">
                                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500" />
                                            <Input
                                                id="name"
                                                placeholder="John Smith"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-slate-700 font-semibold ml-1">Email Address</Label>
                                        <div className="relative group">
                                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500" />
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="name@dmart.com"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password" title="password" className="text-slate-700 font-semibold ml-1">Password</Label>
                                        <div className="relative group">
                                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500" />
                                            <Input
                                                id="password"
                                                type="password"
                                                placeholder="••••••••"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                className="h-12 pl-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="school_id" className="text-slate-700 font-semibold ml-1 flex items-center justify-between">
                                            School ID (Admin User ID)
                                            <div className="group relative">
                                                <Info className="h-4 w-4 text-slate-400 cursor-help" />
                                                <div className="invisible group-hover:visible absolute left-full ml-2 w-64 p-3 bg-slate-900 text-white text-[10px] rounded-xl z-50 shadow-xl border border-white/10 leading-relaxed">
                                                    This links your learning data to your company's Churn Guard instance. Find this in the "Settings" of the Admin Dashboard.
                                                </div>
                                            </div>
                                        </Label>
                                        <Input
                                            id="school_id"
                                            placeholder="550e8400-e29b-..."
                                            value={formData.dashboard_user_id}
                                            onChange={(e) => setFormData({ ...formData, dashboard_user_id: e.target.value })}
                                            className="h-12 font-mono text-xs rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-center p-3 rounded-2xl bg-slate-50/50 border border-slate-100 ring-1 ring-black/5 mt-2">
                                    <SimpleCaptcha onValidate={setIsCaptchaValid} />
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-600/20 active:scale-[0.98] transition-all disabled:opacity-70 mt-2"
                                    disabled={isLoading || !isCaptchaValid}
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            <span>Creating Account...</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <span>Sign Up Now</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                        <CardFooter className="justify-center border-t border-slate-50 bg-slate-50/50 p-6">
                            <p className="text-sm text-slate-500 font-medium">
                                Already have a student account? <Link href="/lms-portal/login" className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors ml-1">Log In</Link>
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}
