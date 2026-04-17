"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { SUBJECTS } from "@/lib/lms-data"
import { PlayCircle, LogOut, Heart } from "lucide-react"
import SupportModal from "@/components/lms/SupportModal"
import AchievementsRequest from "@/components/lms/Achievements"
import Script from "next/script"
import { motion } from "framer-motion"

export default function LMSDashboard() {
    const router = useRouter()
    const [student, setStudent] = useState<any>(null)
    const [healthScore, setHealthScore] = useState(100)

    useEffect(() => {
        const stored = localStorage.getItem("lms_student")
        if (!stored) {
            router.push("/lms-portal/login")
        } else {
            const parsedStudent = JSON.parse(stored)
            setStudent(parsedStudent)

            // Fetch latest risk status
            fetch(`/api/analytics/student?email=${encodeURIComponent(parsedStudent.email)}`)
                .then(res => res.json())
                .then(data => {
                    if (data.risk) {
                        // Health = 100 - Risk Score
                        setHealthScore(Math.max(0, 100 - data.risk.risk_score))
                    }
                })
                .catch(console.error)
        }
    }, [router])

    const initTracker = () => {
        if (window.LMSAnalytics && student) {
            // Pass the Admin ID (dashboard_user_id) to init
            window.LMSAnalytics.init(student.dashboard_user_id, window.location.origin + "/api/analytics/collect")

            // Track View
            window.LMSAnalytics.track({
                id: student.id,
                name: student.name,
                email: student.email,
                pageViews: 1,
                sessions: 1,
                completionPercentage: 0
            })
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("lms_student")
        router.push("/lms-portal/login")
    }

    const handleTicketSubmit = async (subject: string, message: string) => {
        // Log for simulation
        console.log("Support Ticket:", subject)

        if (window.LMSAnalytics && student) {
            window.LMSAnalytics.trackSupportTicket(student, message)
        }
    }

    if (!student) return null

    return (
        <div className="space-y-8">
            <Script
                src="/lms-tracker.js"
                strategy="afterInteractive"
                onLoad={initTracker}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-3xl border border-indigo-50 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl -z-10 -mr-32 -mt-32" />

                <div className="space-y-4">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                            Welcome back, <span className="text-indigo-600">{student.name.split(" ")[0]}</span>!
                        </h1>
                        <p className="text-slate-500 font-medium mt-1">Ready to continue your learning journey?</p>
                    </div>

                    <div className="flex items-center gap-4 bg-indigo-50/50 p-2 pr-6 rounded-2xl border border-indigo-100 w-fit backdrop-blur-sm">
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="bg-white p-2.5 rounded-xl shadow-sm"
                        >
                            <Heart className="h-6 w-6 text-red-500 fill-red-500" />
                        </motion.div>
                        <div>
                            <div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Student Health</div>
                            <div className="text-2xl font-black text-slate-900">{healthScore}%</div>
                        </div>
                        <div className="h-10 w-px bg-indigo-100 mx-2"></div>
                        <div className="text-xs text-slate-600 max-w-[180px] font-medium leading-tight">
                            {healthScore > 80 ? "You're crushing it! Keep the momentum going." : "Feeling stuck? Our support team is here for you."}
                        </div>
                    </div>
                </div>

                <div className="flex flex-row md:flex-col gap-3 w-full md:w-auto">
                    <Button variant="outline" onClick={handleLogout} className="flex-1 md:w-40 h-11 rounded-xl border-rose-100 text-rose-500 hover:bg-rose-50 hover:text-rose-600 font-bold transition-all shadow-sm">
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign Out
                    </Button>
                    <SupportModal onTicketSubmit={handleTicketSubmit} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
                    {SUBJECTS.map((subject) => (
                        <Card key={subject.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                            <div className="h-48 overflow-hidden">
                                <img
                                    src={subject.image}
                                    alt={subject.title}
                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                />
                            </div>
                            <CardHeader>
                                <CardTitle className="line-clamp-1">{subject.title}</CardTitle>
                                <CardDescription className="line-clamp-2">{subject.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs text-slate-500">
                                        <span>Progress</span>
                                        <span>{subject.progress}%</span>
                                    </div>
                                    <Progress value={subject.progress} className="h-2" />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Link href={`/lms-portal/subjects/${subject.id}`} className="w-full">
                                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                                        <PlayCircle className="mr-2 h-4 w-4" />
                                        Continue Learning
                                    </Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </div>

                <div className="space-y-6">
                    <AchievementsRequest />

                    <Card className="bg-indigo-900 text-white border-0">
                        <CardHeader>
                            <CardTitle className="text-lg">Pro Tip</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-indigo-100">
                            Completing quizzes without retries boosts your "Focus Score" significantly. Keep it up!
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
