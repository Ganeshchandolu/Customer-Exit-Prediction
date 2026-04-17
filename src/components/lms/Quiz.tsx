"use client"

import { useState } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, RefreshCcw, ArrowRight, BrainCircuit, Trophy } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export interface Question {
    id: number
    text: string
    options: string[]
    correctAnswer: number
}

interface QuizProps {
    questions: Question[]
    onComplete: (score: number, totalQuestions: number, totalRetries: number) => void
}

export default function Quiz({ questions, onComplete }: QuizProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [selected, setSelected] = useState<number | null>(null)
    const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle")
    const [retries, setRetries] = useState(0)
    const [totalRetries, setTotalRetries] = useState(0)
    const [score, setScore] = useState(0)
    const [isFinished, setIsFinished] = useState(false)

    const currentQuestion = questions[currentIndex]

    const handleSubmit = () => {
        if (selected === null) return

        if (selected === currentQuestion.correctAnswer) {
            setStatus("correct")
            if (retries === 0) setScore(s => s + 1)
        } else {
            setStatus("incorrect")
            setRetries(r => r + 1)
            setTotalRetries(t => t + 1)
        }
    }

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(i => i + 1)
            setSelected(null)
            setStatus("idle")
            setRetries(0)
        } else {
            setIsFinished(true)
            onComplete(score + (retries === 0 && selected === currentQuestion.correctAnswer ? 0 : 0), questions.length, totalRetries)
        }
    }

    const handleRetry = () => {
        setStatus("idle")
        setSelected(null)
    }

    if (isFinished) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8"
            >
                <Card className="border-indigo-100 shadow-xl overflow-hidden">
                    <div className="bg-indigo-600 h-2 w-full" />
                    <CardContent className="pt-10 pb-10 text-center space-y-6">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 10 }}
                            className="mx-auto w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 border-4 border-indigo-100"
                        >
                            <Trophy className="h-10 w-10" />
                        </motion.div>
                        <div className="space-y-2">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Quiz Completed!</h3>
                            <p className="text-slate-500 font-medium">
                                You mastered <span className="text-indigo-600 font-bold">{score}</span> out of <span className="font-bold">{questions.length}</span> questions.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 max-w-[200px] mx-auto">
                            <Button onClick={() => window.location.reload()} className="bg-indigo-600 hover:bg-indigo-700 h-11 rounded-xl shadow-lg shadow-indigo-200">
                                Retake Lesson
                            </Button>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                Score tracked in analytics
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        )
    }

    return (
        <Card className="border-indigo-100 shadow-lg mt-8 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 border-b border-indigo-50">
                <CardTitle className="text-lg flex items-center justify-between text-indigo-900">
                    <div className="flex items-center gap-2">
                        <BrainCircuit className="h-5 w-5 text-indigo-600" />
                        <span>Knowledge Check</span>
                    </div>
                    <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100 uppercase tracking-tighter">
                        Q{currentIndex + 1} / {questions.length}
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 px-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <h3 className="font-bold mb-6 text-xl text-slate-800 leading-tight">{currentQuestion.text}</h3>

                        <RadioGroup
                            value={selected?.toString()}
                            onValueChange={(v) => setSelected(parseInt(v))}
                            disabled={status === "correct"}
                            className="space-y-3"
                        >
                            {currentQuestion.options.map((option, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={status !== "correct" ? { scale: 1.01 } : {}}
                                    className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all duration-200 ${selected === idx
                                            ? status === "correct"
                                                ? "border-emerald-500 bg-emerald-50/50"
                                                : status === "incorrect" && selected === idx
                                                    ? "border-rose-500 bg-rose-50/50"
                                                    : "border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100"
                                            : "border-slate-100 hover:border-indigo-200 hover:bg-slate-50"
                                        }`}
                                >
                                    <RadioGroupItem value={idx.toString()} id={`opt-${idx}`} className="border-2" />
                                    <Label htmlFor={`opt-${idx}`} className="flex-1 cursor-pointer text-base font-medium text-slate-700">{option}</Label>
                                </motion.div>
                            ))}
                        </RadioGroup>
                    </motion.div>
                </AnimatePresence>

                <AnimatePresence>
                    {status === "correct" && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 flex items-center gap-3 font-semibold text-sm"
                        >
                            <CheckCircle className="h-5 w-5 shrink-0" />
                            <span>Correct! You hit the nail on the head.</span>
                        </motion.div>
                    )}

                    {status === "incorrect" && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-6 p-4 bg-rose-50 text-rose-700 rounded-xl border border-rose-100 flex items-center gap-3 font-semibold text-sm"
                        >
                            <XCircle className="h-5 w-5 shrink-0" />
                            <span>Incorrect. Don't worry, try again!</span>
                        </motion.div>
                    )}
                </AnimatePresence>

            </CardContent>
            <CardFooter className="justify-end gap-3 px-6 pb-8 pt-4">
                {status === "incorrect" ? (
                    <Button variant="outline" onClick={handleRetry} className="h-11 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50">
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        Retry
                    </Button>
                ) : status === "correct" ? (
                    <Button onClick={handleNext} className="bg-emerald-600 hover:bg-emerald-700 h-11 px-6 rounded-xl shadow-lg shadow-emerald-100">
                        {currentIndex === questions.length - 1 ? "Complete Quiz" : "Continue"}
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                ) : (
                    <Button
                        onClick={handleSubmit}
                        disabled={selected === null}
                        className="h-12 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95"
                    >
                        Analyze Answer
                    </Button>
                )}
            </CardFooter>
        </Card>
    )
}
