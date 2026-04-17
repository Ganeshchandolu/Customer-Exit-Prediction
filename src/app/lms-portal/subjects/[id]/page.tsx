"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { SUBJECTS } from "@/lib/lms-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, Play, FileText, CheckCircle } from "lucide-react"
import Script from "next/script"

export default function SubjectPage() {
    const params = useParams()
    const router = useRouter()
    const id = params?.id

    // Find subject
    const subject = SUBJECTS.find(s => s.id === id)

    const [student, setStudent] = useState<any>(null)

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
            window.LMSAnalytics.init(student.dashboard_user_id, window.location.origin + "/api/analytics/collect")

            // Track View
            window.LMSAnalytics.track({
                id: student.id,
                name: student.name,
                email: student.email,
                pageViews: 1, // Just valid traffic
                completionPercentage: 0
            })
        }
    }

    if (!subject) {
        return <div className="p-8 text-center">Subject not found</div>
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Script
                src="/lms-tracker.js"
                strategy="afterInteractive"
                onLoad={initTracker}
            />

            <Button variant="ghost" className="pl-0 hover:pl-2 transition-all" onClick={() => router.back()}>
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>

            {/* Rest of the component... */}
            <div className="relative h-64 rounded-xl overflow-hidden shadow-md">
                <img src={subject.image} alt={subject.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
                    <div className="text-white">
                        <h1 className="text-4xl font-bold mb-2">{subject.title}</h1>
                        <p className="text-lg opacity-90">{subject.description}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-2xl font-semibold text-slate-800">Course Syllabus</h2>
                <div className="space-y-3">
                    {subject.concepts.map((concept, index) => (
                        <Card key={concept.id} className="hover:border-indigo-300 transition-colors">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="bg-indigo-50 p-2 rounded-full text-indigo-600 font-bold w-10 h-10 flex items-center justify-center">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{concept.title}</h3>
                                        <div className="flex items-center gap-2 text-sm text-slate-500">
                                            {concept.type === 'video' && <Play className="h-3 w-3" />}
                                            {concept.type === 'lab' && <FileText className="h-3 w-3" />}
                                            <span className="capitalize">{concept.type}</span>
                                            <span>•</span>
                                            <span>{concept.duration} mins</span>
                                        </div>
                                    </div>
                                </div>
                                <Link href={`/lms-portal/lessons/${concept.id}`}>
                                    <Button size="sm">Start Lesson</Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
