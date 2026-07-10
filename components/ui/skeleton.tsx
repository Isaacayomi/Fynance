"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  delay?: number;
}

export function Skeleton({ className, delay = 0 }: SkeletonProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-(--color-surface-muted)",
        className,
      )}
    >
      <motion.div
        className="absolute inset-0 h-full w-full"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 40%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0.25) 60%, transparent 100%)",
        }}
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: "easeInOut",
          delay,
          repeatDelay: 0.8,
        }}
      />
    </div>
  );
}
