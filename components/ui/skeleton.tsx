"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
<<<<<<< HEAD
}

export function Skeleton({ className }: SkeletonProps) {
=======
  delay?: number;
}

export function Skeleton({ className, delay = 2.25 }: SkeletonProps) {
>>>>>>> b2992dd8b315afbbd4b2dbb0fe3fdca50da8586b
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-gray-200",
        className
      )}
    >
      <motion.div
        className="absolute inset-0 h-full w-full"
        style={{
<<<<<<< HEAD
          background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)",
=======
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 45%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0.3) 55%, transparent 100%)",
>>>>>>> b2992dd8b315afbbd4b2dbb0fe3fdca50da8586b
        }}
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{
          repeat: Infinity,
<<<<<<< HEAD
          duration: 1.5,
          ease: "linear",
=======
          duration: 3.5,
          ease: "easeInOut",
          delay,
>>>>>>> b2992dd8b315afbbd4b2dbb0fe3fdca50da8586b
        }}
      />
    </div>
  );
}
