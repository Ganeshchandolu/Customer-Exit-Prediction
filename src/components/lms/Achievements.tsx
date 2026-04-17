"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Award, Zap, BookOpen, Star, Trophy } from "lucide-react"
import { motion } from "framer-motion"

export default function AchievementsRequest() {
    const achievements = [
        {
            id: 1,
            title: "Fast Starter",
            description: "Completed first lesson",
            icon: Zap,
            color: "from-amber-400 to-orange-500",
            iconColor: "text-white",
            bg: "bg-amber-500/10",
            earned: true
        },
        {
            id: 2,
            title: "Quiz Whiz",
            description: "Scored 100% on a quiz",
            icon: Star,
            color: "from-indigo-400 to-purple-600",
            iconColor: "text-white",
            bg: "bg-indigo-500/10",
            earned: true
        },
        {
            id: 3,
            title: "Dedicated",
            description: "Log in 3 days in a row",
            icon: BookOpen,
            color: "from-slate-200 to-slate-300",
            iconColor: "text-slate-400",
            bg: "bg-slate-100",
            earned: false
        },
        {
            id: 4,
            title: "Scholar",
            description: "Complete 5 Courses",
            icon: Award,
            color: "from-slate-200 to-slate-300",
            iconColor: "text-slate-400",
            bg: "bg-slate-100",
            earned: false
        }
    ]

    return (
        <Card className="border-indigo-100 shadow-sm overflow-hidden bg-gradient-to-b from-white to-indigo-50/20">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-indigo-900">
                    <div className="p-1.5 bg-indigo-600 rounded-lg">
                        <Trophy className="h-4 w-4 text-white" />
                    </div>
                    Your Achievements
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-3">
                    {achievements.map((badge, index) => (
                        <motion.div
                            key={badge.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-300 ${badge.earned ? "bg-white border-indigo-100 shadow-sm" : "bg-slate-50/50 border-slate-100 opacity-60"}`}
                        >
                            <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center bg-gradient-to-br ${badge.earned ? badge.color : "from-slate-100 to-slate-200 shadow-inner"}`}>
                                <badge.icon className={`h-6 w-6 ${badge.earned ? "text-white" : "text-slate-400"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-sm text-slate-900 truncate">{badge.title}</div>
                                <div className="text-[11px] text-slate-500 truncate">{badge.description}</div>
                            </div>
                            {badge.earned && (
                                <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)] animate-pulse" />
                            )}
                        </motion.div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
