import { Container } from "@/components/common/container";

export default function ProductLoading() {
  return (
    <Container className="py-6">
      <div className="bg-surface-secondary mb-5 h-3 w-64 animate-pulse rounded" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-2 sm:flex-col">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="bg-surface-secondary size-16 animate-pulse rounded-lg"
              />
            ))}
          </div>
          <div className="bg-surface-secondary aspect-square flex-1 animate-pulse rounded-xl" />
        </div>

        <div className="space-y-4">
          <div className="bg-surface-secondary h-7 w-4/5 animate-pulse rounded" />
          <div className="bg-surface-secondary h-4 w-32 animate-pulse rounded" />
          <div className="bg-surface-secondary h-32 animate-pulse rounded-xl" />
          <div className="bg-surface-secondary h-40 animate-pulse rounded" />
        </div>
      </div>
    </Container>
  );
}
