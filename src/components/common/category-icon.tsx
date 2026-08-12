import {
  Baby,
  BookOpen,
  Dumbbell,
  Lamp,
  Shirt,
  Smartphone,
  Sparkles,
  Store,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

/**
 * Mock data'da ikonka nomi matn sifatida saqlanadi. Butun lucide paketini
 * dinamik import qilmaslik uchun faqat ishlatilganlari xaritada.
 */
const ICONS: Record<string, LucideIcon> = {
  Smartphone,
  WashingMachine,
  Shirt,
  Sparkles,
  Lamp,
  Dumbbell,
  Baby,
  BookOpen,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICONS[name] ?? Store;
  return <Icon className={className} aria-hidden />;
}
