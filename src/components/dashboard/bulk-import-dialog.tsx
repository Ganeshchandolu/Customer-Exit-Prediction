"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileDown, AlertCircle, CheckCircle } from "lucide-react";
import Papa from "papaparse";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ImportedCustomer {
    status: "pending" | "success" | "error";
    message?: string;
    data: any;
}

export function BulkImportDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<ImportedCustomer[] | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const router = useRouter();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResults(null);
        }
    };

    const downloadTemplate = () => {
        const headers = ["name", "email", "company"];
        const csvContent = "data:text/csv;charset=utf-8," + headers.join(",");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "customer_import_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const processFile = async () => {
        if (!file) return;

        setIsLoading(true);
        const supabase = createClient();

        // Get current user to attach to customers
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            setIsLoading(false);
            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const rows = results.data as any[];
                const importResults: ImportedCustomer[] = [];

                for (const row of rows) {
                    // Basic validation
                    if (!row.name || !row.email) {
                        importResults.push({
                            status: "error",
                            message: "Missing name or email",
                            data: row,
                        });
                        continue;
                    }

                    // Insert into Supabase
                    const { data: customer, error } = await supabase.from("customers").insert({
                        name: row.name,
                        email: row.email,
                        company: row.company || null,
                        user_id: user.id,
                        status: "active",
                    })
                        .select()
                        .single();

                    if (error) {
                        importResults.push({
                            status: "error",
                            message: error.message,
                            data: row,
                        });
                    } else {
                        importResults.push({
                            status: "success",
                            data: row,
                        });
                    }

                }

                setResults(importResults);
                setIsLoading(false);
                setFile(null); // Clear file input
                router.refresh();
            },
            error: (error) => {
                console.error("CSV Parse Error:", error);
                setIsLoading(false);
            }
        });
    };

    const successCount = results?.filter((r) => r.status === "success").length || 0;
    const errorCount = results?.filter((r) => r.status === "error").length || 0;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Import CSV
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Bulk Import Customers</DialogTitle>
                    <DialogDescription>
                        Upload a CSV file to add multiple customers at once.
                    </DialogDescription>
                </DialogHeader>

                {!results ? (
                    <div className="space-y-4 py-4">
                        <div className="flex flex-col gap-4">
                            <Button
                                variant="secondary"
                                size="sm"
                                className="w-full gap-2"
                                onClick={downloadTemplate}
                            >
                                <FileDown className="h-4 w-4" />
                                Download Template CSV
                            </Button>

                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <Label htmlFor="csv-file">Upload CSV</Label>
                                <Input
                                    id="csv-file"
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>

                        <div className="bg-muted/50 p-3 rounded-md text-xs text-muted-foreground">
                            <p className="font-semibold mb-1">Required Columns:</p>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>name (Required)</li>
                                <li>email (Required)</li>
                                <li>company (Optional)</li>
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 py-4">
                        <div className="flex gap-4">
                            <div className="flex-1 bg-green-50 dark:bg-green-900/20 p-3 rounded-md flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                <div>
                                    <p className="font-medium text-green-900 dark:text-green-100">{successCount}</p>
                                    <p className="text-xs text-green-700 dark:text-green-300">Successful</p>
                                </div>
                            </div>
                            <div className="flex-1 bg-red-50 dark:bg-red-900/20 p-3 rounded-md flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                <div>
                                    <p className="font-medium text-red-900 dark:text-red-100">{errorCount}</p>
                                    <p className="text-xs text-red-700 dark:text-red-300">Failed</p>
                                </div>
                            </div>
                        </div>

                        {errorCount > 0 && (
                            <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                                <div className="space-y-2">
                                    {results.filter(r => r.status === "error").map((r, i) => (
                                        <Alert key={i} variant="destructive">
                                            <AlertTitle>Error importing {r.data.email || 'Unknown'}</AlertTitle>
                                            <AlertDescription>{r.message}</AlertDescription>
                                        </Alert>
                                    ))}
                                </div>
                            </ScrollArea>
                        )}
                    </div>
                )}

                <DialogFooter>
                    {results ? (
                        <Button onClick={() => { setIsOpen(false); setResults(null); }}>
                            Done
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={processFile} disabled={!file || isLoading}>
                                {isLoading ? "Importing..." : "Import Customers"}
                            </Button>
                        </div>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
