"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, Mail, Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function LMSProfile() {
    const router = useRouter()
    const [student, setStudent] = useState<any>(null)

    useEffect(() => {
        const stored = localStorage.getItem("lms_student")
        if (!stored) {
            router.push("/lms-portal/login")
        } else {
            setStudent(JSON.parse(stored))
        }
    }, [router])

    if (!student) return null

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <Link href="/lms-portal/dashboard">
                <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-indigo-600">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Button>
            </Link>

            <Card>
                <CardHeader>
                    <CardTitle>Student Profile</CardTitle>
                    <CardDescription>Manage your account settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20 border-2 border-indigo-100">
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${student.email}`} />
                            <AvatarFallback>{student.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-xl font-bold">{student.name}</h2>
                            <p className="text-slate-500">{student.company || "Student"}</p>
                        </div>
                    </div>

                    <div className="grid gap-4">
                        <div className="space-y-2">
                            <Label>Full Name</Label>
                            <div className="flex items-center gap-2 border p-2 rounded-md bg-slate-50 text-slate-600">
                                <User className="h-4 w-4 text-slate-400" />
                                {student.name}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Email Address</Label>
                            <div className="flex items-center gap-2 border p-2 rounded-md bg-slate-50 text-slate-600">
                                <Mail className="h-4 w-4 text-slate-400" />
                                {student.email}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Student ID</Label>
                            <div className="flex items-center gap-2 border p-2 rounded-md bg-slate-50 text-slate-600 font-mono text-xs">
                                <Shield className="h-4 w-4 text-slate-400" />
                                {student.id}
                            </div>
                        </div>
                    </div>

                    <Button variant="outline" className="w-full">
                        Edit Profile (Coming Soon)
                    </Button>
                </CardContent>
            </Card>

            <Card className="bg-slate-50 border-dashed">
                <CardContent className="p-6 text-center text-slate-500 text-sm">
                    Linked to Institution ID: <span className="font-mono text-slate-700">{student.dashboard_user_id || "Unknown"}</span>
                </CardContent>
            </Card>
        </div>
    )
}
