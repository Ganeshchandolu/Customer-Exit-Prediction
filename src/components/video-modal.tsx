"use client";

import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface VideoModalProps {
    videoId: string;
    trigger: React.ReactNode;
}

export function VideoModal({ videoId, trigger }: VideoModalProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-[800px] p-0 bg-black border-none overflow-hidden text-white">
                {/*
          DialogContent requires a DialogTitle for accessibility.
          VisuallyHidden hides it from the UI but keeps it for screen readers.
        */}
                <VisuallyHidden asChild>
                    <DialogTitle>Product Demo Video</DialogTitle>
                </VisuallyHidden>

                <div className="aspect-video w-full">
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                        title="Product Demo"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="border-none"
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
