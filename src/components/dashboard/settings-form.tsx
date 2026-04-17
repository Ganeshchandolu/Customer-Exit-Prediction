"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Building, Mail, Bell, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface SettingsFormProps {
    user: any;
}

export function SettingsForm({ user }: SettingsFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [fullName, setFullName] = useState(user?.user_metadata?.full_name || "");
    const [companyName, setCompanyName] = useState(user?.user_metadata?.company_name || "");
    const [emailNotifications, setEmailNotifications] = useState(user?.user_metadata?.email_notifications || false);
    const router = useRouter();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const supabase = createClient();

        const { error } = await supabase.auth.updateUser({
            data: {
                full_name: fullName,
                company_name: companyName,
                email_notifications: emailNotifications,
            },
        });

        if (error) {
            toast.error("Failed to update profile", {
                description: error.message,
            });
        } else {
            toast.success("Profile updated", {
                description: "Your settings have been saved successfully.",
            });
            router.refresh();
        }
        setIsLoading(false);
    };

    return (
        <form onSubmit={handleSave} className="space-y-6">
            {/* Profile Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Profile Information
                    </CardTitle>
                    <CardDescription>
                        Update your account details and preferences
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="userId" className="flex items-center gap-2">
                            User ID (for API Integration)
                        </Label>
                        <div className="flex gap-2">
                            <Input
                                id="userId"
                                value={user?.id || ""}
                                readOnly
                                className="bg-muted font-mono text-xs"
                            />
                            <Button
                                variant="outline"
                                size="icon"
                                type="button"
                                onClick={() => {
                                    navigator.clipboard.writeText(user?.id || "");
                                    toast.success("Copied User ID");
                                }}
                            >
                                <span className="sr-only">Copy</span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Use this ID in your LMS tracker script (e.g. verify-lms.js).
                        </p>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your full name"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email" className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email Address
                        </Label>
                        <Input
                            id="email"
                            value={user?.email || ""}
                            disabled
                            className="bg-muted text-muted-foreground"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="company" className="flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            Company
                        </Label>
                        <Input
                            id="company"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="Enter your company name"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Notifications
                    </CardTitle>
                    <CardDescription>
                        Manage how you receive alerts
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label className="text-base">High Risk Alerts</Label>
                            <p className="text-sm text-muted-foreground">
                                Receive an email when a new customer is flagged as high risk
                            </p>
                        </div>
                        <Switch
                            checked={emailNotifications}
                            onCheckedChange={setEmailNotifications}
                        />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={isLoading} className="gap-2">
                    {isLoading ? "Saving..." : "Save Changes"}
                    <Save className="h-4 w-4" />
                </Button>
            </div>
        </form>
    );
}
