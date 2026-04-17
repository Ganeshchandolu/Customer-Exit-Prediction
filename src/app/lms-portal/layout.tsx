import Link from "next/link"
import { GraduationCap } from "lucide-react"

export default function LMSLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <header className="bg-white border-b sticky top-0 z-10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/lms-portal/dashboard" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
                        <GraduationCap className="h-6 w-6" />
                        <span>ChurnGuard</span>
                    </Link>
                    <nav className="flex items-center gap-4 text-sm text-slate-600">
                        <span>Student View Simulation</span>
                    </nav>
                </div>
            </header>
            <main className="container mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    )
}
