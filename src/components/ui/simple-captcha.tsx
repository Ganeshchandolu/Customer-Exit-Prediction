"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw } from "lucide-react";

interface SimpleCaptchaProps {
    onValidate: (isValid: boolean) => void;
}

export function SimpleCaptcha({ onValidate }: SimpleCaptchaProps) {
    const [captchaCode, setCaptchaCode] = useState("");
    const [userInput, setUserInput] = useState("");
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const generateCaptcha = () => {
        const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
        let code = "";
        for (let i = 0; i < 6; i++) {
            code += chars[Math.floor(Math.random() * chars.length)];
        }
        setCaptchaCode(code);
        setUserInput("");
        onValidate(false);
        return code;
    };

    const drawCaptcha = (code: string) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background
        ctx.fillStyle = "#f3f4f6"; // light gray
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Text style
        ctx.font = "bold 24px monospace";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";

        // Add noise (lines)
        for (let i = 0; i < 7; i++) {
            ctx.strokeStyle = `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255}, 0.5)`;
            ctx.beginPath();
            ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
            ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
            ctx.stroke();
        }

        // Draw characters with random rotation and color
        const startX = 30;
        const spacing = 25;

        for (let i = 0; i < code.length; i++) {
            ctx.save();
            // Translate to character position
            const x = startX + i * spacing;
            const y = canvas.height / 2;
            ctx.translate(x, y);

            // Random rotation
            const angle = (Math.random() - 0.5) * 0.4; // -0.2 to 0.2 radians
            ctx.rotate(angle);

            ctx.fillStyle = "#333";
            ctx.fillText(code[i], 0, 0);
            ctx.restore();
        }

        // Add dots noise
        for (let i = 0; i < 30; i++) {
            ctx.fillStyle = `rgba(${Math.random() * 255},${Math.random() * 255},${Math.random() * 255}, 0.5)`;
            ctx.beginPath();
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            ctx.arc(x, y, 1, 0, 2 * Math.PI);
            ctx.fill();
        }

    };

    useEffect(() => {
        const code = generateCaptcha();
        drawCaptcha(code);
    }, []);

    const handleRefresh = (e: React.MouseEvent) => {
        e.preventDefault();
        const code = generateCaptcha();
        drawCaptcha(code);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        setUserInput(input);
        if (input === captchaCode) {
            onValidate(true);
        } else {
            onValidate(false);
        }
    };

    return (
        <div className="flex flex-col gap-2 w-full max-w-[240px] mx-auto">
            <div className="flex items-center gap-2">
                <canvas
                    ref={canvasRef}
                    width={200}
                    height={50}
                    className="rounded border border-gray-200 cursor-pointer"
                    onClick={handleRefresh}
                    title="Click to refresh image"
                />
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleRefresh}
                    className="h-10 w-10 shrink-0"
                    title="Refresh CAPTCHA"
                >
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </div>
            <Input
                type="text"
                placeholder="Type the characters above"
                value={userInput}
                onChange={handleChange}
                className="text-center tracking-widest"
                maxLength={6}
            />
        </div>
    );
}
