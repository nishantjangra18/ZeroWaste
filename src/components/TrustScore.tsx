"use client";
import { Star } from "lucide-react";

interface Props {
  score: number;
  size?: "sm" | "md" | "lg";
  showCount?: number;
}

export default function TrustScore({ score, size = "md", showCount }: Props) {
  const sizes = { sm: "w-3 h-3", md: "w-4 h-4", lg: "w-5 h-5" };
  const textSizes = { sm: "text-xs", md: "text-sm", lg: "text-base" };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${sizes[size]} ${i <= Math.round(score) ? "fill-amber-400 text-amber-400" : "text-gray-200 fill-gray-200"}`}
        />
      ))}
      <span className={`${textSizes[size]} font-semibold text-gray-700 ml-1`}>{score.toFixed(1)}</span>
      {showCount !== undefined && (
        <span className={`${textSizes[size]} text-gray-400`}>({showCount})</span>
      )}
    </div>
  );
}
