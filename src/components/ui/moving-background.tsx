"use client";

import React from "react";
import { motion } from "framer-motion";

export const MovingBackground = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <div className="relative overflow-hidden bg-primary w-full h-full flex flex-col justify-between p-12">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 w-full h-full">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                        opacity: [0.4, 0.7, 0.4],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute -top-[20%] -left-[10%] w-[600px] h-[600px] rounded-full bg-primary-foreground/20 blur-3xl pointer-events-none"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.5, 1],
                        rotate: [0, -45, 0],
                        opacity: [0.4, 0.8, 0.4],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 2,
                    }}
                    className="absolute top-[40%] -right-[10%] w-[500px] h-[500px] rounded-full bg-primary-foreground/20 blur-3xl pointer-events-none"
                />
                <motion.div
                    animate={{
                        y: [0, -100, 0],
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 5,
                    }}
                    className="absolute -bottom-[20%] left-[20%] w-[700px] h-[400px] rounded-full bg-primary-foreground/20 blur-3xl pointer-events-none"
                />

                {/* Subtle grid pattern overlay */}
                <div className="absolute inset-0 opacity-[0.1] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:32px_32px]"></div>


            </div>

            {/* Content wrapper with z-index to stay above background */}
            <div className="relative z-10 flex flex-col justify-between h-full">
                {children}
            </div>
        </div>
    );
};
