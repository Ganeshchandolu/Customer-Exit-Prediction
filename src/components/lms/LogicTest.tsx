"use client"

import { useState, useEffect } from "react"
import { motion, Reorder, AnimatePresence } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, GripVertical, Lightbulb } from "lucide-react"

interface Snippet {
    id: string
    code: string
    order: number
}

interface LogicTestProps {
    onComplete?: (success: boolean) => void
    studentData?: any
    customData?: {
        title: string
        description: string
        snippets: { id: string; code: string }[]
        correctOrder: string[]
    }
}

export default function LogicTest({ onComplete, studentData, customData }: LogicTestProps) {
    const defaultSnippets: Snippet[] = [
        { id: "1", code: "const [data, setData] = useState(null)", order: 0 },
        { id: "2", code: "useEffect(() => {", order: 1 },
        { id: "3", code: "  fetchData().then(res => setData(res))", order: 2 },
        { id: "4", code: "}, [])", order: 3 },
    ]

    const [snippets, setSnippets] = useState<Snippet[]>([])
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
    const [attempts, setAttempts] = useState(0)

    useEffect(() => {
        let initialSnippets: Snippet[] = []

        if (customData) {
            initialSnippets = customData.snippets.map((s, idx) => ({
                id: s.id,
                code: s.code,
                order: customData.correctOrder.indexOf(s.id)
            }))
        } else {
            initialSnippets = defaultSnippets
        }

        // Shuffle snippets initially
        setSnippets([...initialSnippets].sort(() => Math.random() - 0.5))
    }, [customData])

    const checkOrder = () => {
        const currentOrderIds = snippets.map(s => s.id)

        let isMatch = false
        if (customData) {
            isMatch = currentOrderIds.every((id, index) => id === customData.correctOrder[index])
        } else {
            const currentOrder = snippets.map(s => s.order)
            isMatch = currentOrder.every((val, index) => val === index)
        }

        setIsCorrect(isMatch)
        setAttempts(prev => prev + 1)

        if (isMatch && onComplete) {
            onComplete(true)
        }

        // Track behavior if analytics available
        if (window.LMSAnalytics && studentData) {
            window.LMSAnalytics.track({
                id: studentData.id,
                name: studentData.name,
                email: studentData.email,
                errors: isMatch ? 0 : 1
            })
        }
    }

    return (
        <Card className="border-indigo-100 bg-indigo-50/50 mt-6 overflow-hidden rounded-2xl shadow-sm">
            <CardContent className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="font-black text-indigo-900 flex items-center gap-3 text-lg">
                        <div className="p-2 bg-amber-100 rounded-lg">
                            <Lightbulb className="h-5 w-5 text-amber-600" />
                        </div>
                        {customData?.title || "Code Challenge: Reorder the Snippet"}
                    </h3>
                    <div className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-white px-2 py-1 rounded-md border border-indigo-100">
                        Incident Analysis
                    </div>
                </div>

                <p className="text-sm text-indigo-600 font-medium leading-relaxed">
                    {customData?.description || "Drag the blocks to restore the correct execution order for this logic sequence."}
                </p>

                <Reorder.Group axis="y" values={snippets} onReorder={setSnippets} className="space-y-3">
                    {snippets.map((snippet) => (
                        <Reorder.Item
                            key={snippet.id}
                            value={snippet}
                            whileDrag={{ scale: 1.02, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
                            className="bg-white border-2 border-indigo-50 rounded-xl p-4 shadow-sm flex items-center gap-4 cursor-grab active:cursor-grabbing select-none hover:border-indigo-200 transition-all"
                        >
                            <div className="p-1 bg-slate-50 rounded text-slate-300">
                                <GripVertical className="h-4 w-4 shrink-0 transition-colors group-hover:text-indigo-400" />
                            </div>
                            <span className="text-sm font-bold text-slate-700 leading-tight">
                                {snippet.code}
                            </span>
                        </Reorder.Item>
                    ))}
                </Reorder.Group>

                <div className="pt-4 flex flex-col gap-4">
                    <Button
                        onClick={checkOrder}
                        className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95"
                    >
                        Validate Incident Flow
                    </Button>

                    <AnimatePresence>
                        {isCorrect === true && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                                animate={{ opacity: 1, height: "auto", scale: 1 }}
                                className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 flex items-center gap-4 text-sm font-bold"
                            >
                                <CheckCircle2 className="h-6 w-6 shrink-0" />
                                <p>Success! The churn sequence has been correctly identified.</p>
                            </motion.div>
                        )}

                        {isCorrect === false && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                                animate={{ opacity: 1, height: "auto", scale: 1 }}
                                className="bg-rose-50 text-rose-700 p-4 rounded-xl border border-rose-100 flex items-center gap-4 text-sm font-bold"
                            >
                                <XCircle className="h-6 w-6 shrink-0" />
                                <p>Invalid sequence. Behavioral patterns don't match. (Attempt {attempts})</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </CardContent>
        </Card>
    )
}
