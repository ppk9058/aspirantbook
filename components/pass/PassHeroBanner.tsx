"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

export interface PassHeroBannerProps {
  pillText?: string;
  title?: string;
  body?: React.ReactNode;
  buttonText?: string;
  passPending?: boolean;
  onGetPass: (triggerElement: HTMLElement) => void;
  className?: string;
  testId?: string;
}

export function PassHeroBanner({
  pillText = "PASS",
  title = "Unlock All Exam Test Series with Pass",
  body,
  buttonText = "Get Pass",
  passPending = false,
  onGetPass,
  className = "",
  testId,
}: PassHeroBannerProps) {
  return (
    <div
      data-testid={testId}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#003B73] via-[#005B96] to-[#00A896] text-white shadow-lg p-4 sm:p-6 border border-white/10 ${className}`.trim()}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-700 text-white uppercase tracking-wider">
              {pillText}
            </span>
            <span className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              {title}
            </span>
          </div>
          {body !== undefined ? (
            body
          ) : (
            <p className="text-xs text-white/80 line-clamp-1">
              Full-length mocks, sectional tests, AI analytics, AIR leaderboards
            </p>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => onGetPass(e.currentTarget)}
            disabled={passPending}
            aria-busy={passPending}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5 min-h-[44px] ${passPending ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
          >
            <span>{passPending ? "Checking access…" : buttonText}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
