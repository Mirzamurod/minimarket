import {
  BarChart3,
  Book,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Code,
  FileCheck,
  FileImage,
  FilePen,
  FileSignature,
  FileText,
  FlaskConical,
  GraduationCap,
  Lamp,
  Laptop,
  Layers,
  Library,
  Lightbulb,
  Newspaper,
  Palette,
  Presentation,
  Scroll,
  Share2,
  Store,
  UserCheck,
  type LucideIcon,
} from "lucide-react";

/**
 * API turkum ikonkasini matn sifatida qaytaradi va uch xil formatda:
 *  - lucide nomi kebab-case'da: "graduation-cap", "file-text";
 *  - FontAwesome klassi: "fa-solid fa-vial-virus";
 *  - ba'zan umuman ikonka emas: "Logopediya".
 *
 * Butun lucide paketini dinamik import qilmaslik uchun faqat haqiqatda
 * uchraydigan nomlar xaritada; qolganiga umumiy ikonka beriladi.
 */
const ICONS: Record<string, LucideIcon> = {
  presentation: Presentation,
  laptop: Laptop,
  "user-check": UserCheck,
  "graduation-cap": GraduationCap,
  "clipboard-check": ClipboardCheck,
  "file-edit": FilePen,
  "file-text": FileText,
  "book-open": BookOpen,
  "file-signature": FileSignature,
  "share-2": Share2,
  "file-check": FileCheck,
  briefcase: Briefcase,
  scroll: Scroll,
  book: Book,
  newspaper: Newspaper,
  layers: Layers,
  code: Code,
  "bar-chart": BarChart3,
  image: FileImage,
  library: Library,
  lightbulb: Lightbulb,
  lamp: Lamp,

  // FontAwesome klasslari — oxirgi bo'lagi bo'yicha moslashtiriladi
  "creative-commons-nd": Palette,
  "vial-virus": FlaskConical,
};

/** "fa-solid fa-vial-virus" → "vial-virus"; "graduation-cap" → o'zi */
function toKey(name: string): string {
  const cleaned = name.trim().toLowerCase();
  if (!cleaned.includes("fa-")) return cleaned;

  const last = cleaned.split(/\s+/).pop() ?? "";
  return last.replace(/^fa-/, "");
}

export function CategoryIcon({
  name,
  className,
}: {
  name: string | null;
  className?: string;
}) {
  const Icon = (name ? ICONS[toKey(name)] : undefined) ?? Store;
  return <Icon className={className} aria-hidden />;
}
