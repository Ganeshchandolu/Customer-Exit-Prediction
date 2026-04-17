"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { HelpCircle, Send, CheckCircle2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface SupportModalProps {
    onTicketSubmit: (subject: string, message: string) => void
}

export default function SupportModal({ onTicketSubmit }: SupportModalProps) {
    const [open, setOpen] = useState(false)
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1200))

        onTicketSubmit(subject, message)
        setIsSubmitting(false)
        setIsSuccess(true)

        // Reset and close after a delay
        setTimeout(() => {
            setOpen(false)
            setIsSuccess(false)
            setSubject("")
            setMessage("")
        }, 2000)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start gap-2 h-10 border-indigo-100 hover:bg-indigo-50 hover:text-indigo-600 group transition-all duration-300">
                    <HelpCircle className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    <span className="text-sm font-medium">Need Help?</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] overflow-hidden border-indigo-50 shadow-2xl">
                <AnimatePresence mode="wait">
                    {!isSuccess ? (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                        >
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-bold text-indigo-900">Contact Student Support</DialogTitle>
                                <DialogDescription className="text-slate-500">
                                    Describe your issue below. Our team typically responds within 2 hours.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4 py-6">
                                <div className="space-y-2">
                                    <Label htmlFor="subject" className="text-sm font-semibold text-slate-700">Subject</Label>
                                    <Input
                                        id="subject"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="e.g., Difficulty with Lesson 3 quiz"
                                        required
                                        className="h-11 rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message" className="text-sm font-semibold text-slate-700">Detailed Message</Label>
                                    <Textarea
                                        id="message"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="How can we help you stay on track?"
                                        required
                                        className="min-h-[120px] rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all resize-none"
                                    />
                                </div>
                                <DialogFooter className="pt-2">
                                    <Button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 gap-2 overflow-hidden relative"
                                    >
                                        {isSubmitting ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
                                            />
                                        ) : (
                                            <>
                                                Send Message
                                                <Send className="h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="py-12 flex flex-col items-center text-center space-y-4"
                        >
                            <div className="h-20 w-20 bg-emerald-100 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900">Ticket Sent!</h3>
                            <p className="text-slate-500 max-w-[280px]">
                                Your message is on its way. We'll notify you soon.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </DialogContent>
        </Dialog>
    )
}
