"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Code2, Copy, CheckCheck } from "lucide-react";

interface EmbedTrackerButtonProps {
  customerId: string;
  customerEmail: string;
  dashboardUserId: string;
}

export function EmbedTrackerButton({
  customerId,
  customerEmail,
  dashboardUserId,
}: EmbedTrackerButtonProps) {
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";

  const snippet = `<!-- Churn Prediction Tracker -->
<script src="${origin}/lms-tracker.js"></script>
<script>
  LMSAnalytics.init({
    id: "${customerId}",
    name: "Customer Name",
    email: "${customerEmail}",
    dashboard_user_id: "${dashboardUserId}",
    sessions: 1,
    pageViews: 1,
    daysSinceActive: 0,
    completionPercentage: 0,
    errors: 0,
    tickets: 0
  });
</script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Code2 className="h-4 w-4" />
          Embed Tracker
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Embed Behavior Tracker</DialogTitle>
          <DialogDescription>
            Add this snippet to any page your customer visits (website, LMS, app). Once
            embedded, real behavioral data will automatically appear on this dashboard.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted rounded-lg p-4 overflow-x-auto relative">
            <pre className="text-xs text-foreground/80 whitespace-pre font-mono leading-relaxed">
              {snippet}
            </pre>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground bg-blue-500/10 border border-blue-500/20 rounded-md p-3">
            <span>
              🟢 The tracker fires every 60 seconds and on key events (errors,
              quiz retries, support tickets).
            </span>
          </div>
          <Button className="w-full gap-2" onClick={handleCopy}>
            {copied ? (
              <>
                <CheckCheck className="h-4 w-4 text-emerald-400" />
                Copied to Clipboard!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Snippet
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
