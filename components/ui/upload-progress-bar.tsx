"use client";

import { motion } from "motion/react";

interface UploadProgressBarProps {
  progress: number; // 0–100
}

export function UploadProgressBar({ progress }: UploadProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {clampedProgress < 100 ? "Uploading..." : "Upload complete"}
        </span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {clampedProgress}%
        </span>
      </div>
      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
