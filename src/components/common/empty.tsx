import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Bo'sh ro'yxatlar uchun yagona ko'rinish: ikonka + sarlavha + matn + harakat */
export function Empty({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <div className="bg-surface-secondary text-muted flex size-14 items-center justify-center rounded-full">
        <Icon className="size-6" aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="text-lg font-semibold">{title}</p>
        {text ? <p className="text-muted text-sm">{text}</p> : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
