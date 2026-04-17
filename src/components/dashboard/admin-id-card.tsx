"use client"

import { Button } from "@/components/ui/button"
import { Copy, Check } from "lucide-react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"

export function AdminIdCard({ userId }: { userId: string }) {
    const [copied, setCopied] = useState(false)

    const copyToClipboard = () => {
        navigator.clipboard.writeText(userId)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <Card className="bg-indigo-50 border-indigo-200 mb-6">
            <CardContent className="flex items-center justify-between p-4">
                <div>
                    <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
                        🏢 System Setup: Your Admin ID
                    </h3>
                    <p className="text-sm text-indigo-700">
                        Use this ID when creating new customer accounts.
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-indigo-200">
                    <code className="text-xs font-mono text-indigo-900">{userId}</code>
                    <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={copyToClipboard}
                    >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
