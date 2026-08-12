import { cn } from "@heroui/react";
import { Star } from "lucide-react";

export function Rating({
  value,
  reviewsCount,
  className,
}: {
  value: number;
  reviewsCount?: number;
  className?: string;
}) {
  return (
    <div className={cn("text-muted flex items-center gap-1 text-xs", className)}>
      <Star className="size-3.5 fill-warning text-warning" aria-hidden />
      <span className="text-foreground font-medium">{value.toFixed(1)}</span>
      {reviewsCount !== undefined ? <span>({reviewsCount})</span> : null}
    </div>
  );
}
