"use client"

import { useEffect, useState, useRef } from "react"
import Script from "next/script"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, CheckCircle, Play, Pause, RotateCcw, Download, ArrowLeft, BrainCircuit } from "lucide-react"
import Quiz from "@/components/lms/Quiz"
import SupportModal from "@/components/lms/SupportModal"
import LogicTest from "@/components/lms/LogicTest"
import { SUBJECTS } from "@/lib/lms-data"
import { motion, AnimatePresence } from "framer-motion"

declare global {
    interface Window {
        LMSAnalytics: any;
    }
}

export default function LessonPage() {
    const params = useParams()
    const router = useRouter()
    const lessonId = params?.id as string

    const [student, setStudent] = useState<any>(null)
    const [isTrackerReady, setIsTrackerReady] = useState(false)
    const [status, setStatus] = useState("Tracking active...")
    const [lessonProgress, setLessonProgress] = useState(0)

    // Find current lesson from SUBJECTS
    const currentSubject = SUBJECTS.find(s => s.concepts.some(c => c.id === lessonId))
    const concept = currentSubject?.concepts.find(c => c.id === lessonId)

    const [prediction, setPrediction] = useState<any>(null)

    useEffect(() => {
        const stored = localStorage.getItem("lms_student")
        if (!stored) {
            router.push("/lms-portal/login")
        } else {
            setStudent(JSON.parse(stored))
        }
    }, [router])

    const initTracker = () => {
        if (window.LMSAnalytics && student) {
            window.LMSAnalytics.init(student, window.location.origin + "/api/analytics/collect")
            setIsTrackerReady(true)
            setStatus(`Churn Guard Live: Monitoring behaviors...`)
        }
    }

    const finishLesson = async () => {
        if (!window.LMSAnalytics) return

        setStatus("Syncing completion data...")
        const result = await window.LMSAnalytics.track({
            id: student.id,
            name: student.name,
            email: student.email,
            sessions: 1,
            pageViews: 5,
            daysSinceActive: 0,
            completionPercentage: 100,
            errors: 0,
            tickets: 0
        })

        if (result) {
            setPrediction(result)
            setStatus("Analysis Complete!")
        } else {
            setStatus("Error saving progress.")
        }
    }

    const handleQuizComplete = async (score: number, totalQuestions: number, totalRetries: number) => {
        const passed = score / totalQuestions >= 0.7;
        if (window.LMSAnalytics && student) {
            await window.LMSAnalytics.trackQuiz({
                id: student.id,
                name: student.name,
                email: student.email
            }, {
                passed,
                retries: totalRetries
            })
        }
    }

    const handleTicketSubmit = async (subject: string, message: string) => {
        if (window.LMSAnalytics && student) {
            await window.LMSAnalytics.trackSupportTicket({
                id: student.id,
                name: student.name,
                email: student.email
            }, message)
        }
    }

    // Progress bar simulation
    useEffect(() => {
        if (!concept) return
        const interval = setInterval(() => {
            setLessonProgress(p => Math.min(p + 1, 100))
        }, 300)
        return () => clearInterval(interval)
    }, [concept])

    if (!student || !concept) return null

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            <Script
                src={`/lms-tracker.js?v=${Date.now()}`}
                strategy="afterInteractive"
                onLoad={initTracker}
            />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100 gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">{concept.title}</h1>
                        <p className="text-sm text-indigo-500 font-bold uppercase tracking-wider">{currentSubject?.title}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100">
                    <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                    <div className="text-xs font-bold text-indigo-700 uppercase tracking-widest">{status}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <AnimatePresence mode="wait">
                        {prediction ? (
                            <motion.div
                                key="prediction"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-slate-900 rounded-3xl p-8 border-4 border-indigo-500 shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <BrainCircuit className="h-40 w-40 text-indigo-400" />
                                </div>

                                <div className="relative z-10 space-y-8">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h2 className="text-3xl font-black text-white tracking-tighter">Behavioral Analysis Report</h2>
                                            <p className="text-indigo-300 font-bold uppercase tracking-widest text-xs mt-1">Churn Guard Predicted Insights</p>
                                        </div>
                                        <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border-2 ${prediction.risk_level === 'low' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' :
                                                prediction.risk_level === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' :
                                                    'bg-rose-500/20 text-rose-400 border-rose-500/50'
                                            }`}>
                                            Risk Level: {prediction.risk_level}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {prediction.factors.map((factor: any, idx: number) => (
                                            <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-slate-300 font-bold text-sm">{factor.factor}</span>
                                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${factor.impact === 'positive' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                                                        }`}>
                                                        {factor.impact}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-400 leading-relaxed font-medium">{factor.description}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-4 flex gap-4">
                                        <Button onClick={() => router.push('/lms-portal/dashboard')} className="flex-1 h-12 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-xl">
                                            Return to Dashboard
                                        </Button>
                                        <Button variant="outline" onClick={() => setPrediction(null)} className="h-12 border-white/20 text-white hover:bg-white/10 font-black rounded-xl px-6">
                                            <RotateCcw className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="simulator"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-8"
                            >
                                {/* Simulator/Video Area */}
                                <div className="aspect-video bg-slate-900 rounded-2xl flex items-center justify-center relative group cursor-pointer overflow-hidden shadow-2xl border-4 border-slate-800">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent pointer-none" />
                                    <Play className="text-white w-20 h-20 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 drop-shadow-2xl" />

                                    <div className="absolute bottom-6 left-6 right-6 h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-md">
                                        <div className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]" style={{ width: `${lessonProgress}%` }}></div>
                                    </div>
                                </div>

                                <div className="prose prose-slate max-w-none bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                                    <h2 className="text-2xl font-bold text-slate-900">Retail Incident Analysis</h2>
                                    <p className="text-slate-600 leading-relaxed">
                                        {concept.content || "In this module, we analyze customer churn triggers in a retail environment. Focus on high-frequency shopping behaviors and checkout exit patterns."}
                                    </p>

                                    <div className="flex items-center gap-2 mt-4 p-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-700 text-sm font-medium">
                                        <AlertCircle className="h-4 w-4" />
                                        Note: Churn Guard tracks your focus during this analysis to predict learning retention.
                                    </div>
                                </div>

                                {concept.logicTestData && (
                                    <div className="mt-8">
                                        <LogicTest
                                            studentData={student}
                                            // @ts-ignore
                                            customData={concept.logicTestData}
                                            onComplete={(success) => {
                                                if (success) setStatus("Incident Analysis Verified!")
                                            }}
                                        />
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="space-y-6">
                    <Card className="border-indigo-100 shadow-sm rounded-2xl overflow-hidden">
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-2">
                                <h3 className="font-black text-slate-900 uppercase tracking-tighter">Lesson Progress</h3>
                                <Button className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-100 transition-all active:scale-95" onClick={finishLesson}>
                                    <CheckCircle className="mr-2 h-5 w-5" />
                                    Submit Results
                                </Button>
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Case Study Materials</h4>
                                <Button variant="outline" className="w-full justify-start text-slate-600 h-11 rounded-xl mb-3 hover:bg-slate-50 border-slate-200">
                                    <span className="mr-3">📊</span> DMart Exit Reports (PDF)
                                </Button>
                                <Button variant="outline" className="w-full justify-start text-slate-600 h-11 rounded-xl hover:bg-slate-50 border-slate-200">
                                    <span className="mr-3">📈</span> Churn Guard API Docs
                                </Button>
                            </div>

                            <div className="pt-6 border-t border-slate-100">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Support Channel</h4>
                                <SupportModal onTicketSubmit={handleTicketSubmit} />
                            </div>
                        </CardContent>
                    </Card>

                    {concept.quiz && (
                        <Quiz
                            questions={concept.quiz}
                            onComplete={handleQuizComplete}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
