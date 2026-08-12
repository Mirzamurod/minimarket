import { Container } from "@/components/common/container";
import { ProductGridSkeleton } from "@/components/product/product-grid";

export default function CatalogLoading() {
  return (
    <Container className="py-6">
      <div className="bg-surface-secondary mb-2 h-8 w-48 animate-pulse rounded" />
      <div className="bg-surface-secondary mb-5 h-4 w-32 animate-pulse rounded" />

      <div className="flex gap-6">
        <aside className="hidden w-64 shrink-0 space-y-6 lg:block">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="bg-surface-secondary h-4 w-24 animate-pulse rounded" />
              <div className="bg-surface-secondary h-24 animate-pulse rounded-lg" />
            </div>
          ))}
        </aside>

        <div className="min-w-0 flex-1">
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </Container>
  );
}
