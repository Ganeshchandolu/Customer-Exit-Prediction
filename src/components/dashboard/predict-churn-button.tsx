"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BrainCircuit, Loader2 } from "lucide-react";
import { calculatePrediction } from "@/app/actions/customers";
import { useToast } from "@/hooks/use-toast";

interface PredictChurnButtonProps {
  customerId: string;
  hasBehavior: boolean;
}

export function PredictChurnButton({
  customerId,
  hasBehavior,
}: PredictChurnButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handlePredict = async () => {
    if (!hasBehavior) {
      toast({
        title: "No behavior data",
        description: "Please simulate activity before running prediction.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await calculatePrediction(customerId);
      if (result.success) {
        toast({
          title: "Prediction Complete",
          description: `Churn risk calculated: ${result.prediction.risk_score}% (${result.prediction.risk_level})`,
        });
      }
    } catch (error: any) {
      console.error("Failed to predict churn:", error);
      toast({
        title: "Prediction Failed",
        description: error.message || "An error occurred while calculating risk.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handlePredict}
      disabled={isLoading}
      variant="default"
      className="gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white border-none shadow-md transition-all active:scale-95"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <BrainCircuit className="h-4 w-4" />
      )}
      {isLoading ? "Analyzing..." : "Run Churn Prediction"}
    </Button>
  );
}
